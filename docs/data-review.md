# Data Review — Trip Planner

## planner-places.json

All 20 place entries have coordinates sourced from `prisma/seed-places.ts`
(`coordsSource: "seed-places.ts"`). No null/DRAFT coordinates exist.

Fields that still need human review before `reviewed: true`:
- `visitMinutes` — DRAFT defaults by category; actual on-site durations not verified.
- `interests` / weights — DRAFT defaults by category; not validated against user data.
- `bestMonths` — DRAFT estimates; not validated against seasonal visitor data.
- `priority` — DRAFT defaults by category; not validated against popularity metrics.

Places requiring planner review before production use (all 20):
tatev-monastery, wings-of-tatev, satani-kamurj, old-khndzoresk,
zorats-karer, shaki-waterfall, mount-khustup, vahanavank,
baghaberd-fortress, halidzor-fortress, shikahogh-reserve,
meghri-fortress, st-hovhannes-meghri, vorotnavank, vorotnaberd,
goris-stone-forest, garegin-nzhdeh-memorial, ughtasar-petroglyphs,
agarak-viewpoint, qajaran-mineral-springs
