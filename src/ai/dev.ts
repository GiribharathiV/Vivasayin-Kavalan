import { config } from 'dotenv';
config();

import '@/ai/flows/summarize-agri-bulletin.ts';
import '@/ai/flows/generate-weather-advisory.ts';
import '@/ai/flows/process-advisory-flow.ts';
import '@/ai/flows/send-sms-flow.ts';
