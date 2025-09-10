
import { NextResponse } from 'next/server';
import { db } from '@/lib/firebase';
import { collection, query, where, getDocs, updateDoc, doc } from 'firebase/firestore';
import { processAdvisory } from '@/ai/flows/process-advisory-flow';
import type { Advisory } from '@/services/advisory-service';

export const dynamic = 'force-dynamic';

/**
 * This is the cron job for processing raw advisories.
 * It fetches pending advisories, processes them with AI, and updates their status.
 */
export async function GET() {
  console.log('Cron job started: Processing pending advisories.');

  try {
    const advisoriesRef = collection(db, 'raw_advisories');
    const q = query(advisoriesRef, where('status', '==', 'pending'));
    const querySnapshot = await getDocs(q);

    if (querySnapshot.empty) {
      return NextResponse.json({ message: 'No pending advisories to process.' });
    }

    const processingPromises = querySnapshot.docs.map(async (document) => {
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

    return NextResponse.json({
      message: `Successfully started processing for ${querySnapshot.size} advisories.`,
    });

  } catch (error) {
    console.error('An unexpected error occurred in the process-advisories cron job:', error);
    return NextResponse.json(
      { error: 'Failed to start advisory processing.' },
      { status: 500 }
    );
  }
}
