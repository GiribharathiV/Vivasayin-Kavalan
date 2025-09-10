
'use server';

import { adminDb } from '@/lib/firebase-admin';
import { FieldValue } from 'firebase-admin/firestore';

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
 * Saves an SMS log document to Firestore using the Admin SDK.
 * @param logData The SMS log data to save.
 */
export async function saveSmsLog(logData: Omit<SmsLog, 'sent_at'>): Promise<void> {
  try {
    const logWithTimestamp = {
        ...logData,
        sent_at: FieldValue.serverTimestamp(),
    };
    await adminDb.collection('sms_logs').add(logWithTimestamp);
  } catch (error) {
    console.error('Error saving SMS log to Firestore:', error);
  }
}
