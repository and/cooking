# Photos

Put recipe and technique photos here (your own, or ones you have permission to use), then point to them from
`src/data/dishes.ts` (`photo`) or `src/data/techniques.ts` (`photos.done`).

Rules (checked by `npm test`):
- WebP, at most 150 KB each. Resize first: about 1200 px wide is plenty.
- Every photo needs `alt` text (what it shows, for people who can't see it) and a `credit` line (who took it).
- Give the real `width` and `height` in pixels so the page doesn't jump while it loads.
- No stock or AI images.
