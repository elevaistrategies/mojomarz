Mojo Marz YouTube Videos + Shorts update

Changes:
- Dunk Videos now come from the channel's actual YouTube Videos tab.
- Training Videos now come from the channel's actual YouTube Shorts tab.
- No duration guessing and no playlist guessing.
- The sync uses yt-dlp only to read the public channel tab IDs.
- The YouTube Data API still supplies live metadata/stats.
- Clicking a thumbnail plays the video inside the website.
- Clicking the video title opens the actual YouTube video/app.
- Landscape Videos remain a swipeable 3-card carousel.
- Shorts remain portrait, one at a time, with swipe left/right.
- Carousel arrows hide automatically at the first/last position.

After replacing/pushing these files:
1. Run GitHub Actions -> Sync YouTube data once.
2. Confirm the workflow is green.
3. The normal every-6-hours schedule continues after that.
