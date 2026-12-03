3D ATÖLYE - KURULUM

1) Bu klasörü bilgisayarında 3d-atolye klasörünün içine çıkar.
2) js/config.js dosyasını aç:
   - SUPABASE_URL hazır girilmiştir.
   - SUPABASE_ANON_KEY alanına Supabase > Connect ekranındaki sb_publishable_... anahtarını yaz.
   - Gizli/secret anahtarı kesinlikle yazma.
3) Supabase SQL Editor'de KURULUM.sql dosyasının tamamını çalıştır.
4) Authentication > Users bölümünden admin kullanıcısını oluştur.
5) KURULUM.sql içindeki en alttaki yorum satırlarında bulunan UPDATE sorgusunu
   kendi admin e-posta adresinle düzenleyip SQL Editor'de çalıştır.
6) admin.html sayfasından admin hesabınla giriş yap.
7) Ürün eklemeden önce Storage > product-images bucket'ının oluştuğunu kontrol et.
8) Siteyi HTTPS üzerinden yayınla (GitHub Pages uygundur).

ÖNEMLİ:
- Publishable key tarayıcıda kullanılabilir; secret/service_role key asla kullanma.
- RLS politikaları açık kalmalıdır.
- Admin paneli yalnızca app_metadata.role=admin olan kullanıcıya izin verir.
- Sipariş oluşturma RPC'si hazırdır; bu pakette müşteri sipariş formu henüz eklenmemiştir.
- Bu sürüm ürün kataloğu ve admin ürün/sipariş yönetim ekranını içerir. Canlıya almadan
  önce gerçek test siparişi ve yetki testleri yapılmalıdır.
