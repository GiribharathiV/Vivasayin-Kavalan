
import { NextResponse } from 'next/server';
import { TAMIL_NADU_DISTRICTS } from '@/lib/tn-districts';
import { generateWeatherAdvisory } from '@/ai/flows/generate-weather-advisory';

export const dynamic = 'force-dynamic';

/**
 * This is the cron job endpoint.
 * When triggered, it fetches weather data for all districts,
 * generates an advisory using AI, and saves it to Firestore.
 */
export async function GET() {
  console.log('Cron job started: Generating weather advisories for all districts.');

  try {
    // This will kick off the advisory generation for all districts.
    // We don't await the whole batch, letting them run in parallel on the server.
    TAMIL_NADU_DISTRICTS.forEach(district => {
        generateWeatherAdvisory(district).catch(error => {
            console.error(`Failed to process advisory for ${district.name}:`, error);
        });
    });

    return NextResponse.json({
      message: `Advisory generation started for ${TAMIL_NADU_DISTRICTS.length} districts.`,
    });
  } catch (error) {
    console.error('An unexpected error occurred in the cron job:', error);
    return NextResponse.json(
      { error: 'Failed to start advisory generation process.' },
      { status: 500 }
    );
  }
}
