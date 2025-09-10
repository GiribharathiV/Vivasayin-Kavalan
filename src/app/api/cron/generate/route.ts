
import { NextResponse } from 'next/server';
import { adminDb } from '@/lib/firebase-admin';
import { TAMIL_NADU_DISTRICTS } from '@/lib/tn-districts';
import { Timestamp } from 'firebase-admin/firestore';

export const dynamic = 'force-dynamic';

/**
 * This cron job queues up the initial raw advisories for all districts.
 * It creates a 'pending_generation' document for each district.
 */
export async function GET() {
  console.log(`[CRON /generate] Job started. Preparing to queue advisories for ${TAMIL_NADU_DISTRICTS.length} districts.`);

  try {
    // 1. Get a new write batch
    const batch = adminDb.batch();
    console.log('[CRON /generate] Write batch created.');

    // 2. Get a reference to the collection using the Admin SDK
    const advisoriesCollectionRef = adminDb.collection('raw_advisories');
    console.log('[CRON /generate] Got collection reference for "raw_advisories".');
    
    // 3. Loop through districts to stage writes
    console.log('[CRON /generate] Looping through districts to create batch...');
    TAMIL_NADU_DISTRICTS.forEach(district => {
        // Correctly create a new document reference with an auto-generated ID
        const newAdvisoryRef = advisoriesCollectionRef.doc(); 
        
        console.log(`[CRON /generate] Staging set for ${district.name} with new doc ID: ${newAdvisoryRef.id}`);
        batch.set(newAdvisoryRef, {
            district: district.name,
            state: 'Tamil Nadu',
            source: 'OpenWeatherMap',
            raw_text: '',
            fetched_at: Timestamp.now(), // Use Admin SDK Timestamp
            status: 'pending_generation'
        });
    });

    // 4. Commit the batch
    console.log('[CRON /generate] Committing batch...');
    await batch.commit();
    console.log('[CRON /generate] Batch commit successful.');

    // 5. Return a success response
    return NextResponse.json({
      message: `Successfully queued ${TAMIL_NADU_DISTRICTS.length} advisories for generation.`,
    });
    
  } catch (error) {
    // 6. Catch any and all errors
    console.error('[CRON /generate] CRITICAL ERROR: An unexpected error occurred in the generate-advisories cron job:', error);
    const errorMessage = error instanceof Error ? error.message : 'An unknown error occurred';
    
    // Return a detailed error response instead of crashing
    return NextResponse.json(
      { 
        error: 'Failed to queue advisories due to a server-side error.', 
        details: errorMessage,
        stack: error instanceof Error ? error.stack : 'No stack trace available' // For debugging
      },
      { status: 500 }
    );
  }
}
