begin;

-- Existing quotes were already public. New quotes start as drafts.
alter table public.testimonials
  add column if not exists published_at timestamptz default statement_timestamp(),
  add column if not exists sample_key text,
  add column if not exists project_id bigint
    constraint portfolio_testimonials_project_id_fkey
    references public.projects (id) on delete set null;

alter table public.testimonials
  alter column published_at drop default,
  alter column role drop not null,
  alter column avatar_url drop not null,
  drop constraint if exists portfolio_testimonials_samples_stay_drafts;

alter table public.testimonials
  add constraint portfolio_testimonials_samples_stay_drafts
  check (sample_key is null or published_at is null);

create unique index if not exists portfolio_testimonials_sample_key
  on public.testimonials (sample_key);

alter table public.testimonials enable row level security;
revoke insert, update, delete, truncate on public.testimonials from public, anon;
revoke truncate on public.testimonials from authenticated;
grant select on public.testimonials to anon, authenticated;
grant insert, update, delete on public.testimonials to authenticated;

drop policy if exists portfolio_testimonials_read on public.testimonials;
drop policy if exists portfolio_testimonials_visibility on public.testimonials;
drop policy if exists portfolio_testimonials_admin_write on public.testimonials;
drop policy if exists portfolio_testimonials_insert_guard on public.testimonials;
drop policy if exists portfolio_testimonials_update_guard on public.testimonials;
drop policy if exists portfolio_testimonials_delete_guard on public.testimonials;

create policy portfolio_testimonials_read on public.testimonials
  for select to anon, authenticated
  using (published_at is not null and sample_key is null);

-- Keep drafts private even when other permissive policies exist.
create policy portfolio_testimonials_visibility on public.testimonials as restrictive
  for select to anon, authenticated
  using (
    (published_at is not null and sample_key is null)
    or (current_user = 'authenticated' and (select public.portfolio_is_admin()))
  );

create policy portfolio_testimonials_admin_write on public.testimonials
  for all to authenticated
  using ((select public.portfolio_is_admin()))
  with check ((select public.portfolio_is_admin()));

create policy portfolio_testimonials_insert_guard on public.testimonials as restrictive
  for insert to anon, authenticated with check ((select public.portfolio_is_admin()));

create policy portfolio_testimonials_update_guard on public.testimonials as restrictive
  for update to anon, authenticated using ((select public.portfolio_is_admin()))
  with check ((select public.portfolio_is_admin()));

create policy portfolio_testimonials_delete_guard on public.testimonials as restrictive
  for delete to anon, authenticated using ((select public.portfolio_is_admin()));

do $$
declare
  testimonial_sequence text := pg_get_serial_sequence('public.testimonials', 'id');
begin
  if testimonial_sequence is not null then
    execute format('grant usage on sequence %s to authenticated', testimonial_sequence);
  end if;
end;
$$;

insert into public.testimonials (sample_key, name, role, feedback, published_at)
values
  ('landing-page', 'Sample client', 'Landing page example',
    'The page made our offer easier to explain, and the mobile layout made the next step clear for visitors.', null),
  ('business-website', 'Sample client', 'Business website example',
    'We knew what was happening throughout the project. At handover, we could update our opening hours and services ourselves.', null),
  ('website-refresh', 'Sample client', 'Website refresh example',
    'The new navigation made it easier to find the information our customers ask for most often.', null)
on conflict (sample_key) do nothing;

commit;
