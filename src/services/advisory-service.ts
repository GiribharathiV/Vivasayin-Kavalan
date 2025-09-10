
'use server';

import { db } from '@/lib/firebase';
import { collection, addDoc, Timestamp, doc, updateDoc } from 'firebase/firestore';

export interface Advisory {
  district: string;
  state: string;
  source: string;
  raw_text: string;
  fetched_at: Date;
  status: 'pending_generation' | 'pending' | 'processed';
}

/**
 * Saves a raw advisory document to Firestore.
 * @param advisory The advisory data to save.
 */
export async function saveAdvisory(advisory: Advisory): Promise<void> {
  try {
    const advisoryForFirestore = {
      ...advisory,
      fetched_at: Timestamp.fromDate(advisory.fetched_at),
    };
    const docRef = await addDoc(collection(db, 'raw_advisories'), advisoryForFirestore);
    console.log(`Advisory for ${advisory.district} saved with ID: ${docRef.id}`);
  } catch (error) {
    console.error('Error saving advisory to Firestore:', error);
    throw new Error('Failed to save advisory.');
  }
}


/**
 * Updates an existing raw advisory document in Firestore, typically after generation.
 * @param docId The ID of the document to update.
 * @param advisoryData The partial advisory data to update.
 */
export async function updateAdvisory(docId: string, advisoryData: Partial<Advisory>): Promise<void> {
  try {
    const advisoryDocRef = doc(db, 'raw_advisories', docId);

    // Ensure fetched_at is a Firestore Timestamp
    const dataToUpdate: any = { ...advisoryData };
    if (advisoryData.fetched_at) {
        dataToUpdate.fetched_at = Timestamp.fromDate(advisoryData.fetched_at);
    }

    await updateDoc(advisoryDocRef, dataToUpdate);
    console.log(`Advisory ${docId} updated successfully.`);
  } catch (error) {
    console.error(`Error updating advisory ${docId} in Firestore:`, error);
    throw new Error('Failed to update advisory.');
  }
}
