
'use server';

import Twilio from 'twilio';

const accountSid = process.env.TWILIO_ACCOUNT_SID;
const authToken = process.env.TWILIO_AUTH_TOKEN;
const fromPhoneNumber = process.env.TWILIO_PHONE_NUMBER;

if (!accountSid || !authToken || !fromPhoneNumber) {
  console.warn("Twilio credentials are not fully set in environment variables. SMS sending will be disabled.");
}

const client = (accountSid && authToken) ? Twilio(accountSid, authToken) : null;

interface SmsResult {
    success: boolean;
    sid?: string;
    error?: string;
}

/**
 * Sends an SMS message using Twilio.
 * @param to The recipient's phone number.
 * @param body The message content.
 * @returns A result object indicating success or failure.
 */
export async function sendSms(to: string, body: string): Promise<SmsResult> {
  if (!client) {
      const errorMsg = "Twilio client is not initialized. Cannot send SMS.";
      console.error(errorMsg);
      return { success: false, error: errorMsg };
  }

  try {
    const message = await client.messages.create({
      body,
      from: fromPhoneNumber,
      to,
    });
    console.log(`SMS sent successfully to ${to}. SID: ${message.sid}`);
    return { success: true, sid: message.sid };
  } catch (error: any) {
    console.error(`Failed to send SMS to ${to}:`, error);
    return { success: false, error: error.message };
  }
}
