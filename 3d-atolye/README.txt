3D ATÖLYE – GÜNCELLENMİŞ WEB PROJESİ

Bu paket, gönderdiğin mevcut Vite + Supabase projesinin üzerine hazırlanmıştır.
Mevcut tasarım, ürün kataloğu, Supabase ayarları ve yönetici paneli korunmuştur.

YENİ EKLENENLER
- Sepete ürün ekleme / çıkarma / adet değiştirme
- Tarayıcıda sepeti saklama
- Supabase create_customer_order RPC ile güvenli sipariş oluşturma
- Sipariş oluşturulduğunda sipariş kodu gösterme ve kopyalama
- Üye kayıt, giriş ve çıkış
- Şifremi unuttum e-posta akışı
- Üyelikli müşterinin kendi siparişlerini görmesi
- Misafir siparişini kod + telefonla takip etme
- Yönetici panelinde sipariş kalemleri, adres ve not detayları
- Sipariş durumu güncelleme

KURULUM
1. ZIP dosyasını bir klasöre çıkar.
2. Terminali proje kök klasöründe aç.
3. npm install
4. npm run dev
5. Vite'ın verdiği yerel adresi aç.

SUPABASE AYARLARI
- 3d-atolye/js/config.js dosyasında mevcut Project URL ve Publishable key bulunur.
- Publishable key tarayıcıda kullanılmak üzere tasarlanmıştır.
- service_role / secret key kesinlikle tarayıcıya eklenmemelidir.
- Supabase Authentication > URL Configuration bölümünde yerel geliştirme adresini ve canlı site adresini Redirect URLs listesine ekle.
- E-posta doğrulaması açıksa yeni kullanıcı, e-postasındaki bağlantıyı açmadan oturum açamayabilir.
- Admin paneli mevcut is_admin() RPC kontrolünü kullanır.
- Ürün görseli yükleme için Storage içinde product-images bucket'ı ve uygun Storage politikaları gerekir.

VERİTABANI
Bu proje, konuşmada daha önce oluşturulmuş şu fonksiyonları kullanır:
- create_customer_order(text, text, text, jsonb, text)
- track_customer_order(text, text)
- is_admin()

ÖNEMLİ: Daha önce kurduğumuz create_customer_order fonksiyonunun parametre sırası
p_customer_name, p_customer_phone, p_customer_address, p_items, p_notes şeklindedir.
Bu paketteki web kodu bu imzaya göre çağrı yapar.

KURULUM.sql dosyası yalnızca kontrol sorguları içerir. Daha önce oluşturduğun
fonksiyonları değiştirmek için eski KURULUM.sql sürümünü yeniden çalıştırma.

SİPARİŞ AKIŞI
- Ürün ve güncel fiyat katalogdan görüntülenir.
- Sipariş gönderilirken yalnızca ürün ID ve adet RPC'ye yollanır.
- Ürün fiyatı, aktiflik ve stok veritabanında tekrar kontrol edilir.
- Sipariş + sipariş kalemleri aynı işlem içinde kaydedilir.
- Sipariş oluşunca stok düşer.
- Yönetici siparişi cancelled yaptığında mevcut trigger stok iadesi uygular.
- Çevrimiçi kart ödemesi bu sürümde yoktur. Ödeme ve teslimat ayrıntıları müşteriyle ayrıca netleştirilir.

CANLIYA ALMADAN ÖNCE
- Test kullanıcısı ile kayıt/giriş/şifre sıfırlama testleri yap.
- Misafir ve üyelikli sipariş akışlarını ayrı ayrı test et.
- Stok yetersizliği ve hatalı ürün ID testlerini yap.
- Admin olmayan kullanıcıyla admin.html erişimini test et.
- CAPTCHA / rate limit, e-posta doğrulaması, gizlilik ve mesafeli satış metinlerini tamamla.
- Sipariş iptali ve stok iadesi senaryosunu test et.
- Çevrimiçi ödeme eklenmeden kart bilgisi toplama.

