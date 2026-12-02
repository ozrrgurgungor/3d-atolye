const money = n => new Intl.NumberFormat("tr-TR",{style:"currency",currency:"TRY",maximumFractionDigits:2}).format(Number(n||0));
const wa = (text) => `https://wa.me/${window.WHATSAPP_PHONE}?text=${encodeURIComponent(text)}`;
document.addEventListener("DOMContentLoaded", async () => {
  document.getElementById("year").textContent = new Date().getFullYear();
  document.getElementById("headerWhatsapp").href = wa("Merhaba, 3D Atölye hakkında bilgi almak istiyorum.");
  document.getElementById("contactWhatsapp").href = wa("Merhaba, özel tasarım hakkında bilgi almak istiyorum.");
  const grid = document.getElementById("productGrid");
  let products = [];
  try {
    if (window.SUPABASE_ANON_KEY.startsWith("BURAYA_")) throw new Error("Önce js/config.js dosyasına Publishable key ekle.");
    const {data,error} = await window.supabaseClient.from("products").select("*").eq("is_active",true).order("created_at",{ascending:false});
    if (error) throw error;
    products = data || [];
    render("all");
  } catch(e) {
    grid.innerHTML = `<div class="loading">Ürünler şu anda yüklenemedi. ${escapeHtml(e.message)}</div>`;
  }
  function render(category) {
    const list = category==="all" ? products : products.filter(p=>p.category===category);
    grid.innerHTML = list.length ? list.map(p=>`<article class="product-card">
      <div class="product-image">${p.image_url?`<img src="${escapeAttr(p.image_url)}" alt="${escapeAttr(p.name)}" loading="lazy">`:`<div class="placeholder-image">✳</div>`}</div>
      <div class="product-info"><div class="product-meta"><span>${escapeHtml(p.category||"3D TASARIM")}</span><span>${escapeHtml(p.product_code)}</span></div>
      <h3>${escapeHtml(p.name)}</h3><p>${escapeHtml(p.description||"Özgün 3D baskı tasarımı.")}</p>
      <div class="product-bottom"><span class="price">${money(p.price)}</span><a class="small-order" target="_blank" rel="noopener" href="${wa(`Merhaba, ${p.name} ürününü sipariş etmek istiyorum. Ürün kodu: ${p.product_code}`)}">Sipariş ver ↗</a></div></div></article>`).join("") : `<div class="loading">Bu kategoride henüz ürün bulunmuyor.</div>`;
  }
  document.getElementById("filters").addEventListener("click",e=>{
    const b=e.target.closest("[data-category]"); if(!b)return;
    document.querySelectorAll(".filter").forEach(x=>x.classList.toggle("active",x===b)); render(b.dataset.category);
  });
});
function escapeHtml(s=""){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
function escapeAttr(s=""){return escapeHtml(s);}
