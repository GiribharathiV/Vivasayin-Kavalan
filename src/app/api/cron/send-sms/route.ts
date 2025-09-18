
import { NextResponse } from 'next/server';
import { adminDb } from '@/lib/firebase-admin';
import { sendSmsFlow } from '@/ai/flows/send-sms-flow';
import type { ProcessedAdvisory } from '@/services/processed-advisory-service';

export const dynamic = 'force-dynamic';

/**
 * This cron job sends SMS alerts for processed advisories.
 * It fetches 'ready' advisories, triggers the SMS flow, and updates their status.
 */
export async function GET() {
  console.log('Cron job started: Sending SMS alerts for ready advisories.');

  try {
    const advisoriesRef = adminDb.collection('processed_advisories');
    const q = advisoriesRef.where('status', '==', 'ready');
    const querySnapshot = await q.get();

    if (querySnapshot.empty) {
      return NextResponse.json({ message: 'No ready advisories to send.' });
    }

    const sendingPromises = querySnapshot.docs.map(async (document) => {
      const advisory = { id: document.id, ...document.data() } as ProcessedAdvisory & { id: string };
      try {
        await sendSmsFlow(advisory);
        const advisoryDocRef = adminDb.collection('processed_advisories').doc(document.id);
        await advisoryDocRef.update({ status: 'sent' });
        console.log(`Successfully triggered SMS flow and updated status for advisory ${document.id}`);
      } catch (error) {
        console.error(`Failed to process sending for advisory ${document.id}:`, error);
         // Optionally update status to 'failed' to prevent retries
        try {
            const advisoryDocRef = adminDb.collection('processed_advisories').doc(document.id);
            await advisoryDocRef.update({ status: 'failed' });
        } catch (updateError) {
            console.error(`Failed to update status to failed for doc ${document.id}:`, updateError);
        }
      }
    });

    await Promise.all(sendingPromises);

    return NextResponse.json({
      message: `Successfully attempted to send SMS for ${querySnapshot.size} advisories.`,
    });

  } catch (error) {
    console.error('An unexpected error occurred in the send-sms cron job:', error);
    return NextResponse.json(
      { error: 'Failed to start SMS sending process.', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  }
}
