
'use server';

import { adminDb } from '@/lib/firebase-admin';

export interface Farmer {
  uid: string;
  name: string;
  email: string;
  phone: string;
  district: string;
  preferred_language: 'en' | 'ta' | 'te' | 'kn' | 'hi';
  crops: string[];
}

/**
 * Fetches all farmers from a specific district using the Admin SDK.
 * @param district The district to fetch farmers from.
 * @returns An array of farmer documents.
 */
export async function getFarmersByDistrict(district: string): Promise<(Farmer & { id: string })[]> {
  try {
    const farmersRef = adminDb.collection('farmers');
    const q = farmersRef.where('district', '==', district).where('alertsOptIn', '==', true);
    const querySnapshot = await q.get();
    
    if (querySnapshot.empty) {
      console.log(`No farmers found for district: ${district}`);
      return [];
    }

    return querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Farmer & { id: string }));
  } catch (error) {
    console.error(`Error fetching farmers for district ${district}:`, error);
    throw new Error('Failed to fetch farmers.');
  }
}
