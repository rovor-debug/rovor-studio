# ROVOR Admin CMS — Implementation Status

Working branch: `feature/rovor-admin-cms`

## Implemented on the feature branch

- Supabase SSR cookie client and session refresh middleware for private admin routes.
- Owner login using email/password, admin allow-list verification, sign-out, and password recovery callback.
- Protected admin overview, project list, bilingual create/edit forms, publication state, ordering, and featured flag.
- Private media uploads, signed previews, media library, and media deletion.
- Owner settings page and responsive admin styling.
- Preview-only Vercel environment variables for the ROVOR Supabase project.

## Safety and migration

- Production website and `main` branch have not been changed.
- Existing hardcoded `lib/projects.js` content remains the public website's source of truth.
- Existing three conceptual studies have not yet been imported into the database.
- The private Storage bucket is retained; previews use signed URLs.
- Public website routes are not switched to database content until import parity is verified.

## Outstanding release checks

- Add the Vercel preview URL to Supabase Auth's allowed redirect URLs if it is not already present.
- Enable Supabase leaked-password protection.
- Confirm the GitHub Actions build and Vercel preview build.
- Test owner login, password recovery, create/edit/publish/archive, and image uploads in the preview.
- Import the current three studies in both languages and compare all content before public-site migration.
