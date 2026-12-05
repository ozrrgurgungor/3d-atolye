# 3D Atolye

Vite ve Supabase kullanan 3D Atolye mağaza ve yönetim paneli.

## Gelistirme

```bash
npm install
npm run dev
```

Yerel ortam icin `.env.example` dosyasini `.env` olarak kopyalayip Supabase URL ve Publishable key degelerini doldurun.

## Canliya alma

GitHub Pages workflow'u `main` dalina push veya elle calistirma yapildiginda projeyi derler ve yayinlar.

GitHub repository ayarlarinda şu GitHub Actions secretslarini tanimlayin:

- `SUPABASE_URL`
- `SUPABASE_ANON_KEY`

`service_role` veya baska secret key'ler tarayici koduna eklenmemelidir.

## Supabase

Uygulama `products`, `orders`, `order_items` tablolarini ve `create_customer_order`, `track_customer_order`, `is_admin` RPC fonksiyonlarini kullanir.

Veritabani kurulum kontrolleri icin `3d-atolye/KURULUM.sql` dosyasini kullanin.
