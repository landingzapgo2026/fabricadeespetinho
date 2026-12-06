-- ============================================================================
-- Schema do Banco de Dados — Supabase (Sualojaaqui — QR Mesa)
-- Execute no SQL Editor do Supabase.
-- ============================================================================

-- Extensões
create extension if not exists "pgcrypto";

-- ----------------------------------------------------------------------------
-- 1. store_settings — Configurações da loja
-- ----------------------------------------------------------------------------
create table if not exists store_settings (
  id uuid primary key default gen_random_uuid(),
  name text not null default 'Sualojaaqui',
  cnpj text,
  phone text,
  address text,
  city text,
  pix_key text,
  pix_merchant_name text,
  pix_merchant_city text,
  updated_at timestamptz default now()
);

-- ----------------------------------------------------------------------------
-- 2. menu_items — Cardápio
-- ----------------------------------------------------------------------------
create table if not exists menu_items (
  id text primary key,
  name text not null,
  description text,
  price numeric(10,2) not null default 0,
  category text not null,
  sector text not null check (sector in ('churrasqueira','cozinha','copa')),
  image_url text,
  available boolean default true,
  created_at timestamptz default now()
);

-- ----------------------------------------------------------------------------
-- 3. restaurant_tables — Mesas do restaurante
-- ----------------------------------------------------------------------------
create table if not exists restaurant_tables (
  number text primary key,
  status text not null default 'livre' check (status in ('livre','ocupada','chamando','limpeza')),
  current_total numeric(10,2) default 0,
  updated_at timestamptz default now()
);

-- ----------------------------------------------------------------------------
-- 4. orders — Pedidos
-- ----------------------------------------------------------------------------
create table if not exists orders (
  id text primary key,
  table_number text,
  customer_name text,
  customer_phone text,
  customer_address text,
  order_type text not null check (order_type in ('mesa','delivery')),
  items jsonb not null default '[]'::jsonb,
  total numeric(10,2) not null default 0,
  payment_method text,
  status text not null default 'recebido',
  payment_status text not null default 'pending'
    check (payment_status in ('pending','awaiting_confirmation','paid')),
  created_at timestamptz default now()
);

-- ----------------------------------------------------------------------------
-- 5. waiter_calls — Chamados de garçom
-- ----------------------------------------------------------------------------
create table if not exists waiter_calls (
  id text primary key,
  table_number text not null,
  reason text,
  resolved boolean default false,
  created_at timestamptz default now()
);

-- ----------------------------------------------------------------------------
-- Row Level Security (RLS)
-- ----------------------------------------------------------------------------
alter table store_settings enable row level security;
alter table menu_items enable row level security;
alter table restaurant_tables enable row level security;
alter table orders enable row level security;
alter table waiter_calls enable row level security;

-- Leitura pública (cardápio, mesas, config)
create policy "Public read store_settings" on store_settings for select using (true);
create policy "Public read menu_items" on menu_items for select using (true);
create policy "Public read restaurant_tables" on restaurant_tables for select using (true);
create policy "Public read orders" on orders for select using (true);
create policy "Public read waiter_calls" on waiter_calls for select using (true);

-- Inserção/atualização pública para pedidos e chamados (cliente entrega dados)
create policy "Public insert orders" on orders for insert with check (true);
create policy "Public update orders" on orders for update using (true);

create policy "Public insert waiter_calls" on waiter_calls for insert with check (true);
create policy "Public update waiter_calls" on waiter_calls for update using (true);

-- Mesas e cardápio: escrita livre para o app (em produção, restringir por role admin)
create policy "Public manage restaurant_tables" on restaurant_tables for all using (true);
create policy "Public manage menu_items" on menu_items for all using (true);
create policy "Public manage store_settings" on store_settings for all using (true);

-- ----------------------------------------------------------------------------
-- Realtime (Supabase Realtime)
-- ----------------------------------------------------------------------------
alter publication supabase_realtime add table orders, restaurant_tables, waiter_calls;

-- ----------------------------------------------------------------------------
-- Seed — Config da loja
-- ----------------------------------------------------------------------------
insert into store_settings (id, name, cnpj, phone, address, city)
values (
  '00000000-0000-0000-0000-000000000001',
  'Sualojaaqui',
  '12.345.678/0001-90',
  '5599999999000',
  'Av. das Brasas, 1200 - Centro',
  'Sua Cidade/UF'
)
on conflict (id) do nothing;

-- ----------------------------------------------------------------------------
-- Seed — Mesas (01 a 12)
-- ----------------------------------------------------------------------------
insert into restaurant_tables (number, status, current_total)
select
  to_char(g, 'FM00'),
  'livre',
  0
from generate_series(1, 12) as g
on conflict (number) do nothing;

-- ----------------------------------------------------------------------------
-- Seed — Cardápio (itens de src/lib/data.ts)
-- ----------------------------------------------------------------------------
insert into menu_items (id, name, description, price, category, sector, image_url, available) values
('combo-galeto','Combo Galeto Completo na Brasa','Galeto inteiro na brasa + 2 guarnições à escolha + vinagrete. Serve 4 pessoas.',119.90,'Combos Família','churrasqueira','https://images.pexels.com/photos/9500198/pexels-photo-9500198.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',true),
('combo-familia-brasa','Combo Família da Brasa','Galeto + picanha fatiada + 3 guarnições + 2 refrigerantes. Serve até 6 pessoas.',189.90,'Combos Família','churrasqueira','https://images.pexels.com/photos/30146227/pexels-photo-30146227.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',true),
('combo-casal','Combo do Casal','Meio galeto na brasa + 2 guarnições + 2 sucos naturais. Serve 2 pessoas.',89.90,'Combos Família','churrasqueira','https://images.pexels.com/photos/37322776/pexels-photo-37322776.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',true),
('galeto-tradicional','Galeto Tradicional na Brasa','Galeto inteiro marinado 12h e assado na brasa de lenha, crocante e suculento.',79.90,'Galetos na Brasa','churrasqueira','https://images.pexels.com/photos/8769143/pexels-photo-8769143.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',true),
('meio-galeto','Meio Galeto na Brasa','Porção individual do nosso galeto assado no carvão com toque de manteiga da terra.',45.90,'Galetos na Brasa','churrasqueira','https://images.pexels.com/photos/37322776/pexels-photo-37322776.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',true),
('asa-parrilla','Porção de Asas na Parrilha','10 asas marinadas com molho barbecue defumado da casa.',39.90,'Galetos na Brasa','churrasqueira','https://images.pexels.com/photos/37324427/pexels-photo-37324427.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',true),
('picanha-argentina','Picanha Argentina na Tábua','400g de picanha maturada fatiada na hora, com alho assado e vinagrete.',139.90,'Cortes Nobres','churrasqueira','https://images.pexels.com/photos/40646907/pexels-photo-40646907.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',true),
('picanha-fatias','Fatias de Picanha na Chapa','12 fatias grelhadas no ponto, servidas na chapa de ferro quente.',99.90,'Cortes Nobres','churrasqueira','https://images.pexels.com/photos/40646909/pexels-photo-40646909.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',true),
('espeto-misto','Espeto Misto da Sualojaaqui','Espetinho de contra-filé, frango e linguiça artesanal na brasa.',59.90,'Cortes Nobres','churrasqueira','https://images.pexels.com/photos/40646204/pexels-photo-40646204.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',true),
('costela-brasa','Costela na Brasa ao Barbecue','Costela bovina assada lentamente por 6 horas, desmanchando.',89.90,'Cortes Nobres','churrasqueira','https://images.pexels.com/photos/28893439/pexels-photo-28893439.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',true),
('baiao-dois','Baião de Dois Cremoso','Arroz, feijão de corda, queijo coalho e nata, no estilo nordestino.',32.90,'Guarnições','cozinha','https://images.pexels.com/photos/34284708/pexels-photo-34284708.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',true),
('farofa-manteiga','Farofa na Manteiga da Terra','Farofa dourada na manteiga de garrafa com banana da terra.',18.90,'Guarnições','cozinha','https://images.pexels.com/photos/19781600/pexels-photo-19781600.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',true),
('macaxeira-frita','Macaxeira Dourada','Macaxeira cozida e frita na hora, crocante por fora e macia por dentro.',21.90,'Guarnições','cozinha','https://images.pexels.com/photos/18303016/pexels-photo-18303016.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',true),
('fritas-rusticas','Batata Frita Rústica','Batatas com casca, alecrim e flor de sal. Porção grande.',19.90,'Guarnições','cozinha','https://images.pexels.com/photos/39799185/pexels-photo-39799185.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',true),
('feijoada-copa','Caldo de Feijoada da Casa','Caldo encorpado de feijoada servido quente.',24.90,'Guarnições','cozinha','https://images.pexels.com/photos/34234280/pexels-photo-34234280.png?auto=compress&cs=tinysrgb&h=650&w=940',true),
('suco-caja','Suco Natural de Cajá 500ml','Feito na hora com fruta fresca, sem açúcar adicionado.',12.90,'Bebidas','copa','https://images.pexels.com/photos/37214597/pexels-photo-37214597.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',true),
('suco-baia','Suco de Graviola 500ml','Cremoso e refrescante, direto da fruteira.',13.90,'Bebidas','copa','https://images.pexels.com/photos/8215110/pexels-photo-8215110.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',true),
('refri-lata','Refrigerante Lata 350ml','Cola, guaraná ou limão.',7.90,'Bebidas','copa','https://images.pexels.com/photos/2479242/pexels-photo-2479242.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',true),
('agua-mineral','Água Mineral 500ml','Com ou sem gás.',5.90,'Bebidas','copa','https://images.pexels.com/photos/8215113/pexels-photo-8215113.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',true),
('pudim-leite','Pudim de Leite da Casa','Cremoso, com calda de caramelo artesanal.',14.90,'Sobremesas','cozinha','https://images.pexels.com/photos/34474034/pexels-photo-34474034.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',true),
('torta-banana','Torta de Banana com Caramelo','Fatia generosa com sorvete de creme.',16.90,'Sobremesas','cozinha','https://images.pexels.com/photos/6605961/pexels-photo-6605961.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',true),
('petit-gateau','Petit Gâteau com Doce de Leite','Bolo quentinho de chocolate com recheio escorrendo.',18.90,'Sobremesas','cozinha','https://images.pexels.com/photos/302468/pexels-photo-302468.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',true),
('banana-frita','Banana Frita na Brasa','Banana da terra caramelizada com canela e leite condensado.',12.90,'Sobremesas','cozinha','https://images.pexels.com/photos/34474033/pexels-photo-34474033.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',true)
on conflict (id) do nothing;
