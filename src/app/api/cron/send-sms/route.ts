
import { NextResponse } from 'next/server';
import { db } from '@/lib/firebase';
import { collection, query, where, getDocs, updateDoc, doc } from 'firebase/firestore';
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
    const advisoriesRef = collection(db, 'processed_advisories');
    const q = query(advisoriesRef, where('status', '==', 'ready'));
    const querySnapshot = await getDocs(q);

    if (querySnapshot.empty) {
      return NextResponse.json({ message: 'No ready advisories to send.' });
    }

    const sendingPromises = querySnapshot.docs.map(async (document) => {
      const advisory = { id: document.id, ...document.data() } as ProcessedAdvisory & { id: string };
      try {
        await sendSmsFlow(advisory);
        const advisoryDocRef = doc(db, 'processed_advisories', document.id);
        await updateDoc(advisoryDocRef, { status: 'sent' });
        console.log(`Successfully sent and updated status for advisory ${document.id}`);
      } catch (error) {
        console.error(`Failed to process sending for advisory ${document.id}:`, error);
        // Optionally, update status to 'failed' to handle retries later.
      }
    });

    await Promise.all(sendingPromises);

    return NextResponse.json({
      message: `Successfully started sending SMS for ${querySnapshot.size} advisories.`,
    });

  } catch (error) {
    console.error('An unexpected error occurred in the send-sms cron job:', error);
    return NextResponse.json(
      { error: 'Failed to start SMS sending process.' },
      { status: 500 }
    );
  }
}
