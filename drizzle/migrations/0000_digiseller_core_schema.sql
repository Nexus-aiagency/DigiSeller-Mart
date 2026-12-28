-- ROLES ENUM
create type public.app_role as enum ('admin','seller','buyer');
create type public.product_type as enum ('download','ebook','template','course','software','membership','subscription','bundle','preset','audio','video','graphics','font','prompt_pack','service','community');
create type public.product_status as enum ('draft','private','public','scheduled');
create type public.order_status as enum ('pending','paid','failed','refunded','cancelled');

-- PROFILES
create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  username text unique,
  display_name text,
  avatar_url text,
  bio text,
  country text,
  onboarding_intent text,
  created_at timestamptz not null default now()
);
grant select, insert, update on public.profiles to authenticated;
grant select on public.profiles to anon;
grant all on public.profiles to service_role;
alter table public.profiles enable row level security;
create policy "profiles are publicly readable" on public.profiles for select using (true);
create policy "users insert own profile" on public.profiles for insert to authenticated with check (auth.uid() = id);
create policy "users update own profile" on public.profiles for update to authenticated using (auth.uid() = id);

-- USER ROLES
create table public.user_roles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  role app_role not null,
  created_at timestamptz not null default now(),
  unique (user_id, role)
);
grant select on public.user_roles to authenticated;
grant all on public.user_roles to service_role;
alter table public.user_roles enable row level security;
create policy "users read own roles" on public.user_roles for select to authenticated using (auth.uid() = user_id);

create or replace function public.has_role(_user_id uuid, _role app_role)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.user_roles where user_id = _user_id and role = _role)
$$;

-- AUTO PROFILE ON SIGNUP
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, display_name, avatar_url)
  values (new.id, coalesce(new.raw_user_meta_data->>'full_name', split_part(new.email,'@',1)), new.raw_user_meta_data->>'avatar_url')
  on conflict (id) do nothing;
  insert into public.user_roles (user_id, role) values (new.id, 'buyer') on conflict do nothing;
  return new;
end; $$;
create trigger on_auth_user_created after insert on auth.users
for each row execute function public.handle_new_user();

-- CATEGORIES
create table public.categories (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  description text,
  icon text,
  sort_order int not null default 0
);
grant select on public.categories to anon, authenticated;
grant all on public.categories to service_role;
alter table public.categories enable row level security;
create policy "categories public read" on public.categories for select using (true);
create policy "admins manage categories" on public.categories for all to authenticated
  using (public.has_role(auth.uid(),'admin')) with check (public.has_role(auth.uid(),'admin'));

-- CREATOR PROFILES (storefronts)
create table public.creator_profiles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid unique references auth.users(id) on delete cascade,
  handle text not null unique,
  store_name text not null,
  tagline text,
  about text,
  avatar_url text,
  cover_url text,
  accent_color text default '#2f7dff',
  is_verified boolean not null default false,
  country text,
  created_at timestamptz not null default now()
);
grant select on public.creator_profiles to anon, authenticated;
grant insert, update on public.creator_profiles to authenticated;
grant all on public.creator_profiles to service_role;
alter table public.creator_profiles enable row level security;
create policy "storefronts public read" on public.creator_profiles for select using (true);
create policy "own storefront insert" on public.creator_profiles for insert to authenticated with check (auth.uid() = user_id);
create policy "own storefront update" on public.creator_profiles for update to authenticated using (auth.uid() = user_id);

-- PRODUCTS
create table public.products (
  id uuid primary key default gen_random_uuid(),
  creator_id uuid not null references public.creator_profiles(id) on delete cascade,
  category_id uuid references public.categories(id) on delete set null,
  slug text not null unique,
  name text not null,
  tagline text,
  description text,
  type product_type not null default 'download',
  status product_status not null default 'draft',
  price_cents int not null default 0,
  compare_at_cents int,
  currency text not null default 'INR',
  thumbnail_url text,
  gallery_urls text[] not null default '{}',
  tags text[] not null default '{}',
  file_formats text[] not null default '{}',
  license text not null default 'personal',
  license_terms text,
  whats_included text[] not null default '{}',
  version text default '1.0',
  rating numeric(3,2) not null default 0,
  review_count int not null default 0,
  sales_count int not null default 0,
  view_count int not null default 0,
  is_featured boolean not null default false,
  published_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index products_status_idx on public.products(status);
create index products_category_idx on public.products(category_id);
create index products_creator_idx on public.products(creator_id);
create index products_search_idx on public.products using gin (to_tsvector('english', name || ' ' || coalesce(tagline,'') || ' ' || coalesce(description,'')));
grant select on public.products to anon, authenticated;
grant insert, update, delete on public.products to authenticated;
grant all on public.products to service_role;
alter table public.products enable row level security;
create policy "public products readable" on public.products for select using (status = 'public');
create policy "owners read own products" on public.products for select to authenticated
  using (exists (select 1 from public.creator_profiles c where c.id = products.creator_id and c.user_id = auth.uid()));
create policy "admins read all products" on public.products for select to authenticated using (public.has_role(auth.uid(),'admin'));
create policy "owners insert products" on public.products for insert to authenticated
  with check (exists (select 1 from public.creator_profiles c where c.id = creator_id and c.user_id = auth.uid()));
create policy "owners update products" on public.products for update to authenticated
  using (exists (select 1 from public.creator_profiles c where c.id = products.creator_id and c.user_id = auth.uid()));
create policy "owners delete products" on public.products for delete to authenticated
  using (exists (select 1 from public.creator_profiles c where c.id = products.creator_id and c.user_id = auth.uid()));

-- PRODUCT FILES (metadata only; storage path never public)
create table public.product_files (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products(id) on delete cascade,
  label text not null,
  storage_path text not null,
  file_size_bytes bigint,
  mime_type text,
  created_at timestamptz not null default now()
);
grant select, insert, update, delete on public.product_files to authenticated;
grant all on public.product_files to service_role;
alter table public.product_files enable row level security;
create policy "sellers manage own files" on public.product_files for all to authenticated
  using (exists (select 1 from public.products p join public.creator_profiles c on c.id = p.creator_id
                 where p.id = product_files.product_id and c.user_id = auth.uid()))
  with check (exists (select 1 from public.products p join public.creator_profiles c on c.id = p.creator_id
                 where p.id = product_id and c.user_id = auth.uid()));

-- ORDERS
create table public.orders (
  id uuid primary key default gen_random_uuid(),
  buyer_id uuid not null references auth.users(id) on delete cascade,
  status order_status not null default 'pending',
  subtotal_cents int not null default 0,
  discount_cents int not null default 0,
  platform_fee_cents int not null default 0,
  total_cents int not null default 0,
  currency text not null default 'INR',
  provider text,
  provider_reference text,
  created_at timestamptz not null default now()
);
grant select, insert on public.orders to authenticated;
grant all on public.orders to service_role;
alter table public.orders enable row level security;
create policy "buyers read own orders" on public.orders for select to authenticated using (auth.uid() = buyer_id);
create policy "buyers create own orders" on public.orders for insert to authenticated with check (auth.uid() = buyer_id);

create table public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  product_id uuid not null references public.products(id) on delete restrict,
  creator_id uuid not null references public.creator_profiles(id) on delete restrict,
  unit_price_cents int not null default 0,
  quantity int not null default 1
);
grant select, insert on public.order_items to authenticated;
grant all on public.order_items to service_role;
alter table public.order_items enable row level security;
create policy "buyers read own order items" on public.order_items for select to authenticated
  using (exists (select 1 from public.orders o where o.id = order_items.order_id and o.buyer_id = auth.uid()));
create policy "sellers read their order items" on public.order_items for select to authenticated
  using (exists (select 1 from public.creator_profiles c where c.id = order_items.creator_id and c.user_id = auth.uid()));
create policy "buyers insert own order items" on public.order_items for insert to authenticated
  with check (exists (select 1 from public.orders o where o.id = order_id and o.buyer_id = auth.uid()));

-- ENTITLEMENTS (library access)
create table public.entitlements (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  product_id uuid not null references public.products(id) on delete cascade,
  order_id uuid references public.orders(id) on delete set null,
  download_count int not null default 0,
  last_accessed_at timestamptz,
  created_at timestamptz not null default now(),
  unique (user_id, product_id)
);
grant select on public.entitlements to authenticated;
grant all on public.entitlements to service_role;
alter table public.entitlements enable row level security;
create policy "users read own entitlements" on public.entitlements for select to authenticated using (auth.uid() = user_id);

-- REVIEWS
create table public.reviews (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  rating int not null check (rating between 1 and 5),
  title text,
  comment text,
  seller_reply text,
  created_at timestamptz not null default now(),
  unique (product_id, user_id)
);
grant select on public.reviews to anon, authenticated;
grant insert, update, delete on public.reviews to authenticated;
grant all on public.reviews to service_role;
alter table public.reviews enable row level security;
create policy "reviews public read" on public.reviews for select using (true);
create policy "verified buyers review" on public.reviews for insert to authenticated
  with check (auth.uid() = user_id and exists (select 1 from public.entitlements e where e.user_id = auth.uid() and e.product_id = product_id));
create policy "users update own review" on public.reviews for update to authenticated using (auth.uid() = user_id);
create policy "users delete own review" on public.reviews for delete to authenticated using (auth.uid() = user_id);

-- WISHLIST
create table public.wishlists (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  product_id uuid not null references public.products(id) on delete cascade,
  created_at timestamptz not null default now(),
  unique (user_id, product_id)
);
grant select, insert, delete on public.wishlists to authenticated;
grant all on public.wishlists to service_role;
alter table public.wishlists enable row level security;
create policy "users manage own wishlist" on public.wishlists for all to authenticated
  using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- FOLLOWS
create table public.follows (
  id uuid primary key default gen_random_uuid(),
  follower_id uuid not null references auth.users(id) on delete cascade,
  creator_id uuid not null references public.creator_profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  unique (follower_id, creator_id)
);
grant select on public.follows to anon, authenticated;
grant insert, delete on public.follows to authenticated;
grant all on public.follows to service_role;
alter table public.follows enable row level security;
create policy "follows public read" on public.follows for select using (true);
create policy "users manage own follows" on public.follows for all to authenticated
  using (auth.uid() = follower_id) with check (auth.uid() = follower_id);

-- COUPONS
create table public.coupons (
  id uuid primary key default gen_random_uuid(),
  creator_id uuid not null references public.creator_profiles(id) on delete cascade,
  code text not null,
  percent_off int,
  amount_off_cents int,
  max_uses int,
  used_count int not null default 0,
  expires_at timestamptz,
  product_id uuid references public.products(id) on delete cascade,
  created_at timestamptz not null default now(),
  unique (creator_id, code)
);
grant select on public.coupons to anon, authenticated;
grant insert, update, delete on public.coupons to authenticated;
grant all on public.coupons to service_role;
alter table public.coupons enable row level security;
create policy "coupons readable" on public.coupons for select using (true);
create policy "sellers manage own coupons" on public.coupons for all to authenticated
  using (exists (select 1 from public.creator_profiles c where c.id = coupons.creator_id and c.user_id = auth.uid()))
  with check (exists (select 1 from public.creator_profiles c where c.id = creator_id and c.user_id = auth.uid()));

-- PLATFORM SETTINGS (configurable fees)
create table public.platform_settings (
  key text primary key,
  value jsonb not null,
  updated_at timestamptz not null default now()
);
grant select on public.platform_settings to anon, authenticated;
grant all on public.platform_settings to service_role;
alter table public.platform_settings enable row level security;
create policy "settings public read" on public.platform_settings for select using (true);
create policy "admins write settings" on public.platform_settings for all to authenticated
  using (public.has_role(auth.uid(),'admin')) with check (public.has_role(auth.uid(),'admin'));

insert into public.platform_settings (key, value) values
  ('marketplace_fee_percent','5'),
  ('direct_sale_fee_percent','3'),
  ('payout_fee_percent','1');

-- CATEGORIES SEED
insert into public.categories (slug, name, icon, sort_order) values
  ('ai','AI','sparkles',1),
  ('business','Business','briefcase',2),
  ('marketing','Marketing','megaphone',3),
  ('design','Design','palette',4),
  ('development','Development','code',5),
  ('productivity','Productivity','zap',6),
  ('education','Education','graduation-cap',7),
  ('finance','Finance','line-chart',8),
  ('photography','Photography','camera',9),
  ('video','Video','video',10),
  ('audio','Audio','music',11),
  ('templates','Templates','layout-template',12),
  ('ebooks','Ebooks','book-open',13),
  ('courses','Courses','presentation',14),
  ('software','Software','app-window',15),
  ('presets','Presets','sliders',16),
  ('fonts','Fonts','type',17),
  ('graphics','Graphics','image',18),
  ('prompts','Prompts','terminal',19),
  ('other','Other','box',20);

-- DEMO CREATORS
insert into public.creator_profiles (id, handle, store_name, tagline, about, is_verified, country) values
  ('11111111-1111-1111-1111-111111111111','novalabs','Nova Labs','AI toolkits for modern operators','We build prompt systems and automation kits used by thousands of teams.',true,'IN'),
  ('22222222-2222-2222-2222-222222222222','studiokaya','Studio Kaya','Design systems and brand kits','A two-person studio shipping premium templates every month.',true,'IN'),
  ('33333333-3333-3333-3333-333333333333','arjunmehta','Arjun Mehta','Systems for calmer work','Notion systems, trackers and playbooks for founders.',false,'IN'),
  ('44444444-4444-4444-4444-444444444444','pixelforge','Pixel Forge','Video assets and creator courses','Helping creators grow with practical, no-fluff training.',true,'US');

-- DEMO PRODUCTS
insert into public.products (creator_id, category_id, slug, name, tagline, description, type, status, price_cents, compare_at_cents, currency, tags, file_formats, whats_included, rating, review_count, sales_count, is_featured, published_at) values
  ('11111111-1111-1111-1111-111111111111',(select id from public.categories where slug='ai'),'ai-prompt-mega-pack','AI Prompt Mega Pack','1,200 tested prompts for marketing, code and research','A curated prompt library organised by role and outcome. Every prompt is tested across leading models and comes with variables you can swap in seconds.','prompt_pack','public',49900,89900,'INR','{ai,prompts,marketing}','{PDF,CSV,Notion}','{"1,200 categorised prompts","Notion prompt manager","Variable cheat sheet","Lifetime updates"}',4.90,1204,3120,true,now()),
  ('22222222-2222-2222-2222-222222222222',(select id from public.categories where slug='templates'),'ultimate-canva-business-kit','Ultimate Canva Business Kit','400 editable brand and social templates','Pitch decks, social posts, lead magnets and brand boards — all editable in Canva with clean type and considered spacing.','template','public',79900,149900,'INR','{canva,branding,social}','{Canva,PDF}','{"400 templates","Brand board builder","Font pairing guide","Commercial license"}',4.80,860,1980,true,now()),
  ('33333333-3333-3333-3333-333333333333',(select id from public.categories where slug='productivity'),'notion-productivity-system','Notion Productivity System','A second brain that actually sticks','Dashboards, trackers, a lightweight CRM and a 40-page playbook for running your week without the guilt spiral.','template','public',0,null,'INR','{notion,productivity,systems}','{Notion,PDF}','{"Full Notion workspace","40-page playbook","Weekly review template"}',4.70,512,7420,false,now()),
  ('44444444-4444-4444-4444-444444444444',(select id from public.categories where slug='courses'),'youtube-creator-toolkit','YouTube Creator Toolkit','From first upload to first 10k subscribers','Six modules covering hooks, retention editing, thumbnails and the analytics that actually matter.','course','public',199900,299900,'INR','{youtube,course,video}','{MP4,PDF}','{"6 modules, 38 lessons","Thumbnail pack","Retention audit worksheet"}',4.90,412,1240,true,now()),
  ('22222222-2222-2222-2222-222222222222',(select id from public.categories where slug='design'),'modern-resume-bundle','Modern Resume Bundle','12 recruiter-tested resume layouts','Typographically careful resume and cover-letter layouts in Figma, Word and Pages formats.','template','public',29900,59900,'INR','{resume,career,design}','{Figma,DOCX,PDF}','{"12 resume layouts","Matching cover letters","ATS-safe variants"}',4.60,238,3410,false,now()),
  ('11111111-1111-1111-1111-111111111111',(select id from public.categories where slug='business'),'ai-automation-templates','AI Automation Templates','40 ready-to-run automation blueprints','Blueprints for support triage, lead routing, content repurposing and reporting — with prompts and step-by-step wiring.','download','public',129900,null,'INR','{automation,ai,ops}','{PDF,JSON}','{"40 blueprints","Prompt library","Setup checklists"}',4.80,176,640,false,now()),
  ('33333333-3333-3333-3333-333333333333',(select id from public.categories where slug='finance'),'excel-business-dashboard','Excel Business Dashboard','Cashflow, P&L and runway in one file','A single spreadsheet that turns raw transactions into a board-ready dashboard, with Indian GST-friendly categories.','download','public',89900,129900,'INR','{excel,finance,dashboard}','{XLSX,PDF}','{"Dashboard workbook","Sample data set","Setup video"}',4.90,204,880,true,now()),
  ('44444444-4444-4444-4444-444444444444',(select id from public.categories where slug='marketing'),'digital-marketing-playbook','Digital Marketing Playbook','The 120-page growth playbook for small teams','Channel-by-channel playbooks with budgets, benchmarks and the exact reporting sheets we use with clients.','ebook','public',59900,99900,'INR','{marketing,growth,ebook}','{PDF,EPUB}','{"120-page ebook","Reporting sheets","Channel benchmarks"}',4.50,148,1120,false,now()),
  ('22222222-2222-2222-2222-222222222222',(select id from public.categories where slug='graphics'),'social-media-template-pack','Social Media Template Pack','180 posts, stories and carousels','A full quarter of content, structured by campaign type, with editable grids and export presets.','graphics','public',0,null,'INR','{social,graphics,free}','{PSD,Figma,PNG}','{"180 templates","Carousel grids","Export presets"}',4.40,96,5210,false,now()),
  ('44444444-4444-4444-4444-444444444444',(select id from public.categories where slug='education'),'creator-business-course','Creator Business Course','Turn an audience into predictable revenue','Pricing, offers, launches and the operational side of running a one-person creator business.','course','public',249900,399900,'INR','{course,business,creator}','{MP4,PDF}','{"8 modules","Pricing calculator","Launch templates"}',4.70,88,320,true,now());