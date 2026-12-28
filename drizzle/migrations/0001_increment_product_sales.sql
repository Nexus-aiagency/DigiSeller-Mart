create or replace function public.increment_product_sales(_product_id uuid)
returns void
language sql
security definer
set search_path = public
as $$
  update public.products
  set sales_count = sales_count + 1,
      updated_at = now()
  where id = _product_id;
$$;

revoke all on function public.increment_product_sales(uuid) from public;
grant execute on function public.increment_product_sales(uuid) to service_role;

create or replace function public.increment_product_views(_product_id uuid)
returns void
language sql
security definer
set search_path = public
as $$
  update public.products
  set view_count = view_count + 1
  where id = _product_id;
$$;

grant execute on function public.increment_product_views(uuid) to anon, authenticated, service_role;