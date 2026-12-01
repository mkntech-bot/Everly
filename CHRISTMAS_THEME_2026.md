# Everly Christmas 2026 theme

This seasonal UI change is isolated to the `christmas-2026` branch.

## Safety / layout
- No Supabase schema, data, auth, or Edge Function changes.
- No button, card, navigation, or page layout/position rules were changed.
- The theme only changes decorative paint properties and adds pointer-events-disabled snowfall/lights.
- The theme is automatically enabled December 1–26, 2026, based on the visitor's local date.

## Original UI backup
- Backup branch: `backup/everly-ui-before-christmas-2026` (points to the pre-theme `main` commit).
- Original files are also copied into `backup/everly-ui-before-christmas-2026/` on the Christmas branch.

## Remove the theme after Christmas
The date gate in `src/main.jsx` stops activating the theme after December 26, 2026. To remove the seasonal code completely, remove the `ChristmasTheme.css` import and the `everly-christmas` date-gate block from `src/main.jsx`, then delete `src/ChristmasTheme.css`. The original UI is still available on `main` and the backup branch.
