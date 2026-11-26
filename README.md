# Adhitya Ramadhan Putra — Portfolio

A Next.js portfolio with a filterable project gallery, an email contact form, and a Supabase-backed CMS at `/admin`.

## Local setup

Install dependencies with `pnpm install --frozen-lockfile` and run `pnpm dev`. Open [localhost:3000](http://localhost:3000).

Copy `.env.example` to `.env.local` and fill in the Supabase values from the project's Connect panel.

| Variable | Value |
| --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Supabase publishable key. The existing `NEXT_PUBLIC_SUPABASE_ANON_KEY` is also supported. |
| `FONNTE_TOKEN` | Fonnte device token, server only |
| `FONNTE_PHONE` | WhatsApp number that receives new-contact notifications, server only |

When Supabase is unavailable, the profile, CV, and direct contact links remain accessible. Fonnte is optional for saving contacts. If an earlier deployment bundled the Fonnte token in a `NEXT_PUBLIC_*` variable, rotate it before deploying and use the server-only names above.

## Configure the CMS

1. Apply [the CMS migration](supabase/migrations/20261124150000_portfolio_cms.sql) and then [the demo URL migration](supabase/migrations/20261124160000_project_demo_url.sql) to the intended Supabase project. Use the Supabase SQL Editor, or `supabase db push` from a checkout already linked to that project. If the CMS already works, apply just the demo URL migration before deploying this version.
2. Create or locate the administrator under **Authentication → Users**. The CMS uses email and password, so enable the email provider and confirm the account's email. Copy the user's UUID.
3. Grant CMS access in the SQL Editor using that UUID.

   ```sql
   insert into public.portfolio_admins (user_id)
   values ('00000000-0000-0000-0000-000000000000')
   on conflict (user_id) do nothing;
   ```

4. Sign in at `/admin`. Enter a title, choose an existing category or select **Add new category**, and upload an image up to 4 MB (JPEG, PNG, or WebP). Enter an optional **Demo URL** to make the published project card open that demo in a new tab. Clear the field when editing to remove the link.

Project thumbnails are public. Supabase policies limit uploads and project writes to entries in `portfolio_admins`. The application uses the publishable key and the signed-in user's session for CMS requests.

## Manage testimonials

Apply [the testimonial workflow migration](supabase/migrations/20261126120000_testimonial_workflow.sql) in the Supabase SQL Editor after the CMS migration. Existing public testimonials stay published.

Open **Manage Testimonials** in `/admin`. Save a client quote as a draft, optionally link it to a project, then confirm the client's permission and publish it. Use **Unpublish** to move it back to drafts. The homepage shows up to three published quotes and hides the testimonials section and menu link when none are published.

The migration adds three fictional examples labeled **Example draft**. They are visible only in the CMS and cannot be published.

## Checks

- `pnpm lint`
- `pnpm build`
- `pnpm exec tsc --noEmit`
