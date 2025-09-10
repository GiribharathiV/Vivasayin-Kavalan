# **App Name**: AgriAlert AI

## Core Features:

- AI Bulletin Summarizer: Summarize agricultural bulletins into concise Tamil SMS alerts, tailored to specific districts and crops, using the Gemini AI tool.
- SMS Alert System: Send summarized alerts to farmers via SMS, with pluggable API integration (Fast2SMS/Twilio).
- Farmer Profiles: Manage farmer profiles, including name, phone number, district, and crops, within Firestore.
- Alert Logging: Log SMS delivery status and message content to monitor deliverability, recording SMS status and other metadata into Firestore.
- Data Fetch Automation: Automatically fetch weather and agricultural data from OpenWeatherMap API, updating the system with current bulletin.
- Admin Dashboard (Future): Set up hosting in preparation for future admin dashboard (can be used for testing/logging during MVP)
- Phone Authentication: Phone authentication will allow user onboarding for the future admin dashboard (enabled for the MVP to make future user management easier)

## Style Guidelines:

- Primary color: Earthy green (#6B8E23), reflecting agriculture and nature.
- Background color: Light beige (#F5F5DC), providing a neutral and clean backdrop.
- Accent color: Warm orange (#FFA500), used for important alerts and calls to action, creating contrast.
- Body and headline font: 'PT Sans', a humanist sans-serif providing a balance of modern appeal and readability.
- Use simple, clear icons to represent crops, weather conditions, and alert types.
- Clean and straightforward layout that prioritizes essential information, ensuring easy access for users.
- Subtle transitions for loading alerts or updating farmer profiles.