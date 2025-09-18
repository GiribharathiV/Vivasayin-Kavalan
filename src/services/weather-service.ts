
'use server';

/**
 * Fetches weather data from the OpenWeatherMap API.
 */
export async function fetchWeatherData(lat: number, lon: number): Promise<any> {
  const apiKey = process.env.OPENWEATHERMAP_API_KEY;
  if (!apiKey || apiKey === '') {
    console.error('[CRITICAL] OpenWeatherMap API key is not set in environment variables. Weather data cannot be fetched.');
    return null;
  }

  const url = `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${apiKey}&units=metric`;

  try {
    const response = await fetch(url);
    if (!response.ok) {
      const errorBody = await response.text();
      console.error(`Failed to fetch weather data. Status: ${response.status}. Body: ${errorBody}`);
      return null;
    }
    const data = await response.json();
    return data;
  } catch (error) {
    console.error('An unexpected error occurred while fetching weather data:', error);
    return null;
  }
}
