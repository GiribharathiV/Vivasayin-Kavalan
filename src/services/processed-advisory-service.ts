
'use server';

import { db } from '@/lib/firebase';
import { collection, addDoc } from 'firebase/firestore';

export interface ProcessedAdvisory {
  raw_advisory_id: string;
  district: string;
  state: string;
  summary: {
    en: string;
    ta: string;
    te: string;
    kn: string;
    hi: string;
  };
  created_at: Date;
  status: 'ready' | 'sent';
}

/**
 * Saves a processed advisory document to Firestore.
 * @param advisory The processed advisory data to save.
 */
export async function saveProcessedAdvisory(advisory: ProcessedAdvisory): Promise<void> {
  try {
    const docRef = await addDoc(collection(db, 'processed_advisories'), advisory);
    console.log(`Processed advisory for ${advisory.district} saved with ID: ${docRef.id}`);
  } catch (error) {
    console.error('Error saving processed advisory to Firestore:', error);
    throw new Error('Failed to save processed advisory.');
  }
}
