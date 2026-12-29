-- Test E2 : une table de demandes, protégée ligne par ligne.
create table public.demandes (
  id bigint generated always as identity primary key,
  titre text not null check (length(titre) between 1 and 200),
  statut text not null default 'nouvelle' check (statut in ('nouvelle', 'terminee')),
  auteur uuid not null default auth.uid() references auth.users (id) on delete cascade,
  cree_le timestamptz not null default now()
);

alter table public.demandes enable row level security;
revoke all on public.demandes from anon;
grant select, insert, update on public.demandes to authenticated;

create policy "Lire ses demandes" on public.demandes
  for select to authenticated using (auteur = (select auth.uid()));
create policy "Créer ses demandes" on public.demandes
  for insert to authenticated with check (auteur = (select auth.uid()));
create policy "Modifier ses demandes" on public.demandes
  for update to authenticated
  using (auteur = (select auth.uid())) with check (auteur = (select auth.uid()));
