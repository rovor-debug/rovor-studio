# ROVOR Admin CMS — Architecture & Delivery Plan

Status: architecture proposal; no production code or infrastructure changed yet.
Base: `main` at `61ac558175bf31a14d249c9b5073c3cb1643983c`.
Working branch: `feature/rovor-admin-cms`.

## Goals

- Preserve the existing public ROVOR website and visual identity.
- Let the owner securely create, edit, preview, publish, reorder, and archive projects without editing source files.
- Upload and manage project cover images and galleries.
- Maintain English and Persian content independently, including correct RTL/LTR rendering.
- Keep ROVOR infrastructure separate from DATRA.

## Current site integration points

- Project source of truth is currently `lib/projects.js`.
- English listing/detail routes: `/work`, `/projects/[slug]`.
- Persian listing/detail routes: `/fa/work`, `/fa/projects/[slug]`.
- The current project object includes title, type, year, location, image, description, concept, design intent, spatial strategy, design moves, diagram type/caption, materials, status, and gallery images.
- The public pages currently import the project array directly. The migration must preserve the existing route structure and presentation.

## Target architecture

- Next.js App Router remains the public site and admin application.
- A dedicated Supabase organization and project owned by ROVOR; never use DATRA's Supabase project or database.
- Supabase Auth for the single private owner account.
- Supabase Postgres for project content and metadata.
- Supabase Storage for project images and other media.
- Vercel project `rovor-studio` in team `rovor-e37ed544` remains the canonical production project because it owns `rovorarchitecture.vercel.app`.
- GitHub branch previews are used for testing; merge to `main` only after review.

## Admin routes

- `/admin/login`: private owner login and password recovery.
- `/admin`: dashboard and recent content activity.
- `/admin/projects`: list, search, filter by draft/published/archived.
- `/admin/projects/new`: create a project.
- `/admin/projects/[id]`: edit project content and media.
- `/admin/media`: media library with upload, search, and usage references.
- `/admin/settings`: owner account and basic site settings.

No public sign-up route. The owner account is provisioned deliberately. All admin pages and mutations must verify the authenticated user and the admin allow-list on the server.

## Data model

### `admin_users`
- `user_id uuid primary key references auth.users(id)`
- `created_at timestamptz not null default now()`
- Only explicitly allow-listed owner accounts are administrators.

### `projects`
- `id uuid primary key default gen_random_uuid()`
- `slug text unique not null`
- `project_number text`
- `project_type text`
- `year_label text`
- `location_label text`
- `status text not null check (status in ('draft','published','archived'))`
- `is_featured boolean not null default false`
- `display_order integer not null default 0`
- `diagram_type text`
- `created_at timestamptz not null default now()`
- `updated_at timestamptz not null default now()`
- `published_at timestamptz`

### `project_translations`
- `id uuid primary key default gen_random_uuid()`
- `project_id uuid not null references projects(id) on delete cascade`
- `locale text not null check (locale in ('en','fa'))`
- `title text not null`
- `type_label text`
- `description text`
- `concept text`
- `design_intent text`
- `spatial_strategy text`
- `diagram_caption text`
- `materials text`
- `status_label text`
- `design_moves jsonb not null default '[]'::jsonb`
- `created_at timestamptz not null default now()`
- `updated_at timestamptz not null default now()`
- Unique constraint: (`project_id`, `locale`).

### `project_media`
- `id uuid primary key default gen_random_uuid()`
- `project_id uuid not null references projects(id) on delete cascade`
- `storage_path text not null`
- `media_role text not null check (media_role in ('cover','gallery','diagram','attachment'))`
- `sort_order integer not null default 0`
- `alt_en text`
- `alt_fa text`
- `created_at timestamptz not null default now()`

The media table stores stable Storage paths, not temporary signed URLs. The UI resolves the public URL from the bucket/path when rendering.

## Storage and access policy

- Bucket: `rovor-project-media`.
- Public read is allowed only for assets intended to appear on published public project pages.
- Upload, update, and delete require an authenticated allow-listed admin.
- Validate file type and size in the server action and storage policy; generate collision-resistant paths.
- Never expose Supabase service-role credentials to browser code.
- RLS is enabled on every application table.
- Anonymous users can select only published projects and their translations/media.
- Only allow-listed administrators can insert, update, delete, reorder, publish, or archive content.
- Admin checks are enforced server-side and by RLS; hiding admin UI is not a security boundary.

## Integration strategy

1. Add Supabase SSR/client utilities and environment-variable validation.
2. Add SQL migrations, indexes, updated-at triggers, and RLS policies.
3. Create and test the private owner account after the ROVOR Supabase project exists.
4. Import the three existing concept studies from `lib/projects.js`, including English and Persian text and current image references.
5. Add a server-side project repository/data-access layer.
6. Replace direct imports from `lib/projects.js` in public listing/detail routes with published database records while preserving page markup and metadata.
7. Add admin CRUD, media upload/reorder, draft preview, publish/archive, and cache revalidation.
8. Verify public pages, Persian/English routes, mobile layouts, auth boundaries, and image delivery in a Vercel Preview deployment.
9. Merge to `main) only after acceptance; production deployment should happen through the canonical Vercel project.

## Delivery phases

### Phase 0 — Infrastructure and safety
- Confirm the independent ROVOR Supabase organization/project.
- Confirm canonical Vercel production project and environment ownership.
- Keep duplicate Vercel projects untouched until the owner explicitly approves cleanup.

### Phase 1 — Secure foundation
- Supabase SSR integration, migrations, RLS, private admin login, protected admin layout.

### Phase 2 — Project management
- Project list, create/edit form, bilingual fields, draft/publish/archive, ordering.

### Phase 3 — Media library
- Secure image upload, cover/gallery assignment, ordering, alt text, deletion safeguards.

### Phase 4 — Public-site migration
- Import current projects and switch public routes to database-backed published content.
- Preserve current URLs, SEO metadata, diagrams, and visual design.

### Phase 5 — Quality and release
- Test access control, upload validation, responsive UI, bilingual rendering, broken-image handling, and contact form.
- Release through a preview deployment and reviewed pull request.

## Release and safety rules

- Do not modify the production domain assignment or delete/pause any Vercel project as part of CMS implementation.
- Do not change `main` directly during development.
- Do not use DATRA credentials, storage, tables, or auth.
- Do not migrate away the existing hard-coded projects until database import and parity checks pass.
- Keep a rollback path: the existing `lib/projects.js` data remains available until the database-backed release is accepted.
