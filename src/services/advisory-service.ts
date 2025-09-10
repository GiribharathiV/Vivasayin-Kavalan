
'use server';

import { adminDb } from '@/lib/firebase-admin';
import { Timestamp } from 'firebase-admin/firestore';

export interface Advisory {
  district: string;
  state: string;
  source: string;
  raw_text: string;
  fetched_at: Date | Timestamp;
  status: 'pending_generation' | 'pending' | 'processed';
}

/**
 * Updates an existing raw advisory document in Firestore using the Admin SDK.
 * @param docId The ID of the document to update.
 * @param advisoryData The partial advisory data to update.
 */
export async function updateAdvisory(docId: string, advisoryData: Partial<Advisory>): Promise<void> {
  try {
    const advisoryDocRef = adminDb.collection('raw_advisories').doc(docId);

    const dataToUpdate: { [key: string]: any } = { ...advisoryData };
    
    // Ensure any Date object is converted to a Firestore Timestamp before updating.
    if (advisoryData.fetched_at && advisoryData.fetched_at instanceof Date) {
        dataToUpdate.fetched_at = Timestamp.fromDate(advisoryData.fetched_at);
    }

    await advisoryDocRef.update(dataToUpdate);
    console.log(`Advisory ${docId} updated successfully.`);
  } catch (error) {
    console.error(`Error updating advisory ${docId} in Firestore:`, error);
    throw new Error('Failed to update advisory.');
  }
}
