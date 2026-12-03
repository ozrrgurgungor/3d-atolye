document.addEventListener("DOMContentLoaded",()=>{
 const sb=window.supabaseClient, $=id=>document.getElementById(id);
 const loginPanel=$("loginPanel"), dashboard=$("dashboard");
 const msg=(id,t)=>$(id).textContent=t||"";
 const adminRole=u=>u?.app_metadata?.role==="admin";
 async function check(){const {data:{session}}=await sb.auth.getSession(); if(session&&adminRole(session.user)){show();}else{dashboard.hidden=true;loginPanel.hidden=false;}}
 function show(){loginPanel.hidden=true;dashboard.hidden=false;loadProducts();loadOrders();}
 $("loginForm").addEventListener("submit",async e=>{e.preventDefault();msg("loginMessage","Giriş kontrol ediliyor…");const {data,error}=await sb.auth.signInWithPassword({email:$("email").value,password:$("password").value});if(error){msg("loginMessage",error.message);return;}if(!adminRole(data.user)){await sb.auth.signOut();msg("loginMessage","Bu hesap admin yetkisine sahip değil.");return;}msg("loginMessage","");show();});
 $("logoutBtn").addEventListener("click",async()=>{await sb.auth.signOut();location.reload();});
 $("resetBtn").addEventListener("click",resetForm);
 function resetForm(){$("productForm").reset();$("productId").value="";$("formTitle").textContent="Yeni ürün ekle";msg("productMessage","");}
 $("productForm").addEventListener("submit",async e=>{
  e.preventDefault();msg("productMessage","Kaydediliyor…");
  try{
   const id=$("productId").value, file=$("image").files[0];let image_url=null;
   if(file){if(!["image/jpeg","image/png","image/webp"].includes(file.type))throw Error("Yalnızca JPG, PNG veya WEBP görsel yükleyebilirsin.");if(file.size>5*1024*1024)throw Error("Görsel en fazla 5 MB olabilir.");
    const ext=file.name.split(".").pop().toLowerCase(),path=`${crypto.randomUUID()}.${ext}`;
    const {error:upErr}=await sb.storage.from("product-images").upload(path,file,{upsert:false,contentType:file.type});if(upErr)throw upErr;
    const {data:urlData}=sb.storage.from("product-images").getPublicUrl(path);image_url=urlData.publicUrl;
   }
   const row={name:$("name").value.trim(),product_code:$("code").value.trim(),description:$("description").value.trim(),price:Number($("price").value),stock:Number($("stock").value||0),category:$("category").value,is_active:true};
   if(image_url)row.image_url=image_url;
   const q=id?sb.from("products").update(row).eq("id",id):sb.from("products").insert(row);
   const {error}=await q;if(error)throw error;msg("productMessage","Ürün başarıyla kaydedildi.");resetForm();loadProducts();
  }catch(err){msg("productMessage",err.message);}
 });
 async function loadProducts(){const box=$("adminProducts");box.textContent="Yükleniyor…";const {data,error}=await sb.from("products").select("*").order("created_at",{ascending:false});if(error){box.textContent=error.message;return;}box.innerHTML=data.length?data.map(p=>`<div class="admin-product"><img src="${esc(p.image_url||"")}" alt=""><div class="admin-product-info"><b>${esc(p.name)}</b><small>${esc(p.product_code)} · ${Number(p.price).toLocaleString("tr-TR")} ₺</small></div><div class="admin-product-actions"><button data-edit="${p.id}">Düzenle</button><button data-delete="${p.id}">Sil</button></div></div>`).join(""):"Henüz ürün eklenmemiş.";
  box.querySelectorAll("[data-edit]").forEach(b=>b.onclick=()=>edit(data.find(p=>p.id===b.dataset.edit)));
  box.querySelectorAll("[data-delete]").forEach(b=>b.onclick=()=>remove(b.dataset.delete));
 }
 function edit(p){$("productId").value=p.id;$("name").value=p.name;$("code").value=p.product_code;$("description").value=p.description||"";$("price").value=p.price;$("stock").value=p.stock||0;$("category").value=p.category||"Figür";$("formTitle").textContent="Ürünü düzenle";window.scrollTo({top:0,behavior:"smooth"});}
 async function remove(id){if(!confirm("Bu ürünü silmek istediğine emin misin?"))return;const {error}=await sb.from("products").delete().eq("id",id);if(error)alert(error.message);else loadProducts();}
 async function loadOrders(){const box=$("ordersList");box.textContent="Yükleniyor…";const {data,error}=await sb.from("orders").select("*").order("created_at",{ascending:false}).limit(100);if(error){box.textContent=error.message;return;}box.innerHTML=data.length?data.map(o=>`<div class="order-row"><div><b>${esc(o.order_code)}</b><small>${new Date(o.created_at).toLocaleString("tr-TR")}</small></div><div>${esc(o.customer_name)}<small>${esc(o.customer_phone)}</small></div><div>${Number(o.total_amount).toLocaleString("tr-TR")} ₺</div><select class="status-select" data-status="${o.id}">${["new","confirmed","production","shipped","completed","cancelled"].map(s=>`<option value="${s}" ${o.status===s?"selected":""}>${statusName(s)}</option>`).join("")}</select></div>`).join(""):"Henüz sipariş yok.";
  box.querySelectorAll("[data-status]").forEach(s=>s.onchange=async()=>{const {error}=await sb.from("orders").update({status:s.value}).eq("id",s.dataset.status);if(error)alert(error.message);});
 }
 $("refreshOrders").onclick=loadOrders;
 function statusName(s){return ({new:"Yeni",confirmed:"Onaylandı",production:"Üretimde",shipped:"Kargolandı",completed:"Tamamlandı",cancelled:"İptal"})[s]||s;}
 function esc(s=""){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
 sb.auth.onAuthStateChange(()=>check());check();
});