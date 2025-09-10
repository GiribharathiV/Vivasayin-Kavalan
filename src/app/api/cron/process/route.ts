
import { NextResponse } from 'next/server';
import { db } from '@/lib/firebase';
import { collection, query, where, getDocs, updateDoc, doc } from 'firebase/firestore';
import { processAdvisory } from '@/ai/flows/process-advisory-flow';
import { generateWeatherAdvisory } from '@/ai/flows/generate-weather-advisory';
import type { Advisory } from '@/services/advisory-service';
import { TAMIL_NADU_DISTRICTS } from '@/lib/tn-districts';

export const dynamic = 'force-dynamic';

/**
 * This is the cron job for processing raw advisories.
 * It fetches pending advisories, processes them with AI, and updates their status.
 */
export async function GET() {
  console.log('Cron job started: Processing pending advisories.');

  try {
    // Step 1: Generate weather data for advisories needing it
    const generationQuery = query(collection(db, 'raw_advisories'), where('status', '==', 'pending_generation'));
    const generationSnapshot = await getDocs(generationQuery);
    
    if (!generationSnapshot.empty) {
        console.log(`Found ${generationSnapshot.size} advisories pending generation.`);
        const generationPromises = generationSnapshot.docs.map(async (document) => {
            const districtName = document.data().district;
            const district = TAMIL_NADU_DISTRICTS.find(d => d.name === districtName);
            if (district) {
                return generateWeatherAdvisory(district, document.id);
            }
        });

        // Use Promise.allSettled to ensure all promises complete, even if some fail.
        // This prevents a single failure from crashing the entire cron job.
        const results = await Promise.allSettled(generationPromises);
        results.forEach((result, index) => {
            if (result.status === 'rejected') {
                const docId = generationSnapshot.docs[index].id;
                const districtName = generationSnapshot.docs[index].data().district;
                console.error(`Failed to generate advisory for ${districtName} (doc: ${docId}):`, result.reason);
            }
        });
    }


    // Step 2: Process advisories that have generated text
    const processingQuery = query(collection(db, 'raw_advisories'), where('status', '==', 'pending'));
    const processingSnapshot = await getDocs(processingQuery);

    if (processingSnapshot.empty) {
      console.log('No pending advisories to process.');
      // If we didn't generate any new ones and there are none to process, we can send a response.
      if (generationSnapshot.empty) {
          return NextResponse.json({ message: 'No pending advisories to generate or process.' });
      }
    }

    if (!processingSnapshot.empty) {
        console.log(`Found ${processingSnapshot.size} advisories to process.`);
        const processingPromises = processingSnapshot.docs.map(async (document) => {
          const advisory = { id: document.id, ...document.data() } as Advisory & { id: string };
          try {
            await processAdvisory(advisory);
            // Update the status of the raw advisory to 'processed'
            const advisoryDocRef = doc(db, 'raw_advisories', document.id);
            await updateDoc(advisoryDocRef, { status: 'processed' });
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
