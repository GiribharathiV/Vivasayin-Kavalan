import { NextResponse } from 'next/server';
import { adminDb } from '@/lib/firebase-admin';
import { TAMIL_NADU_DISTRICTS } from '@/lib/tn-districts';
import { Timestamp } from 'firebase-admin/firestore';

export const dynamic = 'force-dynamic';

/**
 * This cron job queues up the initial raw advisories for all districts.
 * It creates a 'pending_generation' document for each district, which will be picked up
 * by the processing cron job.
 */
export async function GET() {
  console.log(`[CRON /generate] Job started. Preparing to queue advisories for ${TAMIL_NADU_DISTRICTS.length} districts.`);

  try {
    const batch = adminDb.batch();
    const advisoriesCollectionRef = adminDb.collection('raw_advisories');
    
    console.log('[CRON /generate] Looping through districts to create batch...');
    TAMIL_NADU_DISTRICTS.forEach(district => {
        const newAdvisoryRef = advisoriesCollectionRef.doc(); 
        
        console.log(`[CRON /generate] Staging set for ${district.name} with new doc ID: ${newAdvisoryRef.id}`);
        batch.set(newAdvisoryRef, {
            district: district.name,
            state: 'Tamil Nadu',
            source: 'OpenWeatherMap',
            raw_text: '',
            fetched_at: Timestamp.now(),
            status: 'pending_generation'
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
    const errorMessage = error instanceof Error ? error.message : 'An unknown error occurred';
    return NextResponse.json(
      { error: 'Failed to queue advisories due to a server-side error.', details: errorMessage },
      { status: 500 }
    );
  }
}
