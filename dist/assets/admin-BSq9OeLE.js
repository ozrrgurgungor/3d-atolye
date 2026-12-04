import"./config-DeETx2ng.js";document.addEventListener("DOMContentLoaded",()=>{const n=window.supabaseClient,a=t=>document.getElementById(t),f=a("loginPanel"),v=a("dashboard"),c=(t,r)=>{a(t).textContent=r||""};async function y(){const{data:t,error:r}=await n.rpc("is_admin");return r?(console.error("Admin kontrol hatası:",r),!1):t===!0}function u(){v.hidden=!0,f.hidden=!1}function h(){f.hidden=!0,v.hidden=!1,g(),b()}async function $(){const{data:{session:t},error:r}=await n.auth.getSession();if(r||!t){u();return}await y()?h():(await n.auth.signOut(),u())}a("loginForm").addEventListener("submit",async t=>{t.preventDefault(),c("loginMessage","Giriş kontrol ediliyor...");const{data:r,error:o}=await n.auth.signInWithPassword({email:a("email").value.trim(),password:a("password").value});if(o){c("loginMessage",o.message);return}if(!await y()){await n.auth.signOut(),c("loginMessage","Bu hesap admin yetkisine sahip değil.");return}c("loginMessage",""),h()}),a("logoutBtn").addEventListener("click",async()=>{await n.auth.signOut(),u()}),a("resetBtn").addEventListener("click",w);function w(){a("productForm").reset(),a("productId").value="",a("formTitle").textContent="Yeni ürün ekle",c("productMessage","")}a("productForm").addEventListener("submit",async t=>{t.preventDefault(),c("productMessage","Kaydediliyor...");try{const r=a("productId").value,o=a("image").files[0];let e=null;if(o){if(!["image/jpeg","image/png","image/webp"].includes(o.type))throw Error("Yalnızca JPG, PNG veya WEBP görsel yükleyebilirsin.");if(o.size>5*1024*1024)throw Error("Görsel en fazla 5 MB olabilir.");const p=o.name.split(".").pop().toLowerCase(),l=`${crypto.randomUUID()}.${p}`,{error:_}=await n.storage.from("product-images").upload(l,o,{upsert:!1,contentType:o.type});if(_)throw _;const{data:L}=n.storage.from("product-images").getPublicUrl(l);e=L.publicUrl}const i={name:a("name").value.trim(),product_code:a("code").value.trim(),description:a("description").value.trim(),price:Number(a("price").value),stock:Number(a("stock").value||0),category:a("category").value,is_active:!0};e&&(i.image_url=e);const s=r?n.from("products").update(i).eq("id",r):n.from("products").insert(i),{error:m}=await s;if(m)throw m;c("productMessage","Ürün başarıyla kaydedildi."),w(),g()}catch(r){c("productMessage",r.message)}});async function g(){const t=a("adminProducts");t.textContent="Yükleniyor...";const{data:r,error:o}=await n.from("products").select("*").order("created_at",{ascending:!1});if(o){t.textContent=o.message;return}t.innerHTML=r.length?r.map(e=>`
                <div class="admin-product">
                    <img src="${d(e.image_url||"")}" alt="">
                    <div class="admin-product-info">
                        <b>${d(e.name)}</b>
                        <small>
                            ${d(e.product_code)} ·
                            ${Number(e.price).toLocaleString("tr-TR")} ₺
                        </small>
                    </div>
                    <div class="admin-product-actions">
                        <button data-edit="${e.id}">Düzenle</button>
                        <button data-delete="${e.id}">Sil</button>
                    </div>
                </div>
            `).join(""):"Henüz ürün eklenmemiş.",t.querySelectorAll("[data-edit]").forEach(e=>{e.onclick=()=>{k(r.find(i=>i.id===e.dataset.edit))}}),t.querySelectorAll("[data-delete]").forEach(e=>{e.onclick=()=>S(e.dataset.delete)})}function k(t){t&&(a("productId").value=t.id,a("name").value=t.name,a("code").value=t.product_code,a("description").value=t.description||"",a("price").value=t.price,a("stock").value=t.stock||0,a("category").value=t.category||"Figür",a("formTitle").textContent="Ürünü düzenle",window.scrollTo({top:0,behavior:"smooth"}))}async function S(t){if(!confirm("Bu ürünü silmek istediğine emin misin?"))return;const{error:r}=await n.from("products").delete().eq("id",t);r?alert(r.message):g()}async function b(){const t=a("ordersList");t.textContent="Yükleniyor...";const{data:r,error:o}=await n.from("orders").select("id, order_code, customer_name, customer_phone, customer_address, notes, total_amount, status, created_at").order("created_at",{ascending:!1}).limit(100);if(o){t.textContent=o.message;return}t.innerHTML=r.length?r.map(e=>`
                <div class="order-row">
                    <div>
                        <b>${d(e.order_code)}</b>
                        <small>${new Date(e.created_at).toLocaleString("tr-TR")}</small>
                    </div>
                    <div>
                        ${d(e.customer_name)}
                        <small>${d(e.customer_phone)}</small>
                    </div>
                    <div>
                        ${Number(e.total_amount).toLocaleString("tr-TR")} ₺
                    </div>
                    <div class="order-controls">
                        <select class="status-select" data-status="${e.id}" aria-label="Sipariş durumu">
                            ${["new","confirmed","production","shipped","completed","cancelled"].map(i=>`
                                    <option value="${i}" ${e.status===i?"selected":""}>
                                        ${E(i)}
                                    </option>
                                `).join("")}
                        </select>
                        <button class="order-detail-button" type="button" data-details="${e.id}">Detay</button>
                    </div>
                </div>
                <div class="order-detail-content" id="details-${e.id}" hidden></div>
            `).join(""):"Henüz sipariş yok.",t.querySelectorAll("[data-status]").forEach(e=>{e.onchange=async()=>{e.dataset.previous||e.value,e.disabled=!0;const{error:i}=await n.from("orders").update({status:e.value}).eq("id",e.dataset.status);e.disabled=!1,i?(alert("Sipariş durumu güncellenemedi: "+i.message),b()):(e.dataset.previous=e.value,alert("Sipariş durumu güncellendi."))}}),t.querySelectorAll("[data-details]").forEach(e=>{e.onclick=async()=>{const i=r.find(l=>l.id===e.dataset.details),s=a("details-"+e.dataset.details);if(!i||!s)return;if(!s.hidden){s.hidden=!0,e.textContent="Detay";return}s.hidden=!1,s.textContent="Sipariş kalemleri yükleniyor...",e.textContent="Gizle";const{data:m,error:p}=await n.from("order_items").select("product_name, product_code, quantity, unit_price").eq("order_id",i.id);if(p){s.textContent="Ürün detayları alınamadı: "+p.message;return}s.innerHTML=`
                    <div class="order-detail-grid">
                        <div><small>TESLİMAT ADRESİ</small><p>${d(i.customer_address||"Belirtilmedi")}</p></div>
                        <div><small>SİPARİŞ NOTU</small><p>${d(i.notes||"Yok")}</p></div>
                    </div>
                    <div class="order-detail-items">
                        ${(m||[]).map(l=>`
                            <div><span>${d(l.product_name)} × ${Number(l.quantity)}</span>
                            <strong>${(Number(l.unit_price)*Number(l.quantity)).toLocaleString("tr-TR")} ₺</strong></div>
                        `).join("")||"Sipariş kalemi bulunamadı."}
                    </div>`}})}function E(t){return{new:"Yeni",confirmed:"Onaylandı",production:"Üretimde",shipped:"Kargolandı",completed:"Tamamlandı",cancelled:"İptal"}[t]||t}function d(t=""){return String(t).replace(/[&<>"']/g,r=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[r])}n.auth.onAuthStateChange(t=>{t==="SIGNED_OUT"&&u()}),$()});
