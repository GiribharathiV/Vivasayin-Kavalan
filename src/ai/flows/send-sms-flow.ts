
'use server';

/**
 * @fileOverview A flow to send processed advisories as SMS to farmers.
 * - sendSmsFlow - Orchestrates fetching farmers and sending SMS alerts.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';
import type { ProcessedAdvisory } from '@/services/processed-advisory-service';
import { getFarmersByDistrict, Farmer } from '@/services/farmer-service';
import { sendSms } from '@/services/sms-service';
import { saveSmsLog } from '@/services/sms-log-service';

export async function sendSmsFlow(advisory: ProcessedAdvisory & { id: string }): Promise<void> {
  await smsFlow(advisory);
}

const smsFlow = ai.defineFlow(
  {
    name: 'sendSmsFlow',
    inputSchema: z.custom<ProcessedAdvisory & { id: string }>(),
  },
  async (advisory) => {
    console.log(`Starting SMS flow for advisory in ${advisory.district}`);

    const farmers = await getFarmersByDistrict(advisory.district);
    if (farmers.length === 0) {
      console.log(`No farmers to alert for ${advisory.district}.`);
      return;
    }

    const sendPromises = farmers.map(async (farmer) => {
      const preferredLang = farmer.preferred_language || 'en';
      const messageBody = advisory.summary[preferredLang as keyof typeof advisory.summary];
      
      if (!messageBody) {
        console.warn(`No translation available for language '${preferredLang}' for farmer ${farmer.uid}. Skipping.`);
        return;
      }

      const result = await sendSms(farmer.phone, messageBody);
      
      await saveSmsLog({
        farmer_id: farmer.id,
        processed_advisory_id: advisory.id,
        to: farmer.phone,
        body: messageBody,
        language: preferredLang,
        status: result.success ? 'sent' : 'failed',
        gateway_response: result.error || { sid: result.sid },
      });
    });

    await Promise.all(sendPromises);
    console.log(`Completed SMS flow for ${advisory.district}. Sent alerts to ${farmers.length} farmers.`);
  }
);
