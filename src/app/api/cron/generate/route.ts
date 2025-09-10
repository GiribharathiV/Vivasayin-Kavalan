
import { NextResponse } from 'next/server';
import { db } from '@/lib/firebase';
import { collection, writeBatch, doc } from 'firebase/firestore';
import { TAMIL_NADU_DISTRICTS } from '@/lib/tn-districts';

export const dynamic = 'force-dynamic';

/**
 * This cron job queues up the initial raw advisories for all districts.
 * It creates a 'pending' document for each district, which will be picked up
 * by the processing cron job.
 */
export async function GET() {
  console.log(`Cron job started: Queuing raw advisories for ${TAMIL_NADU_DISTRICTS.length} districts.`);

  try {
    const batch = writeBatch(db);
    const advisoriesRef = collection(db, 'raw_advisories');
    
    TAMIL_NADU_DISTRICTS.forEach(district => {
        // Correct usage: Pass the collection reference directly to doc() to auto-generate an ID
        const newAdvisoryRef = doc(advisoriesRef); 
        batch.set(newAdvisoryRef, {
            district: district.name,
            state: 'Tamil Nadu',
            source: 'OpenWeatherMap', // Placeholder, will be populated by the next step
            raw_text: '', // Placeholder
            fetched_at: new Date(),
            status: 'pending_generation' // A new status to indicate it's ready for generation
        });
    });

    await batch.commit();

    return NextResponse.json({
      message: `Successfully queued ${TAMIL_NADU_DISTRICTS.length} advisories for generation.`,
    });
    
  } catch (error) {
    console.error('An unexpected error occurred in the generate-advisories cron job:', error);
    return NextResponse.json(
      { error: 'Failed to queue advisories.' },
      { status: 500 }
    );
  }
}
