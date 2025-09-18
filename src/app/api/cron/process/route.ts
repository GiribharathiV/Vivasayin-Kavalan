
import { NextResponse } from 'next/server';
import { adminDb } from '@/lib/firebase-admin';
import { processAdvisory } from '@/ai/flows/process-advisory-flow';
import { generateWeatherAdvisory } from '@/ai/flows/generate-weather-advisory';
import type { Advisory } from '@/services/advisory-service';
import { TAMIL_NADU_DISTRICTS } from '@/lib/tn-districts';

export const dynamic = 'force-dynamic';
export const maxDuration = 120;

export async function GET() {
  console.log('[CRON /process] Job started: Processing pending advisories.');
  let generatedCount = 0;
  let processedCount = 0;

  // --- Step 1: Generate weather data for new advisories ---
  try {
    console.log('[CRON /process] Starting Generation step.');
    const generationQuery = adminDb.collection('raw_advisories').where('status', '==', 'pending_generation');
    const generationSnapshot = await generationQuery.get();
    
    if (!generationSnapshot.empty) {
        console.log(`[CRON /process] Found ${generationSnapshot.size} advisories pending generation.`);
        generatedCount = generationSnapshot.size;
        const generationPromises = generationSnapshot.docs.map(async (document) => {
            try {
                const districtName = document.data().district;
                const district = TAMIL_NADU_DISTRICTS.find(d => d.name === districtName);
                if (district) {
                    await generateWeatherAdvisory(district, document.id);
                    console.log(`[CRON /process] Successfully triggered generation for ${districtName} (doc: ${document.id})`);
                } else {
                    console.warn(`[CRON /process] District ${districtName} not found for doc ${document.id}. Skipping.`);
                    await adminDb.collection('raw_advisories').doc(document.id).update({ status: 'processed', raw_text: 'ERROR: District not found.' });
                }
            } catch (error) {
                console.error(`[CRON /process] Error triggering generation for doc ${document.id}:`, error);
                // Attempt to mark as failed to prevent retries
                try {
                    await adminDb.collection('raw_advisories').doc(document.id).update({ status: 'processed', raw_text: 'ERROR: Generation flow failed.' });
                } catch (updateError) {
                    console.error(`[CRON /process] FAILED to update status for doc ${document.id} after generation error:`, updateError);
                }
            }
        });
        await Promise.all(generationPromises);
        console.log('[CRON /process] Finished generation step.');
    } else {
        console.log('[CRON /process] No advisories were pending generation.');
    }
  } catch(error) {
      console.error('[CRON /process] CRITICAL ERROR during the generation step:', error);
      // We will continue to the processing step even if generation fails
  }


  // --- Step 2: Process advisories that have raw text ---
  try {
    console.log('[CRON /process] Starting Processing step.');
    const processingQuery = adminDb.collection('raw_advisories').where('status', '==', 'pending');
    const processingSnapshot = await processingQuery.get();

    if (!processingSnapshot.empty) {
        console.log(`[CRON /process] Found ${processingSnapshot.size} advisories to process.`);
        processedCount = processingSnapshot.size;
        const processingPromises = processingSnapshot.docs.map(async (document) => {
          const advisory = { id: document.id, ...document.data() } as Advisory & { id: string };
          try {
            await processAdvisory(advisory);
            const advisoryDocRef = adminDb.collection('raw_advisories').doc(document.id);
            await advisoryDocRef.update({ status: 'processed' });
            console.log(`[CRON /process] Successfully processed and updated status for advisory ${document.id}`);
          } catch (error) {
            console.error(`[CRON /process] Failed to process advisory ${document.id}:`, error);
            // Optionally update the status to 'failed' to prevent retries
            try {
                const advisoryDocRef = adminDb.collection('raw_advisories').doc(document.id);
                await advisoryDocRef.update({ status: 'processed', raw_text: 'ERROR: Processing failed' });
            } catch (updateError) {
                console.error(`[CRON /process] Failed to update status to failed for doc ${document.id}:`, updateError);
            }
          }
        });
        await Promise.all(processingPromises);
        console.log('[CRON /process] Finished processing step.');
    } else {
        console.log('[CRON /process] No advisories were pending processing.');
    }
  } catch(error) {
      console.error('[CRON /process] CRITICAL ERROR during the processing step:', error);
  }


  // --- Step 3: Return summary response ---
  return NextResponse.json({
    message: `Cron job finished. Attempted to generate ${generatedCount} and process ${processedCount} advisories.`,
  });

}
