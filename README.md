# ClubMate

ClubMate | Club Recruitment Matching MVP

## Current Scope

This repo currently includes:

- greenfield Next.js App Router base
- lightweight start flow at `/start`
- protected onboarding placeholder at `/onboarding`
- phone-based identity creation and direct session recovery
- protected student shell routes
- real club hall at `/clubs`
- club detail pages at `/clubs/[slug]`
- server-side bookmark flow
- minimal `student` / `organizer` role groundwork
- `student_profiles`, `clubs`, and `bookmarks` tables for current and later phases

Not implemented yet:

- recommendations
- AI integration
- applications
- organizer management flows
- onboarding UI

## Important Guardrail

Phone-based identification plus direct session recovery are intentionally used
as an evaluation-MVP friction-reduction strategy. This is explicitly not
production-grade authentication and should be replaced before any real launch.

## Environment

Copy `.env.example` to `.env.local` and fill in:

- `NEXT_PUBLIC_SUPABASE_URL`
- `SUPABASE_SERVICE_ROLE_KEY`
- `SESSION_COOKIE_NAME` (optional override)

Example local template:

```bash
NEXT_PUBLIC_SUPABASE_URL=https://your-project-id.supabase.co
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
SESSION_COOKIE_NAME=clubmate_session
```

## Database

Apply `supabase/schema.sql` to your Supabase project, then run
`supabase/seed.sql` to populate the Phase 2 club data.

## Run

```bash
npm install
npm run typecheck
npm run dev
```
