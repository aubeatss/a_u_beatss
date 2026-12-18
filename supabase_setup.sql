-- Run this in Supabase Dashboard > SQL Editor.
create table if not exists public.tracks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null check (char_length(title) between 1 and 100),
  artist text not null check (char_length(artist) between 1 and 80),
  genre text default '',
  audio_path text not null,
  audio_url text not null,
  status text not null default 'published' check (status in ('published','removed')),
  created_at timestamptz not null default now()
);
alter table public.tracks enable row level security;
drop policy if exists "Anyone can read published tracks" on public.tracks;
create policy "Anyone can read published tracks" on public.tracks for select using (status = 'published');
drop policy if exists "Signed-in users can publish their own tracks" on public.tracks;
create policy "Signed-in users can publish their own tracks" on public.tracks for insert to authenticated with check (auth.uid() = user_id);
drop policy if exists "Owners can remove their own tracks" on public.tracks;
create policy "Owners can remove their own tracks" on public.tracks for delete to authenticated using (auth.uid() = user_id);

-- Create a Storage bucket named public-music in Dashboard > Storage.
-- Set it to PUBLIC. Then run these policies:
drop policy if exists "Public can listen to uploaded music" on storage.objects;
create policy "Public can listen to uploaded music" on storage.objects for select using (bucket_id = 'public-music');
drop policy if exists "Signed-in users can upload to own folder" on storage.objects;
create policy "Signed-in users can upload to own folder" on storage.objects for insert to authenticated with check (bucket_id = 'public-music' and (storage.foldername(name))[1] = auth.uid()::text);
drop policy if exists "Owners can delete their own uploaded files" on storage.objects;
create policy "Owners can delete their own uploaded files" on storage.objects for delete to authenticated using (bucket_id = 'public-music' and (storage.foldername(name))[1] = auth.uid()::text);
