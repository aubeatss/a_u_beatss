# A U Beats — Public Music Library (MVP)

This version adds public song discovery and authenticated uploads. GitHub Pages serves the front end; Supabase provides accounts, the public tracks table, and audio storage.

## Important before launch

- Upload only recordings you own or have written permission/licensing to distribute publicly. A user's checkbox is not a substitute for checking rights.
- Public bucket URLs are accessible to anyone. Uploaded files are public and may be copied; do not upload private recordings.
- This is an MVP, not a fully moderated commercial streaming service. Before inviting the public, add reporting/moderation, takedown contact/process, terms, privacy policy, abuse controls, quotas/rate limits, and backups.
- The starter limits uploads to 20 MB in the browser. Also configure a matching file-size limit in Supabase Storage.

## 1. Create Supabase backend (free tier may have limits)

1. Create a project at https://supabase.com/ and keep its Project URL and anon/public key.
2. In Storage, create a bucket named `public-music` and mark it **Public**.
3. Open SQL Editor and run all of `supabase_setup.sql`.
4. In Authentication > URL Configuration, add your GitHub Pages URL to Site URL and Redirect URLs: `https://aubeatss.github.io/a_u_beatss/`.
5. In Storage settings, set a 20 MB file limit and allow audio MIME types where supported.

## 2. Connect the website

Open `app.js` and replace:

- `PASTE_SUPABASE_PROJECT_URL_HERE` with your Supabase Project URL.
- `PASTE_SUPABASE_ANON_KEY_HERE` with your Supabase anon/public key.

The anon key is intended for browser use when Row Level Security is enabled. Never put a Supabase service-role key in this website.

## 3. Publish update to GitHub

Upload/replace the project files in your repository, commit to `main`, and wait for GitHub Pages to redeploy. Then open `https://aubeatss.github.io/a_u_beatss/`.

## What works after setup

- Email/password account creation and sign-in.
- Authenticated users can upload audio files up to 20 MB.
- Published tracks appear in a shared public library and can be played by visitors.
- Search filters the public list.
- Uploaders can sign out.

## Current limitations

- No admin moderation dashboard or report button yet.
- No album art, playlists, artist pages, upload progress, or account recovery UI yet.
- The public tracks list is capped at the latest 100 entries.
- Supabase email confirmation and SMTP behavior depend on your project settings.
