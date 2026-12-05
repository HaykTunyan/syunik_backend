# syunik_backend

NestJS 12 backend (ESM, "type": "module"), Prisma 6, PostgreSQL, Vitest.
Global ValidationPipe uses whitelist + transform + forbidNonWhitelisted.

## Commands
- `npm run start:dev`   start development server
- `npm run build`       compile project (nest build)
- `npm run db:seed`     seed database (tsx prisma/seed.ts)
- `npm run test`        run unit tests (vitest run)
- `npm run lint`        run linter (oxlint --type-aware src/ test/)
- `bash scripts/smoke.sh` run end-to-end smoke tests

## Architecture & Conventions
- All relative imports must end with `.js`.
- Integer IDs throughout (Prisma `autoincrement()`, DTO `ParseIntPipe`).
- Coordinates are named `latitude` / `longitude`.
- English/Armenian columns `xxxEn` / `xxxHy`. Use helpers `pick`, `pickOpt`, `pickList` from `src/common/lang.ts`. `?lang=en|hy` (default: `en`), Armenian falls back to English.
- Feature folder pattern: `<name>.controller.ts`, `<name>.service.ts`, `<name>.module.ts`, `dto/`.
- Every query/body field must be explicitly declared and decorated in a DTO (`whitelist` + `forbidNonWhitelisted`).
- Seeds: `prisma/seed-*.ts` export a function called from `prisma/seed.ts`; must be re-runnable (upsert / deleteMany+createMany).
- Admin routes: `@ApiBearerAuth()` + `@UseGuards(AdminGuard)` from `src/auth/admin.guard.js`.
- Public POST routes: `ThrottlerGuard` + `@Throttle` (own `ThrottlerModule.forRoot` in the module).
- Do not change response shape of any existing endpoint (website and mobile app use them). Adding fields is fine.
- Modules: cities, places (+ map markers), history, road, contact, settings, shop, auth, trips.
