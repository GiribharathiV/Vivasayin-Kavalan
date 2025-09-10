
import { NextResponse } from 'next/server';
import { db } from '@/lib/firebase';
import { collection, writeBatch, doc } from 'firebase/firestore';
import { TAMIL_NADU_DISTRICTS } from '@/lib/tn-districts';

export const dynamic = 'force-dynamic';

/**
 * This cron job queues up the initial raw advisories for all districts.
 * It creates a 'pending_generation' document for each district, which will be picked up
 * by the processing cron job.
 */
export async function GET() {
  console.log(`[CRON /generate] Job started. Preparing to queue advisories for ${TAMIL_NADU_DISTRICTS.length} districts.`);

  try {
    const batch = writeBatch(db);
    const advisoriesCollectionRef = collection(db, 'raw_advisories');
    
    console.log('[CRON /generate] Looping through districts to create batch...');
    TAMIL_NADU_DISTRICTS.forEach(district => {
        // CORRECTED USAGE: Call doc() with the collection() helper to auto-generate an ID.
        const newAdvisoryRef = doc(advisoriesCollectionRef); 
        
        console.log(`[CRON /generate] Staging set for ${district.name} with new doc ID: ${newAdvisoryRef.id}`);
        batch.set(newAdvisoryRef, {
            district: district.name,
            state: 'Tamil Nadu',
            source: 'OpenWeatherMap',
            raw_text: '', // Placeholder, will be populated by the 'process' cron job
            fetched_at: new Date(),
            status: 'pending_generation' // A new status to indicate it's ready for weather data generation
        });
    });

    console.log('[CRON /generate] Committing batch...');
    await batch.commit();
    console.log('[CRON /generate] Batch commit successful.');

    return NextResponse.json({
      message: `Successfully queued ${TAMIL_NADU_DISTRICTS.length} advisories for generation.`,
    });
    
  } catch (error) {
    console.error('[CRON /generate] CRITICAL ERROR: An unexpected error occurred in the generate-advisories cron job:', error);
    // Return a 500 response but with a clear error message in the body
    return NextResponse.json(
      { error: 'Failed to queue advisories due to a server-side error.', details: (error as Error).message },
      { status: 500 }
    );
  }
}
