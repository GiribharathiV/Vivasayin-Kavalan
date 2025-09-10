
'use server';

import { adminDb } from '@/lib/firebase-admin';
import { Timestamp } from 'firebase-admin/firestore';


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
 * Saves a processed advisory document to Firestore using the Admin SDK.
 * @param advisory The processed advisory data to save.
 */
export async function saveProcessedAdvisory(advisory: ProcessedAdvisory): Promise<void> {
  try {
    const advisoryForFirestore = {
      ...advisory,
      created_at: Timestamp.fromDate(advisory.created_at),
    };
    const docRef = await adminDb.collection('processed_advisories').add(advisoryForFirestore);
    console.log(`Processed advisory for ${advisory.district} saved with ID: ${docRef.id}`);
  } catch (error) {
    console.error('Error saving processed advisory to Firestore:', error);
    throw new Error('Failed to save processed advisory.');
  }
}
