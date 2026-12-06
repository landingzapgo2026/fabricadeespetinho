-- ============================================================================
-- supabase/rls_auth.sql
-- Autenticação real, criação de usuários e Trava RLS para o projeto qrmesa
-- Execute no SQL Editor do Supabase (projeto: qrmesa).
-- ============================================================================

-- ----------------------------------------------------------------------------
-- 1. Habilitar Realtime nas tabelas necessárias (caso ainda não estejam)
-- ----------------------------------------------------------------------------
alter publication supabase_realtime add table orders, restaurant_tables, waiter_calls, menu_items, store_settings;

-- ----------------------------------------------------------------------------
-- 2. Row Level Security (RLS) — Trava de acesso
-- ----------------------------------------------------------------------------

-- Tabela: store_settings (config da loja + Pix)
alter table store_settings enable row level security;

-- Público (anon): apenas LEITURA
create policy "Public read store_settings"
  on store_settings for select
  to anon
  using (true);

-- Autenticado: acesso total
create policy "Authenticated all store_settings"
  on store_settings for all
  to authenticated
  using (true)
  with check (true);

-- Tabela: menu_items (cardápio)
alter table menu_items enable row level security;

create policy "Public read menu_items"
  on menu_items for select
  to anon
  using (true);

create policy "Authenticated all menu_items"
  on menu_items for all
  to authenticated
  using (true)
  with check (true);

-- Tabela: restaurant_tables (mesas)
alter table restaurant_tables enable row level security;

create policy "Public read restaurant_tables"
  on restaurant_tables for select
  to anon
  using (true);

create policy "Authenticated all restaurant_tables"
  on restaurant_tables for all
  to authenticated
  using (true)
  with check (true);

-- Tabela: orders (pedidos)
alter table orders enable row level security;

-- Público (anon): LEITURA de qualquer pedido (necessário para acompanhamento)
create policy "Public read orders"
  on orders for select
  to anon
  using (true);

-- Público (anon): CRIAR pedidos apenas com payment_status = 'pending'
create policy "Public insert pending orders"
  on orders for insert
  to anon
  with check (payment_status = 'pending');

-- Público (anon): UPDATE APENAS payment_status para 'awaiting_confirmation' (cliente informa Pix)
create policy "Public update awaiting_confirmation orders"
  on orders for update
  to anon
  using (true)
  with check (
    payment_status = 'awaiting_confirmation'
    and payment_method is not null
  );

-- Autenticado: acesso total
create policy "Authenticated all orders"
  on orders for all
  to authenticated
  using (true)
  with check (true);

-- Tabela: waiter_calls (chamados de garçom)
alter table waiter_calls enable row level security;

-- Público (anon): CRIAR chamados
create policy "Public insert waiter_calls"
  on waiter_calls for insert
  to anon
  with check (true);

-- Público (anon): LEITURA de chamados
create policy "Public read waiter_calls"
  on waiter_calls for select
  to anon
  using (true);

-- Autenticado: acesso total
create policy "Authenticated all waiter_calls"
  on waiter_calls for all
  to authenticated
  using (true)
  with check (true);

-- ----------------------------------------------------------------------------
-- 3. Criação de usuários iniciais via Supabase Auth
-- ----------------------------------------------------------------------------
-- NOTA: Estes comandos requerem a service_role key (não a anon key).
-- Execute no SQL Editor usando a aba com service_role, ou use a API Admin:
--
--   POST /auth/v1/admin/users com header: apikey: <SERVICE_ROLE_KEY>
--   Body: { email: "admin@qrmesa.com", password: "Ce157404", email_confirm: true }
--
-- Abaixo estão os comandos SQL para criar os usuários (requer service_role):
--
-- insert into auth.users (
--   instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
--   created_at, updated_at, confirmation_token, recovery_token
-- ) values (
--   '00000000-0000-0000-0000-000000000000',
--   gen_random_uuid(),
--   'authenticated',
--   'authenticated',
--   'admin@qrmesa.com',
--   crypt('Ce157404', gen_salt('bf')),
--   now(),
--   now(),
--   now(),
--   '',
--   ''
-- );
--
-- insert into auth.users (
--   instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
--   created_at, updated_at, confirmation_token, recovery_token
-- ) values (
--   '00000000-0000-0000-0000-000000000000',
--   gen_random_uuid(),
--   'authenticated',
--   'authenticated',
--   'caixa@qrmesa.com',
--   crypt('caixa123', gen_salt('bf')),
--   now(),
--   now(),
--   now(),
--   '',
--   ''
-- );

-- ----------------------------------------------------------------------------
-- 4. Seed inicial da loja (se ainda não existir)
-- ----------------------------------------------------------------------------
insert into store_settings (id, name, cnpj, phone, address, city, pix_key, pix_merchant_name, pix_merchant_city)
values (
  '00000000-0000-0000-0000-000000000001',
  'Sualojaaqui',
  '12.345.678/0001-90',
  '5599999999000',
  'Av. das Brasas, 1200 - Centro',
  'Sua Cidade/UF',
  null,
  'Sualojaaqui',
  'Sao Paulo'
)
on conflict (id) do nothing;

-- ----------------------------------------------------------------------------
-- Fim do script
-- ============================================================================
