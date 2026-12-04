# AzinGraphic Global Client Hunter

Mobile-first client discovery and follow-up app for finding potential video-editing and graphic-design clients worldwide.

## Current foundation
- Installable mobile web app (PWA)
- Local-first client records, notes, status and follow-up dates
- Search shortcuts for YouTube and the web
- CSV export
- Android APK build workflow (GitHub Actions)

## Run locally
```bash
npm install
npm run dev
```

## Android
The GitHub Actions workflow builds a debug APK and publishes it as an artifact. This first scaffold is the foundation; API-powered discovery, signal detection, enrichment and deduplication will be added in later versions.

## Privacy
Client records are stored in the browser on the device. No external database or tracking service is configured.
