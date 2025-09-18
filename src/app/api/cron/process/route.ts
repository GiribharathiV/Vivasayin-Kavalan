
import { NextResponse } from 'next/server';
import { adminDb } from '@/lib/firebase-admin';
import { processAdvisory } from '@/ai/flows/process-advisory-flow';
import { generateWeatherAdvisory } from '@/ai/flows/generate-weather-advisory';
import type { Advisory } from '@/services/advisory-service';
import { TAMIL_NADU_DISTRICTS } from '@/lib/tn-districts';

export const dynamic = 'force-dynamic';
export const maxDuration = 120;

export async function GET() {
  console.log('Cron job started: Processing pending advisories.');

  try {
    // Step 1: Generate weather data for advisories needing it
    const generationQuery = adminDb.collection('raw_advisories').where('status', '==', 'pending_generation');
    const generationSnapshot = await generationQuery.get();
    
    if (!generationSnapshot.empty) {
        console.log(`Found ${generationSnapshot.size} advisories pending generation.`);
        const generationPromises = generationSnapshot.docs.map(async (document) => {
            try {
                const districtName = document.data().district;
                const district = TAMIL_NADU_DISTRICTS.find(d => d.name === districtName);
                if (district) {
                    await generateWeatherAdvisory(district, document.id);
                    console.log(`Successfully triggered generation for ${districtName} (doc: ${document.id})`);
                } else {
                    console.warn(`District ${districtName} not found for doc ${document.id}. Skipping.`);
                }
            } catch (error) {
                console.error(`Error triggering generation for doc ${document.id}:`, error);
            }
        });
        await Promise.all(generationPromises);
    }

    // Step 2: Process advisories that have generated text
    const processingQuery = adminDb.collection('raw_advisories').where('status', '==', 'pending');
    const processingSnapshot = await processingQuery.get();

    if (!processingSnapshot.empty) {
        console.log(`Found ${processingSnapshot.size} advisories to process.`);
        const processingPromises = processingSnapshot.docs.map(async (document) => {
          const advisory = { id: document.id, ...document.data() } as Advisory & { id: string };
          try {
            await processAdvisory(advisory);
            const advisoryDocRef = adminDb.collection('raw_advisories').doc(document.id);
            await advisoryDocRef.update({ status: 'processed' });
            console.log(`Successfully processed and updated status for advisory ${document.id}`);
          } catch (error) {
            console.error(`Failed to process advisory ${document.id}:`, error);
            // Optionally update the status to 'failed' to prevent retries
            try {
                const advisoryDocRef = adminDb.collection('raw_advisories').doc(document.id);
                await advisoryDocRef.update({ status: 'processed', raw_text: 'ERROR: Processing failed' });
            } catch (updateError) {
                console.error(`Failed to update status to failed for doc ${document.id}:`, updateError);
            }
          }
        });
        await Promise.all(processingPromises);
    }

    const generatedCount = generationSnapshot.size;
    const processedCount = processingSnapshot.size;

    return NextResponse.json({
      message: `Cron job finished. Attempted to generate ${generatedCount} and process ${processedCount} advisories.`,
    });

  } catch (error) {
    console.error('An unexpected error occurred in the process-advisories cron job:', error);
    return NextResponse.json(
      { error: 'Failed to complete advisory processing due to a server error.', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  }
}
