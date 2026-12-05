
document.addEventListener("DOMContentLoaded", () => {
    const sb = window.supabaseClient;
    const $ = id => document.getElementById(id);

    const loginPanel = $("loginPanel");
    const dashboard = $("dashboard");

    const msg = (id, text) => {
        $(id).textContent = text || "";
    };

    if (!sb) {
        msg("loginMessage", "Supabase ayarlari eksik. Build ortam degiskenlerini kontrol et.");
        document.querySelector("#loginForm button[type='submit']").disabled = true;
        return;
    }

    // Gerçek admin yetkisini Supabase veritabanından kontrol et.
    async function adminRole() {
        const { data, error } = await sb.rpc("is_admin");

        if (error) {
            console.error("Admin kontrol hatası:", error);
            return false;
        }

        return data === true;
    }

    function showLogin() {
        dashboard.hidden = true;
        loginPanel.hidden = false;
    }

    function showDashboard() {
        loginPanel.hidden = true;
        dashboard.hidden = false;

        loadProducts();
        loadOrders();
    }

    // Mevcut oturumu kontrol et.
    async function check() {
        const {
            data: { session },
            error
        } = await sb.auth.getSession();

        if (error || !session) {
            showLogin();
            return;
        }

        const allowed = await adminRole();

        if (allowed) {
            showDashboard();
        } else {
            await sb.auth.signOut();
            showLogin();
        }
    }

    // Admin girişi.
    $("loginForm").addEventListener("submit", async e => {
        e.preventDefault();

        msg("loginMessage", "Giriş kontrol ediliyor...");

        const { data, error } = await sb.auth.signInWithPassword({
            email: $("email").value.trim(),
            password: $("password").value
        });

        if (error) {
            msg("loginMessage", error.message);
            return;
        }

        const allowed = await adminRole();

        if (!allowed) {
            await sb.auth.signOut();

            msg(
                "loginMessage",
                "Bu hesap admin yetkisine sahip değil."
            );

            return;
        }

        msg("loginMessage", "");
        showDashboard();
    });

    // Çıkış.
    $("logoutBtn").addEventListener("click", async () => {
        await sb.auth.signOut();
        showLogin();
    });

    // Ürün formunu sıfırla.
    $("resetBtn").addEventListener("click", resetForm);

    function resetForm() {
        $("productForm").reset();
        $("productId").value = "";
        $("formTitle").textContent = "Yeni ürün ekle";
        msg("productMessage", "");
    }

    // Ürün ekleme ve güncelleme.
    $("productForm").addEventListener("submit", async e => {
        e.preventDefault();

        msg("productMessage", "Kaydediliyor...");

        try {
            const id = $("productId").value;
            const file = $("image").files[0];

            let image_url = null;

            if (file) {
                if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
                    throw Error("Yalnızca JPG, PNG veya WEBP görsel yükleyebilirsin.");
                }

                if (file.size > 5 * 1024 * 1024) {
                    throw Error("Görsel en fazla 5 MB olabilir.");
                }

                const ext = file.name.split(".").pop().toLowerCase();
                const path = `${crypto.randomUUID()}.${ext}`;

                const { error: upErr } = await sb.storage
                    .from("product-images")
                    .upload(path, file, {
                        upsert: false,
                        contentType: file.type
                    });

                if (upErr) throw upErr;

                const { data: urlData } = sb.storage
                    .from("product-images")
                    .getPublicUrl(path);

                image_url = urlData.publicUrl;
            }

            const row = {
                name: $("name").value.trim(),
                product_code: $("code").value.trim(),
                description: $("description").value.trim(),
                price: Number($("price").value),
                stock: Number($("stock").value || 0),
                category: $("category").value,
                is_active: true
            };

            if (image_url) {
                row.image_url = image_url;
            }

            const query = id
                ? sb.from("products").update(row).eq("id", id)
                : sb.from("products").insert(row);

            const { error } = await query;

            if (error) throw error;

            msg("productMessage", "Ürün başarıyla kaydedildi.");

            resetForm();
            loadProducts();

        } catch (err) {
            msg("productMessage", err.message);
        }
    });

    // Ürünleri listele.
    async function loadProducts() {
        const box = $("adminProducts");

        box.textContent = "Yükleniyor...";

        const { data, error } = await sb
            .from("products")
            .select("*")
            .order("created_at", { ascending: false });

        if (error) {
            box.textContent = error.message;
            return;
        }

        box.innerHTML = data.length
            ? data.map(p => `
                <div class="admin-product">
                    <img src="${esc(p.image_url || "")}" alt="">
                    <div class="admin-product-info">
                        <b>${esc(p.name)}</b>
                        <small>
                            ${esc(p.product_code)} ·
                            ${Number(p.price).toLocaleString("tr-TR")} ₺
                        </small>
                    </div>
                    <div class="admin-product-actions">
                        <button data-edit="${p.id}">Düzenle</button>
                        <button data-delete="${p.id}">Sil</button>
                    </div>
                </div>
            `).join("")
            : "Henüz ürün eklenmemiş.";

        box.querySelectorAll("[data-edit]").forEach(button => {
            button.onclick = () => {
                edit(data.find(p => p.id === button.dataset.edit));
            };
        });

        box.querySelectorAll("[data-delete]").forEach(button => {
            button.onclick = () => remove(button.dataset.delete);
        });
    }

    // Ürün düzenle.
    function edit(p) {
        if (!p) return;

        $("productId").value = p.id;
        $("name").value = p.name;
        $("code").value = p.product_code;
        $("description").value = p.description || "";
        $("price").value = p.price;
        $("stock").value = p.stock || 0;
        $("category").value = p.category || "Figür";

        $("formTitle").textContent = "Ürünü düzenle";

        window.scrollTo({
            top: 0,
            behavior: "smooth"
        });
    }

    // Ürün sil.
    async function remove(id) {
        if (!confirm("Bu ürünü silmek istediğine emin misin?")) {
            return;
        }

        const { error } = await sb
            .from("products")
            .delete()
            .eq("id", id);

        if (error) {
            alert(error.message);
        } else {
            loadProducts();
        }
    }

    // Siparişleri listele.
    async function loadOrders() {
        const box = $("ordersList");
        box.textContent = "Yükleniyor...";

        const { data, error } = await sb
            .from("orders")
            .select("id, order_code, customer_name, customer_phone, customer_address, notes, total_amount, status, created_at")
            .order("created_at", { ascending: false })
            .limit(100);

        if (error) {
            box.textContent = error.message;
            return;
        }

        box.innerHTML = data.length
            ? data.map(o => `
                <div class="order-row">
                    <div>
                        <b>${esc(o.order_code)}</b>
                        <small>${new Date(o.created_at).toLocaleString("tr-TR")}</small>
                    </div>
                    <div>
                        ${esc(o.customer_name)}
                        <small>${esc(o.customer_phone)}</small>
                    </div>
                    <div>
                        ${Number(o.total_amount).toLocaleString("tr-TR")} ₺
                    </div>
                    <div class="order-controls">
                        <select class="status-select" data-status="${o.id}" aria-label="Sipariş durumu">
                            ${["new", "confirmed", "production", "shipped", "completed", "cancelled"]
                                .map(s => `
                                    <option value="${s}" ${o.status === s ? "selected" : ""}>
                                        ${statusName(s)}
                                    </option>
                                `).join("")}
                        </select>
                        <button class="order-detail-button" type="button" data-details="${o.id}">Detay</button>
                    </div>
                </div>
                <div class="order-detail-content" id="details-${o.id}" hidden></div>
            `).join("")
            : "Henüz sipariş yok.";

        box.querySelectorAll("[data-status]").forEach(select => {
            select.onchange = async () => {
                const previous = select.dataset.previous || select.value;
                select.disabled = true;
                const { error: updateError } = await sb
                    .from("orders")
                    .update({ status: select.value })
                    .eq("id", select.dataset.status);

                select.disabled = false;
                if (updateError) {
                    alert("Sipariş durumu güncellenemedi: " + updateError.message);
                    loadOrders();
                } else {
                    select.dataset.previous = select.value;
                    alert("Sipariş durumu güncellendi.");
                }
            };
        });

        box.querySelectorAll("[data-details]").forEach(button => {
            button.onclick = async () => {
                const order = data.find(item => item.id === button.dataset.details);
                const target = $("details-" + button.dataset.details);
                if (!order || !target) return;

                if (!target.hidden) {
                    target.hidden = true;
                    button.textContent = "Detay";
                    return;
                }

                target.hidden = false;
                target.textContent = "Sipariş kalemleri yükleniyor...";
                button.textContent = "Gizle";

                const { data: items, error: itemError } = await sb
                    .from("order_items")
                    .select("product_name, product_code, quantity, unit_price")
                    .eq("order_id", order.id);

                if (itemError) {
                    target.textContent = "Ürün detayları alınamadı: " + itemError.message;
                    return;
                }

                target.innerHTML = `
                    <div class="order-detail-grid">
                        <div><small>TESLİMAT ADRESİ</small><p>${esc(order.customer_address || "Belirtilmedi")}</p></div>
                        <div><small>SİPARİŞ NOTU</small><p>${esc(order.notes || "Yok")}</p></div>
                    </div>
                    <div class="order-detail-items">
                        ${(items || []).map(item => `
                            <div><span>${esc(item.product_name)} × ${Number(item.quantity)}</span>
                            <strong>${(Number(item.unit_price) * Number(item.quantity)).toLocaleString("tr-TR")} ₺</strong></div>
                        `).join("") || "Sipariş kalemi bulunamadı."}
                    </div>`;
            };
        });
    }

    function statusName(status) {
        return {
            new: "Yeni",
            confirmed: "Onaylandı",
            production: "Üretimde",
            shipped: "Kargolandı",
            completed: "Tamamlandı",
            cancelled: "İptal"
        }[status] || status;
    }

    // HTML çıktısında özel karakterleri güvenli hale getir.
    function esc(value = "") {
        return String(value).replace(/[&<>"']/g, char => ({
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;"
        }[char]));
    }

    // Oturum kapatıldığında paneli gizle.
    sb.auth.onAuthStateChange(event => {
        if (event === "SIGNED_OUT") {
            showLogin();
        }
    });

    // Sayfa açıldığında oturumu kontrol et.
    check();
});
