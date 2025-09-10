
'use server';

import { db } from '@/lib/firebase';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';

export type LogStatus = 'sent' | 'failed' | 'queued' | 'delivered';

export interface SmsLog {
  farmer_id: string;
  processed_advisory_id: string;
  to: string;
  body: string;
  language: string;
  sent_at: any; // Firestore serverTimestamp
  status: LogStatus;
  gateway_response?: any;
}

/**
 * Saves an SMS log document to Firestore.
 * @param logData The SMS log data to save.
 */
export async function saveSmsLog(logData: Omit<SmsLog, 'sent_at'>): Promise<void> {
  try {
    const logWithTimestamp: SmsLog = {
        ...logData,
        sent_at: serverTimestamp(),
    };
    await addDoc(collection(db, 'sms_logs'), logWithTimestamp);
  } catch (error) {
    console.error('Error saving SMS log to Firestore:', error);
    // Don't re-throw, as logging failure should not stop the main flow.
  }
}
