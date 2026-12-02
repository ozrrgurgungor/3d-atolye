-- 3D ATÖLYE EK KURULUMU
-- Bu script mevcut tabloları silmez. Sipariş oluşturma için kontrollü RPC ekler.

-- Sipariş oluşturma: ziyaretçi sadece sipariş kaydı oluşturabilir;
-- siparişleri listeleme/görüntüleme yetkisi kazanmaz.
create or replace function public.create_customer_order(
  p_customer_name text,
  p_customer_phone text,
  p_customer_address text,
  p_notes text,
  p_items jsonb
) returns text
language plpgsql
security definer
set search_path = public
as $$
declare
  v_order_id uuid;
  v_order_code text := '3DA-' || upper(substr(replace(gen_random_uuid()::text,'-',''),1,10));
  v_total numeric(10,2) := 0;
  v_item jsonb;
  v_product public.products%rowtype;
  v_qty integer;
begin
  if length(trim(coalesce(p_customer_name,''))) < 2 then raise exception 'Ad soyad gerekli'; end if;
  if length(regexp_replace(coalesce(p_customer_phone,''),'\D','','g')) < 10 then raise exception 'Geçerli telefon gerekli'; end if;
  if jsonb_typeof(p_items) <> 'array' or jsonb_array_length(p_items)=0 or jsonb_array_length(p_items)>20 then raise exception 'Sipariş ürünleri geçersiz'; end if;

  for v_item in select * from jsonb_array_elements(p_items) loop
    select * into v_product from public.products
    where id = (v_item->>'product_id')::uuid and is_active = true;
    if not found then raise exception 'Ürün bulunamadı'; end if;
    v_qty := greatest(1,least(20,coalesce((v_item->>'quantity')::integer,1)));
    v_total := v_total + v_product.price * v_qty;
  end loop;

  insert into public.orders(order_code,customer_name,customer_phone,customer_address,notes,total_amount)
  values(v_order_code,trim(p_customer_name),trim(p_customer_phone),p_customer_address,p_notes,v_total)
  returning id into v_order_id;

  for v_item in select * from jsonb_array_elements(p_items) loop
    select * into v_product from public.products where id=(v_item->>'product_id')::uuid and is_active=true;
    v_qty := greatest(1,least(20,coalesce((v_item->>'quantity')::integer,1)));
    insert into public.order_items(order_id,product_id,product_name,product_code,quantity,unit_price)
    values(v_order_id,v_product.id,v_product.name,v_product.product_code,v_qty,v_product.price);
  end loop;
  return v_order_code;
end;
$$;

revoke all on function public.create_customer_order(text,text,text,text,jsonb) from public;
grant execute on function public.create_customer_order(text,text,text,text,jsonb) to anon, authenticated;

-- Admin hesabına yetki verme:
-- Önce Authentication > Users üzerinden hesabı oluştur.
-- Ardından aşağıdaki UPDATE sorgusunda e-posta adresini kendi admin e-postanla değiştir:
-- update auth.users
-- set raw_app_meta_data = coalesce(raw_app_meta_data,'{}'::jsonb) || '{"role":"admin"}'::jsonb
-- where email = 'ADMIN_EPOSTA_ADRESIN';
-- Sonra admin panelinden çıkış yapıp yeniden giriş yap.
