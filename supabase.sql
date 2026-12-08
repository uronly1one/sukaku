-- sukaku v1.1 — tanpa login. Jalankan sekali di Supabase > SQL Editor > New query > Run.
-- Aman dijalankan ulang. Tiap perangkat memakai "kode sinkron" rahasia (dikirim lewat header x-sync-code).

create table if not exists public.tasks (
  id          uuid primary key,
  sync_code   text not null,
  title       text not null,
  notes       text not null default '',
  due_date    date not null,
  start_time  text,
  end_time    text,
  color       text not null default 'peach',
  repeat_mode text not null default 'none',
  remind      int  not null default 10,
  done_dates  jsonb not null default '[]'::jsonb,
  items       jsonb not null default '[]'::jsonb,
  checks      jsonb not null default '{}'::jsonb,
  deleted     boolean not null default false,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

drop policy if exists "tasks_own" on public.tasks;
drop policy if exists "tasks_by_code" on public.tasks;

-- jika tabel versi 1.0 (pakai user_id) sudah terlanjur dibuat
alter table public.tasks drop column if exists user_id;
alter table public.tasks add column if not exists sync_code text;

create index if not exists tasks_code_updated_idx on public.tasks (sync_code, updated_at);

create or replace function public.sukaku_touch() returns trigger
language plpgsql as $$
begin
  new.updated_at := now();
  return new;
end $$;

drop trigger if exists tasks_touch on public.tasks;
create trigger tasks_touch before insert or update on public.tasks
for each row execute function public.sukaku_touch();

alter table public.tasks enable row level security;

grant select, insert, update, delete on public.tasks to anon;

-- hanya baris dengan kode yang sama dengan header x-sync-code yang bisa diakses
create policy "tasks_by_code" on public.tasks
  for all to anon
  using (
    length(sync_code) >= 20
    and sync_code = (current_setting('request.headers', true)::json ->> 'x-sync-code')
  )
  with check (
    length(sync_code) >= 20
    and sync_code = (current_setting('request.headers', true)::json ->> 'x-sync-code')
  );
