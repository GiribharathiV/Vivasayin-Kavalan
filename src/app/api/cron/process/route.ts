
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
            const districtName = document.data().district;
            const district = TAMIL_NADU_DISTRICTS.find(d => d.name === districtName);
            if (district) {
                return generateWeatherAdvisory(district, document.id);
            }
        });

        const results = await Promise.allSettled(generationPromises.filter(p => p !== undefined));
        results.forEach((result, index) => {
            if (result.status === 'rejected') {
                const docId = generationSnapshot.docs[index].id;
                const districtName = generationSnapshot.docs[index].data().district;
                console.error(`Failed to generate advisory for ${districtName} (doc: ${docId}):`, result.reason);
            }
        });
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
          }
        });
        await Promise.all(processingPromises);
    }

    const generatedCount = generationSnapshot.size;
    const processedCount = processingSnapshot.size;

    return NextResponse.json({
      message: `Cron job finished. Generated: ${generatedCount}, Processed: ${processedCount}.`,
    });

  } catch (error) {
    console.error('An unexpected error occurred in the process-advisories cron job:', error);
    return NextResponse.json(
      { error: 'Failed to start advisory processing.' },
      { status: 500 }
    );
  }
}
