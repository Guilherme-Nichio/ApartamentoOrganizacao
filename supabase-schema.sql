-- =====================================================================
--  NINHO · Esquema do banco de dados (Supabase / PostgreSQL)
--  Cole TODO este conteúdo no Supabase: SQL Editor > New query > Run.
-- =====================================================================

-- ---------- TABELAS -------------------------------------------------

-- Itens do marketplace (sofá, m² de piso, prego, lâmpada, etc.)
create table if not exists public.items (
  id            uuid primary key default gen_random_uuid(),
  name          text        not null,
  description   text        default '',
  category      text        default 'Geral',
  unit          text        default 'unidade',   -- ex.: unidade, m², caixa, metro
  unit_price    numeric     not null default 0,  -- preço por unidade (R$)
  quantity_goal numeric     not null default 1,  -- quantas unidades queremos comprar
  image_url     text        default '',
  sort_order    integer     default 0,
  created_at    timestamptz default now()
);

-- Contribuições (cada vez que alguém paga uma parte ou o total)
create table if not exists public.contributions (
  id               uuid primary key default gen_random_uuid(),
  item_id          uuid references public.items(id) on delete cascade,
  amount           numeric     not null,          -- quanto foi PAGO via PIX (R$)
  credit           numeric,                        -- quanto entrou no cofre (com bônus de promo/cupom)
  quantity         numeric     default 0,          -- quantas unidades isso cobre
  contributor_name text        default '',
  note             text        default '',
  created_at       timestamptz default now()
);

-- Para quem já tinha o banco da v1: garante a coluna nova.
alter table public.contributions add column if not exists credit numeric;

-- Cupons de desconto (ganhos após contribuir, usados na próxima)
create table if not exists public.coupons (
  id          uuid primary key default gen_random_uuid(),
  code        text not null,
  kind        text not null default 'percent',   -- 'percent' | 'fixed'
  value       numeric not null default 0,         -- 10 (=10%) ou 50 (=R$50)
  label       text default '',
  min_amount  numeric default 0,                  -- valor mínimo da contribuição
  used        boolean default false,
  used_at     timestamptz,
  expires_at  timestamptz,
  created_at  timestamptz default now()
);

-- Configurações gerais (chave/valor): código PIX, chave, beneficiário, meta...
create table if not exists public.settings (
  key   text primary key,
  value text default ''
);

-- ---------- ÍNDICES -------------------------------------------------
create index if not exists idx_contributions_item on public.contributions(item_id);
create index if not exists idx_items_sort on public.items(sort_order, created_at);

-- ---------- VIEW DE TOTAIS POR ITEM --------------------------------
create or replace view public.item_totals as
select
  i.id,
  coalesce(sum(c.amount), 0)   as saved_amount,
  coalesce(sum(c.quantity), 0) as saved_quantity,
  count(c.id)                  as contributions_count
from public.items i
left join public.contributions c on c.item_id = i.id
group by i.id;

-- =====================================================================
--  SEGURANÇA (RLS)
--  Política PERMISSIVA: qualquer pessoa com o link pode ler e gravar.
--  É o suficiente para um app pessoal entre o casal.
--  Para travar de verdade, veja a seção "Segurança" no README.
-- =====================================================================
alter table public.items         enable row level security;
alter table public.contributions enable row level security;
alter table public.settings      enable row level security;
alter table public.coupons       enable row level security;

drop policy if exists "ninho_items_all"         on public.items;
drop policy if exists "ninho_contributions_all" on public.contributions;
drop policy if exists "ninho_settings_all"       on public.settings;
drop policy if exists "ninho_coupons_all"        on public.coupons;

create policy "ninho_items_all"
  on public.items for all using (true) with check (true);

create policy "ninho_contributions_all"
  on public.contributions for all using (true) with check (true);

create policy "ninho_settings_all"
  on public.settings for all using (true) with check (true);

create policy "ninho_coupons_all"
  on public.coupons for all using (true) with check (true);

-- =====================================================================
--  DADOS INICIAIS (pode editar tudo depois pelo painel admin)
-- =====================================================================

-- Configurações: TROQUE o pix_code e a pix_key pelos seus dados reais!
insert into public.settings (key, value) values
  ('goal_title',  'Nosso apê novo'),
  ('goal_amount', '0'),
  ('pix_code',    '00020126360014BR.GOV.BCB.PIX0114SUACHAVEPIXAQUI5204000053039865802BR5909NOME6009SAO_PAULO62070503***6304ABCD'),
  ('pix_key',     'sua-chave-pix@email.com'),
  ('beneficiary', 'Nome do beneficiário'),
  ('promos_enabled', '1'),
  ('coupon_chance',  '0.45')
on conflict (key) do nothing;

-- Itens (catálogo inicial com 30 itens). Edite/troque tudo pelo painel Gestão.
-- image_url vazio = mostra um ícone elegante da categoria. Cole um link de foto pra trocar.
insert into public.items (name, description, category, unit, unit_price, quantity_goal, image_url, sort_order) values
  -- SALA
  ('Sofá retrátil 3 lugares', 'Sofá confortável pra sala de estar.', 'Sala', 'unidade', 2400.00, 1, '', 1),
  ('Rack para TV', 'Painel/rack pra TV e itens da sala.', 'Sala', 'unidade', 680.00, 1, '', 2),
  ('Smart TV 50"', 'Televisão da sala.', 'Sala', 'unidade', 2200.00, 1, '', 3),
  ('Mesa de centro', 'Mesinha de centro pra sala.', 'Sala', 'unidade', 350.00, 1, '', 4),
  ('Tapete grande', 'Tapete pra deixar a sala aconchegante.', 'Sala', 'unidade', 420.00, 1, '', 5),
  ('Cortinas', 'Cortinas pras janelas.', 'Sala', 'unidade', 280.00, 4, '', 6),
  -- COZINHA
  ('Geladeira frost free', 'Geladeira grande pra cozinha.', 'Cozinha', 'unidade', 3200.00, 1, '', 7),
  ('Fogão 4 bocas', 'Fogão de piso, 4 bocas.', 'Cozinha', 'unidade', 1300.00, 1, '', 8),
  ('Micro-ondas', 'Forno micro-ondas.', 'Cozinha', 'unidade', 650.00, 1, '', 9),
  ('Mesa de jantar', 'Mesa pra refeições.', 'Cozinha', 'unidade', 900.00, 1, '', 10),
  ('Cadeiras de jantar', 'Cadeiras pra mesa de jantar.', 'Cozinha', 'unidade', 180.00, 4, '', 11),
  ('Jogo de panelas', 'Conjunto de panelas pra cozinhar.', 'Cozinha', 'jogo', 450.00, 1, '', 12),
  ('Armário de cozinha', 'Balcão/armário pra cozinha.', 'Cozinha', 'unidade', 1500.00, 1, '', 13),
  -- QUARTO
  ('Cama box casal', 'Cama do quarto principal.', 'Quarto', 'unidade', 1800.00, 1, '', 14),
  ('Guarda-roupa casal', 'Guarda-roupa do quarto principal.', 'Quarto', 'unidade', 1600.00, 1, '', 15),
  ('Criado-mudo', 'Mesinhas de cabeceira.', 'Quarto', 'unidade', 220.00, 2, '', 16),
  ('Cômoda', 'Cômoda pra roupas.', 'Quarto', 'unidade', 540.00, 1, '', 17),
  ('Jogo de cama', 'Lençóis, fronhas e edredom.', 'Quarto', 'jogo', 250.00, 2, '', 18),
  -- BANHEIRO
  ('Chuveiro elétrico', 'Chuveiro pros banheiros.', 'Banheiro', 'unidade', 180.00, 2, '', 19),
  ('Espelho com armário', 'Espelheira pro banheiro.', 'Banheiro', 'unidade', 320.00, 1, '', 20),
  ('Kit de toalhas', 'Toalhas de banho e rosto.', 'Banheiro', 'kit', 160.00, 1, '', 21),
  ('Box de vidro', 'Box de vidro pro banheiro.', 'Banheiro', 'unidade', 750.00, 1, '', 22),
  -- REFORMA
  ('Piso laminado', 'Piso da sala e dos quartos.', 'Reforma', 'm²', 89.90, 60, '', 23),
  ('Porcelanato', 'Porcelanato pra cozinha e área molhada.', 'Reforma', 'm²', 64.90, 30, '', 24),
  ('Tinta látex (lata 18L)', 'Tinta pras paredes.', 'Reforma', 'lata', 290.00, 4, '', 25),
  -- CONSTRUÇÃO
  ('Caixa de pregos', 'Pregos pra montagem e ajustes.', 'Construção', 'caixa', 18.50, 5, '', 26),
  ('Saco de cimento', 'Cimento pra obra.', 'Construção', 'saco', 38.00, 10, '', 27),
  ('Argamassa', 'Argamassa pra assentar piso e azulejo.', 'Construção', 'saco', 26.00, 8, '', 28),
  -- ELÉTRICA
  ('Lâmpadas LED', 'Iluminação pra casa toda.', 'Elétrica', 'unidade', 24.90, 20, '', 29),
  ('Ventilador de teto', 'Ventiladores pros cômodos.', 'Elétrica', 'unidade', 230.00, 3, '', 30)
on conflict do nothing;
