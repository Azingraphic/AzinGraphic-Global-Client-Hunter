# AzinGraphic Global Client Hunter

Mobile-first lead discovery and follow-up workspace for video-editing and graphic-design client prospects.

## Version 0.7
- Reusable one-tap prospect search phrases for editing requests, business podcasts, education channels, creators and agencies
- More robust duplicate checks using normalized source URLs and YouTube channel identifiers during channel import and backup restore

## Version 0.6
- Persian, responsive mobile interface
- Public web/YouTube search shortcuts with reusable search phrases
- Lead records with company, country, public contact email, source URL, category, platform, status, follow-up date and notes
- Edit, delete, status cycling, search, filters and sorting
- Follow-up due counter
- UTF-8 CSV export compatible with spreadsheet software
- Local-first storage in the browser
- Android debug APK workflow using GitHub Actions

## Build
```bash
npm install
npm run build
```
Pushes to main trigger an Android debug APK workflow. Download the APK from the successful GitHub Actions run artifact.

## Discovery limitation
This version opens public search results and lets the user review and save suitable prospects. It does not scrape websites or automatically harvest email addresses. Automated discovery/enrichment needs approved data sources and, where required, API credentials. Never enter private or non-public contact information.

## Privacy
Lead records remain in local browser storage on the device. This version does not sync them to a remote database.

## Ownership and rights
Copyright © AzinGraphic.com. All material and moral rights, including all intellectual property rights in this application, its source code, design, branding, and related materials, are reserved exclusively to AzinGraphic.com. No license to copy, modify, redistribute, or commercially exploit this application is granted without prior written permission from AzinGraphic.com.


## YouTube channel discovery (v0.4)
The app now includes an optional official YouTube Data API v3 search:
1. Create a Google Cloud project and enable YouTube Data API v3.
2. Create an API key and restrict it to YouTube Data API v3; add appropriate application restrictions where possible.
3. Enter the key in the app on a trusted device.
4. Search by topic and optionally choose a region.
5. Review channel title, country (when provided), description, video count, public view count and subscriber count (when visible).
6. Import selected channels into the lead list.

The app does not extract private contact information or infer email addresses. YouTube's public Data API does not provide a general contact email field for arbitrary channels. Search usage is subject to Google's quota limits and terms. API keys are stored in this device's browser local storage; do not enter a key on a shared device. For a public production release, move API calls behind a secured backend and never embed unrestricted secrets in the app.

Official documentation:
- https://developers.google.com/youtube/data/getting-started
- https://developers.google.com/youtube/data/determine_quota_cost


## Prospect fit score (v0.5)
YouTube results receive a transparent 0–100 prioritization score based only on public channel text and visible channel statistics. It rewards broad relevance signals (business/education/podcast topics, recurring-content language, video-production terms), public audience size bands, and video-library size. The score is a sorting aid only: it does not establish that a channel needs an editor, intends to hire, or is likely to become a customer. Always review the channel and verify its public business contact route before outreach.


## Local backup and restore (v0.6)
Use **پشتیبان JSON** to download a full backup of saved leads. Keep this file somewhere safe. Use **بازیابی پشتیبان** to merge valid records from a backup into the current device; records with duplicate IDs or source URLs are skipped. CSV remains available for spreadsheet use. Lead data is stored locally in the browser and is not automatically synchronized, so make backups regularly, especially before clearing browser data or reinstalling the app.
