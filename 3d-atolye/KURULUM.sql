-- 3D ATÖLYE | VERİTABANI DOĞRULAMA
-- Bu dosya mevcut fonksiyonları değiştirmez veya tabloları silmez.
-- Önceden kurduğun sipariş fonksiyonlarını kontrol etmek içindir.

SELECT
    p.proname AS function_name,
    pg_get_function_identity_arguments(p.oid) AS arguments,
    p.prosecdef AS security_definer
FROM pg_proc p
JOIN pg_namespace n ON n.oid = p.pronamespace
WHERE n.nspname = 'public'
  AND p.proname IN (
      'create_customer_order',
      'track_customer_order',
      'restore_cancelled_order_stock',
      'is_admin'
  )
ORDER BY p.proname;

SELECT
    'products' AS table_name, COUNT(*) AS row_count
FROM public.products
UNION ALL
SELECT 'orders', COUNT(*) FROM public.orders
UNION ALL
SELECT 'order_items', COUNT(*) FROM public.order_items;

-- Beklenen sipariş fonksiyon imzası:
-- create_customer_order(
--   p_customer_name text,
--   p_customer_phone text,
--   p_customer_address text,
--   p_items jsonb,
--   p_notes text
-- )
