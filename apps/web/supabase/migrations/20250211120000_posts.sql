/*
 * -------------------------------------------------------
 * Section: Blog Posts
 * Creates the table used to store blog posts and its RLS policies
 * -------------------------------------------------------
 */

-- Ensure the kit schema exists (required for the trigger function)
create schema if not exists kit;

create table if not exists public.posts (
    id uuid primary key default extensions.uuid_generate_v4(),
    title text not null,
    slug text unique not null,
    excerpt text,
    body text not null,
    author_id uuid not null references auth.users (id) on delete cascade,
    published_at timestamp with time zone not null default timezone('utc'::text, now()),
    created_at timestamp with time zone not null default timezone('utc'::text, now()),
    updated_at timestamp with time zone not null default timezone('utc'::text, now())
);

comment on table public.posts is 'Stores published blog posts';
comment on column public.posts.slug is 'Unique slug used to generate post URLs';
comment on column public.posts.excerpt is 'Short summary displayed in listings';
comment on column public.posts.body is 'Rich text content of the blog post';
comment on column public.posts.author_id is 'Reference to the Supabase auth user who created the post';

create
    or replace function kit.handle_post_updated_at() returns trigger as
$$
begin
    new.updated_at = timezone('utc'::text, now());
    return new;
end;
$$ language plpgsql
    set search_path = '';

drop trigger if exists set_post_updated_at on public.posts;

create trigger set_post_updated_at
    before update on public.posts
    for each row
execute function kit.handle_post_updated_at();

alter table public.posts enable row level security;

create policy posts_select_public on public.posts for select using (true);

create policy posts_insert_authenticated on public.posts
    for insert
    to authenticated
    with check (auth.uid() = author_id);

create policy posts_update_authenticated on public.posts
    for update
    to authenticated
    using (auth.uid() = author_id)
    with check (auth.uid() = author_id);

create policy posts_delete_authenticated on public.posts
    for delete
    to authenticated
    using (auth.uid() = author_id);

grant select on table public.posts to anon, authenticated, service_role;
grant insert, update, delete on table public.posts to authenticated, service_role;


