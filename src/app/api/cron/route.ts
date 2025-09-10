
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
  console.log(`Cron job started: Generating weather advisories for ${TAMIL_NADU_DISTRICTS.length} districts.`);

  try {
    const results = await Promise.allSettled(
      TAMIL_NADU_DISTRICTS.map(district => generateWeatherAdvisory(district))
    );

    const failures = results.filter(result => result.status === 'rejected');
    
    if (failures.length > 0) {
      console.error(`${failures.length} districts failed to generate advisories.`);
      failures.forEach((failure: any, index) => {
          // Find the district corresponding to the failed promise
          const district = TAMIL_NADU_DISTRICTS[index];
          console.error(`[${district.name}] Error:`, failure.reason);
      });
    }
    
    const successCount = TAMIL_NADU_DISTRICTS.length - failures.length;

    return NextResponse.json({
      message: `Advisory generation process completed. Success: ${successCount}, Failures: ${failures.length}.`,
    });
    
  } catch (error) {
    console.error('An unexpected error occurred in the main cron job handler:', error);
    return NextResponse.json(
      { error: 'A critical error occurred in the advisory generation process.' },
      { status: 500 }
    );
  }
}
