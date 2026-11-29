# Mojo Marz YouTube Native Sync

This replaces hard-coded YouTube numbers with data pulled from the YouTube Data API.

## What updates automatically

- YouTube channel avatar
- subscriber count
- public video count
- total channel views
- latest 12 video thumbnails
- video titles
- upload dates
- individual video view counts

The website reads `assets/data/youtube.json`. A GitHub Action refreshes that file every 6 hours.

## One-time setup

1. Open Google Cloud Console.
2. Create or choose a project.
3. Enable **YouTube Data API v3**.
4. Create an **API key**.
5. In GitHub, open the `mojomarz` repository.
6. Go to **Settings → Secrets and variables → Actions**.
7. Click **New repository secret**.
8. Name it exactly:

   `YOUTUBE_API_KEY`

9. Paste the API key as the value and save it.
10. Go to **Actions → Sync YouTube data → Run workflow**.

After that, the workflow runs automatically every 6 hours.

## Security

The API key is stored as a GitHub Actions secret and is never shipped to the public website.

## Testing modes

Edit `assets/js/site-config.js`:

- `videoMode: 'custom'` — native custom widget
- `videoMode: 'elfsight'` — original Elfsight widget
- `videoMode: 'both'` — show both for comparison
