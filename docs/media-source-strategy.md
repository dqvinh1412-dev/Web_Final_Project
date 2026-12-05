# Media Source Strategy

## Scope

The watch room supports two honest playback modes:

- **Full episode demo:** the Morevna open anime demo, served from the official Internet Archive item linked by the Morevna Project.
- **Official trailer:** current commercial anime titles use an embedded YouTube trailer instead of an unlicensed episode stream.

This keeps the player flow demonstrable without exposing scraped third-party HLS/CDN URLs.

## Full demo source

- Title: Morevna: Open Anime Demo
- Provider: Morevna Project
- Source page: <https://morevnaproject.org/anime/demo/>
- Video file: <https://archive.org/download/TheBeautifulQueenMaryaMorevnaDemo/demo-20121110-final-1920x1080.mp4>
- License: visual parts under Creative Commons Attribution 3.0; soundtrack has separate terms noted on the source page.

## Product behavior

- Modern commercial titles show their catalog metadata and official trailer.
- Morevna demonstrates full video playback, episode selection, auto-next, and playback progress.
- The player displays the source attribution/license where available.

## Verification

- `npm run build` passes.
- `npm run lint` passes.
- `npm run test -- --run` passes: 5 files, 25 tests.
