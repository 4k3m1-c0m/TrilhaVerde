-- Execute no SQL Editor do Supabase.
create extension if not exists pgcrypto;

create table if not exists public.pontos_trilha (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  nome_ponto text not null,
  dificuldade text default 'Leve' check (dificuldade in ('Leve', 'Moderada', 'Difícil')),
  foto_base64 text,
  latitude float8,
  longitude float8,
  created_at timestamptz not null default now()
);

alter table public.pontos_trilha enable row level security;

drop policy if exists "Usuário pode visualizar seus pontos" on public.pontos_trilha;
create policy "Usuário pode visualizar seus pontos"
on public.pontos_trilha for select
to authenticated
using (auth.uid() = user_id);

drop policy if exists "Usuário pode cadastrar seus pontos" on public.pontos_trilha;
create policy "Usuário pode cadastrar seus pontos"
on public.pontos_trilha for insert
to authenticated
with check (auth.uid() = user_id);

drop policy if exists "Usuário pode atualizar seus pontos" on public.pontos_trilha;
create policy "Usuário pode atualizar seus pontos"
on public.pontos_trilha for update
to authenticated
using (auth.uid() = user_id)
with check (auth.uid() = user_id);

drop policy if exists "Usuário pode excluir seus pontos" on public.pontos_trilha;
create policy "Usuário pode excluir seus pontos"
on public.pontos_trilha for delete
to authenticated
using (auth.uid() = user_id);
