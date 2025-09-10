
'use server';

import { db } from '@/lib/firebase';
import { collection, addDoc, Timestamp } from 'firebase/firestore';

export interface Advisory {
  district: string;
  state: string;
  source: string;
  raw_text: string;
  fetched_at: Date;
  status: 'pending' | 'processed';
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
