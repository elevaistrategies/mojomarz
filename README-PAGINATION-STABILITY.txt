Mojo Marz pagination stability fix

Changes:
- Dunk Video page numbers are centered.
- Page numbers only show under Dunk Videos, never under Training Reels.
- The current page is clearly highlighted and marked aria-current="page".
- Clicking a page number locks that page during smooth scrolling.
- Pagination no longer rebuilds on every animation frame.
- Manual swipe/drag updates the active page after scrolling settles.
- Page targets are fixed groups of 3 videos, matching the 3-card layout.
- Removed the malformed literal \n CSS pagination block.

Replace:
assets/js/main.js
assets/css/youtube-native-patch.css

No YouTube sync rerun is required for this UI/functionality fix.
