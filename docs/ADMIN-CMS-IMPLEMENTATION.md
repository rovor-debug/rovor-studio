# ROVOR Admin CMS — Implementation Status

Working branch: `feature/rovor-admin-cms`

## Implemented

- Supabase SSR cookie client and session refresh middleware for private admin routes.
- Owner login using email/password, admin allow-list verification, sign-out, and password recovery callback.
- Protected admin overview, project list, bilingual create/edit forms, publication state, ordering, and featured flag.
- Private media uploads, signed previews, media library, and media deletion.
- Owner settings page and responsive admin styling.
- Preview-only Vercel environment variables for the ROVOR Supabase project.
- Database-backed public project data reader for English and Persian.
- English and Persian home, work archive, and project detail routes now read published projects and translations from Supabase.
- Legacy external image URLs are represented as media records; new uploads use the private Storage bucket and signed URLs.
- Node.js 22 CI with committed npm lockfile and `npm ci` build verification.

## Imported content

- 3 existing conceptual studies imported with original slugs and display order.
- 6 translations imported (English and Persian for every study).
- 9 existing external image references imported as media records.
- All 3 imported projects are marked published.
- The current hardcoded `lib/projects.js` remains in the repository as a rollback/reference source, but public portfolio routes on this branch now read from Supabase.

## Safety and migration

- Production website and `main` branch have not been changed.
- No service-role key is exposed in browser environment variables.
- The Storage bucket remains private; new uploaded images are served through temporary signed URLs.
- Public RLS policies expose only published projects, translations, and published media.
- Admin CRUD policies require the allow-listed owner account.

## Remaining release checks

- Add `https://rovor-studio-git-feature-rovor-admin-cms-rovor-e37ed544.vercel.app/**` to Supabase Auth > URL Configuration > Redirect URLs.
- Enable Supabase Auth leaked-password protection (currently reported disabled by the Supabase security check).
- Publish a fresh Vercel Preview deployment and test the public English/Persian pages. Vercel's deployment API currently reports its free daily deployment quota has been exceeded; retry after the 24-hour reset or resolve the team's plan limit.
- Test owner login, password recovery, create/edit/publish/archive, and image uploads in the preview.
- Verify signed media URLs for both public published projects and the owner workspace.
- Review the preview before merging the feature branch to `main`.
