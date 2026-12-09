-- Phase 9: Shopping

alter table public.profiles
  add column if not exists shopping_recs_email_opt_in boolean not null default false;

create table public.products (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  brand text,
  category text,
  image_url text,
  description text not null default '',
  provider text not null,
  external_key text not null,
  raw_metadata jsonb not null default '{}'::jsonb,
  is_active boolean not null default true,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  constraint products_provider_check
    check (provider in ('amazon', 'flipkart', 'myntra')),
  constraint products_provider_external_key_unique
    unique (provider, external_key),
  constraint products_title_check
    check (char_length(trim(title)) > 0)
);

create index products_active_idx
  on public.products (is_active, updated_at desc);

create trigger products_set_updated_at
before update on public.products
for each row
execute function public.set_updated_at();

create table public.product_offers (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products (id) on delete cascade,
  retailer text not null,
  price numeric(12, 2),
  currency text not null default 'INR',
  availability text,
  product_url text not null,
  is_affiliate boolean not null default false,
  fetched_at timestamptz not null default timezone('utc', now()),
  created_at timestamptz not null default timezone('utc', now()),
  constraint product_offers_retailer_check
    check (retailer in ('amazon', 'flipkart', 'myntra')),
  constraint product_offers_url_check
    check (char_length(trim(product_url)) > 0),
  constraint product_offers_currency_check
    check (char_length(currency) = 3),
  constraint product_offers_product_retailer_unique
    unique (product_id, retailer)
);

create index product_offers_product_id_idx
  on public.product_offers (product_id);

create table public.product_reviews_summary (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products (id) on delete cascade,
  rating numeric(3, 2),
  review_count integer not null default 0,
  summary_text text,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  constraint product_reviews_summary_product_unique unique (product_id),
  constraint product_reviews_summary_rating_check
    check (rating is null or (rating >= 0 and rating <= 5)),
  constraint product_reviews_summary_count_check
    check (review_count >= 0)
);

create trigger product_reviews_summary_set_updated_at
before update on public.product_reviews_summary
for each row
execute function public.set_updated_at();

create table public.wishlists (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  name text not null default 'Saved',
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  constraint wishlists_user_name_unique unique (user_id, name)
);

create index wishlists_user_id_idx on public.wishlists (user_id);

create trigger wishlists_set_updated_at
before update on public.wishlists
for each row
execute function public.set_updated_at();

create table public.wishlist_items (
  id uuid primary key default gen_random_uuid(),
  wishlist_id uuid not null references public.wishlists (id) on delete cascade,
  product_id uuid not null references public.products (id) on delete cascade,
  notes text,
  created_at timestamptz not null default timezone('utc', now()),
  constraint wishlist_items_unique unique (wishlist_id, product_id)
);

create index wishlist_items_wishlist_id_idx
  on public.wishlist_items (wishlist_id, created_at desc);

create table public.product_recommendations (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  product_id uuid not null references public.products (id) on delete cascade,
  reason text not null default '',
  context_type text not null default 'style',
  context_id uuid,
  created_at timestamptz not null default timezone('utc', now()),
  constraint product_recommendations_context_check
    check (context_type in ('style', 'outfit', 'wardrobe_gap', 'grooming', 'manual')),
  constraint product_recommendations_user_product_unique
    unique (user_id, product_id, context_type)
);

create index product_recommendations_user_created_idx
  on public.product_recommendations (user_id, created_at desc);

alter table public.products enable row level security;
alter table public.product_offers enable row level security;
alter table public.product_reviews_summary enable row level security;
alter table public.wishlists enable row level security;
alter table public.wishlist_items enable row level security;
alter table public.product_recommendations enable row level security;

create policy products_select_authenticated
  on public.products for select
  to authenticated
  using (is_active = true);

create policy product_offers_select_authenticated
  on public.product_offers for select
  to authenticated
  using (
    exists (
      select 1 from public.products p
      where p.id = product_id and p.is_active = true
    )
  );

create policy product_reviews_summary_select_authenticated
  on public.product_reviews_summary for select
  to authenticated
  using (
    exists (
      select 1 from public.products p
      where p.id = product_id and p.is_active = true
    )
  );

create policy wishlists_select_own
  on public.wishlists for select
  to authenticated
  using (auth.uid() = user_id);

create policy wishlists_insert_own
  on public.wishlists for insert
  to authenticated
  with check (auth.uid() = user_id);

create policy wishlists_update_own
  on public.wishlists for update
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy wishlists_delete_own
  on public.wishlists for delete
  to authenticated
  using (auth.uid() = user_id);

create policy wishlist_items_select_own
  on public.wishlist_items for select
  to authenticated
  using (
    exists (
      select 1 from public.wishlists w
      where w.id = wishlist_id and w.user_id = auth.uid()
    )
  );

create policy wishlist_items_insert_own
  on public.wishlist_items for insert
  to authenticated
  with check (
    exists (
      select 1 from public.wishlists w
      where w.id = wishlist_id and w.user_id = auth.uid()
    )
  );

create policy wishlist_items_update_own
  on public.wishlist_items for update
  to authenticated
  using (
    exists (
      select 1 from public.wishlists w
      where w.id = wishlist_id and w.user_id = auth.uid()
    )
  )
  with check (
    exists (
      select 1 from public.wishlists w
      where w.id = wishlist_id and w.user_id = auth.uid()
    )
  );

create policy wishlist_items_delete_own
  on public.wishlist_items for delete
  to authenticated
  using (
    exists (
      select 1 from public.wishlists w
      where w.id = wishlist_id and w.user_id = auth.uid()
    )
  );

create policy product_recommendations_select_own
  on public.product_recommendations for select
  to authenticated
  using (auth.uid() = user_id);

create policy product_recommendations_delete_own
  on public.product_recommendations for delete
  to authenticated
  using (auth.uid() = user_id);
