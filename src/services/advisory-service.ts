
'use server';

import { db } from '@/lib/firebase';
import { collection, addDoc, Timestamp, doc, updateDoc } from 'firebase/firestore';

export interface Advisory {
  district: string;
  state: string;
  source: string;
  raw_text: string;
  fetched_at: Date | Timestamp;
  status: 'pending_generation' | 'pending' | 'processed';
}

/**
 * Saves a raw advisory document to Firestore.
 * @param advisory The advisory data to save.
 */
export async function saveAdvisory(advisory: Omit<Advisory, 'fetched_at'> & { fetched_at: Date }): Promise<void> {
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

    const dataToUpdate: Record<string, any> = { ...advisoryData };
    
    // Ensure any Date object is converted to a Firestore Timestamp before updating.
    if (advisoryData.fetched_at && advisoryData.fetched_at instanceof Date) {
        dataToUpdate.fetched_at = Timestamp.fromDate(advisoryData.fetched_at);
    }

    await updateDoc(advisoryDocRef, dataToUpdate);
    console.log(`Advisory ${docId} updated successfully.`);
  } catch (error) {
    console.error(`Error updating advisory ${docId} in Firestore:`, error);
    throw new Error('Failed to update advisory.');
  }
}
