const money = value => new Intl.NumberFormat("tr-TR", {
    style: "currency", currency: "TRY", maximumFractionDigits: 2
}).format(Number(value || 0));

const CART_KEY = "3d_atolye_cart_v2";
const STATUS_NAMES = {
    new: "Yeni",
    confirmed: "Onaylandı",
    production: "Üretimde",
    shipped: "Kargoya verildi",
    completed: "Tamamlandı",
    cancelled: "İptal edildi"
};

document.addEventListener("DOMContentLoaded", async () => {
    const $ = id => document.getElementById(id);
    const sb = window.supabaseClient;

    $("year").textContent = new Date().getFullYear();

    if (!sb) {
        $("productGrid").innerHTML = '<div class="loading">Supabase bağlantısı kurulamadı. js/config.js ayarlarını kontrol et.</div>';
        return;
    }

    const wa = text => `https://wa.me/${window.WHATSAPP_PHONE}?text=${encodeURIComponent(text)}`;
    $("headerWhatsapp").href = wa("Merhaba, 3D Atölye hakkında bilgi almak istiyorum.");
    $("contactWhatsapp").href = wa("Merhaba, özel tasarım hakkında bilgi almak istiyorum.");

    let products = [];
    let cart = loadCart();
    let currentUser = null;
    let toastTimer;

    function escapeHtml(value = "") {
        return String(value).replace(/[&<>"']/g, char => ({
            "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
        })[char]);
    }

    function showToast(message, isError = false) {
        const toast = $("toast");
        toast.textContent = message;
        toast.classList.toggle("error", isError);
        toast.classList.add("visible");
        clearTimeout(toastTimer);
        toastTimer = setTimeout(() => toast.classList.remove("visible"), 3200);
    }

    function openModal(id) {
        const modal = $(id);
        if (modal) {
            modal.hidden = false;
            document.body.classList.add("modal-open");
        }
    }

    function closeModal(id) {
        const modal = $(id);
        if (modal) modal.hidden = true;
        if (![...document.querySelectorAll(".modal-backdrop")].some(item => !item.hidden)) {
            document.body.classList.remove("modal-open");
        }
    }

    document.querySelectorAll("[data-close]").forEach(button => {
        button.addEventListener("click", () => closeModal(button.dataset.close));
    });

    document.querySelectorAll(".modal-backdrop").forEach(backdrop => {
        backdrop.addEventListener("click", event => {
            if (event.target === backdrop) closeModal(backdrop.id);
        });
    });

    document.addEventListener("keydown", event => {
        if (event.key === "Escape") {
            document.querySelectorAll(".modal-backdrop:not([hidden])").forEach(modal => closeModal(modal.id));
        }
    });

    function loadCart() {
        try {
            const value = JSON.parse(localStorage.getItem(CART_KEY) || "[]");
            return Array.isArray(value) ? value : [];
        } catch {
            return [];
        }
    }

    function saveCart() {
        localStorage.setItem(CART_KEY, JSON.stringify(cart));
        renderCart();
    }

    function cartCount() {
        return cart.reduce((sum, item) => sum + item.quantity, 0);
    }

    function cartTotal() {
        return cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
    }

    function renderCart() {
        $("cartCount").textContent = String(cartCount());
        $("cartTotal").textContent = money(cartTotal());
        $("checkoutTotal").textContent = money(cartTotal());
        $("checkoutButton").disabled = cart.length === 0;

        $("cartItems").innerHTML = cart.length ? cart.map(item => `
            <article class="cart-item">
                <div class="cart-item-image">${item.image_url
                    ? `<img src="${escapeHtml(item.image_url)}" alt="">`
                    : '<span>✳</span>'}</div>
                <div class="cart-item-info">
                    <strong>${escapeHtml(item.name)}</strong>
                    <small>${escapeHtml(item.product_code || "")} · ${money(item.price)}</small>
                    <div class="quantity-control">
                        <button type="button" data-qty="${escapeHtml(item.id)}" data-delta="-1" aria-label="Azalt">−</button>
                        <span>${item.quantity}</span>
                        <button type="button" data-qty="${escapeHtml(item.id)}" data-delta="1" aria-label="Artır">+</button>
                        <button type="button" class="remove-item" data-remove="${escapeHtml(item.id)}">Kaldır</button>
                    </div>
                </div>
                <strong class="cart-line-total">${money(item.price * item.quantity)}</strong>
            </article>
        `).join("") : '<div class="empty-cart"><span>🛍</span><h3>Sepetin henüz boş</h3><p>Beğendiğin tasarımları sepete ekleyebilirsin.</p></div>';

        $("cartItems").querySelectorAll("[data-qty]").forEach(button => {
            button.addEventListener("click", () => {
                const item = cart.find(row => row.id === button.dataset.qty);
                if (!item) return;
                const next = item.quantity + Number(button.dataset.delta);
                if (next <= 0) {
                    cart = cart.filter(row => row.id !== item.id);
                } else if (next <= item.stock && next <= 1000) {
                    item.quantity = next;
                } else {
                    showToast("Stok miktarından fazla ürün ekleyemezsin.", true);
                }
                saveCart();
            });
        });

        $("cartItems").querySelectorAll("[data-remove]").forEach(button => {
            button.addEventListener("click", () => {
                cart = cart.filter(row => row.id !== button.dataset.remove);
                saveCart();
            });
        });
    }

    function addToCart(productId) {
        const product = products.find(item => item.id === productId);
        if (!product) return;
        if (Number(product.stock) <= 0) {
            showToast("Bu ürün şu anda stokta yok.", true);
            return;
        }

        const existing = cart.find(item => item.id === product.id);
        if (existing) {
            if (existing.quantity >= Number(product.stock)) {
                showToast("Mevcut stok miktarına ulaştın.", true);
                return;
            }
            existing.quantity += 1;
        } else {
            cart.push({
                id: product.id,
                name: product.name,
                product_code: product.product_code,
                price: Number(product.price),
                stock: Number(product.stock),
                image_url: product.image_url || null,
                quantity: 1
            });
        }
        saveCart();
        showToast(`${product.name} sepete eklendi.`);
    }

    function renderProducts(category = "all") {
        const grid = $("productGrid");
        const visible = category === "all"
            ? products
            : products.filter(product => (product.category || "Diğer") === category);

        grid.innerHTML = visible.length ? visible.map(product => {
            const outOfStock = Number(product.stock) <= 0;
            return `<article class="product-card">
                <div class="product-image">${product.image_url
                    ? `<img src="${escapeHtml(product.image_url)}" alt="${escapeHtml(product.name)}" loading="lazy">`
                    : '<div class="placeholder-image">✳</div>'}
                    ${outOfStock ? '<span class="stock-badge">Tükendi</span>' : ''}
                </div>
                <div class="product-info">
                    <div class="product-meta"><span>${escapeHtml(product.category || "3D TASARIM")}</span><span>${escapeHtml(product.product_code || "")}</span></div>
                    <h3>${escapeHtml(product.name)}</h3>
                    <p>${escapeHtml(product.description || "Özgün 3D baskı tasarımı.")}</p>
                    <div class="product-bottom">
                        <span class="price">${money(product.price)}</span>
                        <button class="small-order add-cart-button" type="button" data-add="${escapeHtml(product.id)}" ${outOfStock ? "disabled" : ""}>${outOfStock ? "Stokta yok" : "Sepete ekle +"}</button>
                    </div>
                    <small class="stock-note">${outOfStock ? "Şu anda mevcut değil" : `${Number(product.stock)} adet stokta`}</small>
                </div>
            </article>`;
        }).join("") : '<div class="loading">Bu kategoride henüz ürün bulunmuyor.</div>';

        grid.querySelectorAll("[data-add]").forEach(button => {
            button.addEventListener("click", () => addToCart(button.dataset.add));
        });
    }

    $("filters").addEventListener("click", event => {
        const button = event.target.closest("[data-category]");
        if (!button) return;
        document.querySelectorAll(".filter").forEach(item => item.classList.toggle("active", item === button));
        renderProducts(button.dataset.category);
    });

    $("cartButton").addEventListener("click", () => {
        renderCart();
        openModal("cartModal");
    });

    $("checkoutButton").addEventListener("click", async () => {
        if (!cart.length) return;
        closeModal("cartModal");
        openModal("checkoutModal");
        $("checkoutMessage").textContent = "";
        if (currentUser) {
            const metadata = currentUser.user_metadata || {};
            $("checkoutName").value = metadata.full_name || "";
            $("checkoutPhone").value = metadata.phone || "";
        }
    });

    $("checkoutForm").addEventListener("submit", async event => {
        event.preventDefault();
        if (!cart.length) return;

        const button = $("placeOrderButton");
        button.disabled = true;
        button.textContent = "Sipariş oluşturuluyor...";
        $("checkoutMessage").textContent = "";

        try {
            const payload = {
                p_customer_name: $("checkoutName").value.trim(),
                p_customer_phone: $("checkoutPhone").value.trim(),
                p_customer_address: $("checkoutAddress").value.trim(),
                p_items: cart.map(item => ({
                    product_id: item.id,
                    quantity: item.quantity
                })),
                p_notes: $("checkoutNotes").value.trim() || null
            };

            const { data, error } = await sb.rpc("create_customer_order", payload);
            if (error) throw error;
            if (!data || data.success !== true || !data.order_code) {
                throw new Error(data?.message || "Sipariş sonucu doğrulanamadı.");
            }

            const orderCode = data.order_code;
            const total = data.total_amount;
            cart = [];
            saveCart();
            $("checkoutForm").reset();
            $("checkoutMessage").innerHTML = `
                <div class="order-success">
                    <span>✓</span><h3>Siparişin alındı!</h3>
                    <p>Sipariş kodun:</p><strong>${escapeHtml(orderCode)}</strong>
                    <p>Toplam: <b>${money(total)}</b></p>
                    <button type="button" class="button button-dark" id="copyOrderCode">Sipariş kodunu kopyala</button>
                    <p class="fine-print">Sipariş kodunu sakla. Sipariş durumunu bu sayfadaki Sipariş Takibi bölümünden sorgulayabilirsin.</p>
                </div>`;
            $("copyOrderCode").addEventListener("click", async () => {
                try {
                    await navigator.clipboard.writeText(orderCode);
                    showToast("Sipariş kodu kopyalandı.");
                } catch {
                    showToast(`Sipariş kodun: ${orderCode}`);
                }
            });
            showToast("Sipariş başarıyla oluşturuldu.");
        } catch (error) {
            console.error("Sipariş oluşturma hatası:", error);
            $("checkoutMessage").textContent = error.message || "Sipariş oluşturulamadı.";
            $("checkoutMessage").classList.add("error-text");
        } finally {
            button.disabled = false;
            button.textContent = "Siparişi oluştur";
        }
    });

    function renderAccount() {
        const box = $("accountContent");
        if (!currentUser) {
            box.innerHTML = `
                <div class="account-tabs">
                    <button type="button" class="account-tab active" data-auth-tab="login">Giriş yap</button>
                    <button type="button" class="account-tab" data-auth-tab="signup">Kayıt ol</button>
                </div>
                <form id="authForm" class="dialog-form">
                    <div id="authNameWrap" hidden><label>Ad soyad<input id="authName" maxlength="120" autocomplete="name"></label></div>
                    <div id="authPhoneWrap" hidden><label>Telefon<input id="authPhone" type="tel" maxlength="20" autocomplete="tel"></label></div>
                    <label>E-posta<input id="authEmail" type="email" required autocomplete="email"></label>
                    <label>Şifre<input id="authPassword" type="password" required minlength="6" autocomplete="current-password"></label>
                    <button class="button button-accent full-button" id="authSubmit" type="submit">Giriş yap</button>
                    <button class="text-link-button" type="button" id="forgotPassword">Şifremi unuttum</button>
                    <div class="form-message" id="authMessage" role="status"></div>
                </form>
                <div class="account-extra"><button class="text-link-button" type="button" id="openTrackFromAccount">Sipariş kodum var, siparişimi takip et</button></div>`;

            let authMode = "login";
            const setMode = mode => {
                authMode = mode;
                box.querySelectorAll("[data-auth-tab]").forEach(tab => tab.classList.toggle("active", tab.dataset.authTab === mode));
                $("authNameWrap").hidden = mode !== "signup";
                $("authPhoneWrap").hidden = mode !== "signup";
                $("authName").required = mode === "signup";
                $("authSubmit").textContent = mode === "signup" ? "Hesap oluştur" : "Giriş yap";
                $("authPassword").autocomplete = mode === "signup" ? "new-password" : "current-password";
                $("authMessage").textContent = "";
            };
            box.querySelectorAll("[data-auth-tab]").forEach(tab => tab.addEventListener("click", () => setMode(tab.dataset.authTab)));

            $("authForm").addEventListener("submit", async event => {
                event.preventDefault();
                const submit = $("authSubmit");
                submit.disabled = true;
                $("authMessage").textContent = "İşlem yapılıyor...";
                try {
                    const email = $("authEmail").value.trim();
                    const password = $("authPassword").value;
                    let result;
                    if (authMode === "signup") {
                        result = await sb.auth.signUp({
                            email, password,
                            options: {
                                data: {
                                    full_name: $("authName").value.trim(),
                                    phone: $("authPhone").value.trim()
                                }
                            }
                        });
                    } else {
                        result = await sb.auth.signInWithPassword({ email, password });
                    }
                    if (result.error) throw result.error;
                    if (authMode === "signup" && !result.data.session) {
                        $("authMessage").textContent = "Kayıt oluşturuldu. E-posta adresine gelen doğrulama bağlantısını aç.";
                    } else {
                        currentUser = result.data.user || result.data.session?.user || currentUser;
                        renderAccount();
                        showToast(authMode === "signup" ? "Hesabın oluşturuldu." : "Giriş başarılı.");
                    }
                } catch (error) {
                    $("authMessage").textContent = error.message || "İşlem başarısız.";
                } finally {
                    submit.disabled = false;
                }
            });

            $("forgotPassword").addEventListener("click", async () => {
                const email = $("authEmail").value.trim();
                if (!email) {
                    $("authMessage").textContent = "Önce e-posta adresini yaz.";
                    return;
                }
                const { error } = await sb.auth.resetPasswordForEmail(email, {
                    redirectTo: window.location.href.split("#")[0]
                });
                $("authMessage").textContent = error
                    ? error.message
                    : "Şifre yenileme bağlantısı e-posta adresine gönderildi.";
            });

            $("openTrackFromAccount").addEventListener("click", () => {
                closeModal("accountModal");
                openModal("trackModal");
            });
            return;
        }

        const metadata = currentUser.user_metadata || {};
        box.innerHTML = `
            <div class="signed-in-card">
                <div class="account-avatar">${escapeHtml((metadata.full_name || currentUser.email || "3D").slice(0, 1).toLocaleUpperCase("tr-TR"))}</div>
                <div><strong>${escapeHtml(metadata.full_name || "3D Atölye müşterisi")}</strong><small>${escapeHtml(currentUser.email || "")}</small></div>
            </div>
            <div class="account-actions">
                <button class="button button-dark" id="myOrdersButton" type="button">Siparişlerim</button>
                <button class="button button-light" id="signOutButton" type="button">Çıkış yap</button>
            </div>
            <div id="myOrders" class="my-orders"></div>`;
        $("myOrdersButton").addEventListener("click", loadMyOrders);
        $("signOutButton").addEventListener("click", async () => {
            const { error } = await sb.auth.signOut();
            if (error) showToast(error.message, true);
        });
    }

    async function loadMyOrders() {
        const box = $("myOrders");
        box.textContent = "Siparişlerin yükleniyor...";
        const { data, error } = await sb.from("orders")
            .select("id, order_code, status, total_amount, created_at")
            .order("created_at", { ascending: false })
            .limit(50);

        if (error) {
            box.textContent = "Siparişler yüklenemedi: " + error.message;
            return;
        }
        if (!data?.length) {
            box.textContent = "Hesabına bağlı henüz sipariş bulunmuyor. Misafir siparişlerini sipariş kodu ve telefonla takip edebilirsin.";
            return;
        }

        box.innerHTML = `<h3>Sipariş geçmişim</h3>` + data.map(order => `
            <article class="my-order-row">
                <div><strong>${escapeHtml(order.order_code)}</strong><small>${new Date(order.created_at).toLocaleString("tr-TR")}</small></div>
                <div><span class="status-pill">${escapeHtml(STATUS_NAMES[order.status] || order.status)}</span><strong>${money(order.total_amount)}</strong></div>
            </article>
        `).join("");
    }

    $("accountButton").addEventListener("click", () => {
        renderAccount();
        openModal("accountModal");
    });

    $("trackOrderLink").addEventListener("click", event => {
        event.preventDefault();
        openModal("trackModal");
    });

    $("trackForm").addEventListener("submit", async event => {
        event.preventDefault();
        const resultBox = $("trackResult");
        resultBox.textContent = "Sipariş aranıyor...";
        try {
            const { data, error } = await sb.rpc("track_customer_order", {
                p_order_code: $("trackCode").value.trim(),
                p_customer_phone: $("trackPhone").value.trim()
            });
            if (error) throw error;
            resultBox.innerHTML = `
                <div class="track-card">
                    <div><small>SİPARİŞ KODU</small><strong>${escapeHtml(data.order_code)}</strong></div>
                    <div><small>DURUM</small><strong>${escapeHtml(STATUS_NAMES[data.status] || data.status)}</strong></div>
                    <div><small>TOPLAM</small><strong>${money(data.total_amount)}</strong></div>
                    <div class="track-products"><small>ÜRÜNLER</small>${(data.items || []).map(item =>
                        `<p>${escapeHtml(item.product_name)} × ${Number(item.quantity)} · ${money(item.unit_price)}</p>`
                    ).join("")}</div>
                </div>`;
        } catch (error) {
            resultBox.textContent = error.message || "Sipariş bulunamadı.";
            resultBox.classList.add("error-text");
        }
    });

    sb.auth.onAuthStateChange((_event, session) => {
        currentUser = session?.user || null;
        const label = currentUser ? "Hesabım" : "Giriş / Kayıt";
        $("accountButton").textContent = label;
        if (!$("accountModal").hidden) renderAccount();
    });

    const { data: sessionData } = await sb.auth.getSession();
    currentUser = sessionData?.session?.user || null;
    $("accountButton").textContent = currentUser ? "Hesabım" : "Giriş / Kayıt";

    renderCart();

    try {
        const { data, error } = await sb.from("products")
            .select("id, product_code, name, description, category, price, stock, image_url, is_active, created_at")
            .eq("is_active", true)
            .order("created_at", { ascending: false });
        if (error) throw error;

        products = data || [];
        // Sepetteki ürünlerin güncel fiyat ve stok bilgilerini katalogdan yenile.
        cart = cart.map(item => {
            const current = products.find(product => product.id === item.id);
            return current ? {
                ...item,
                name: current.name,
                product_code: current.product_code,
                price: Number(current.price),
                stock: Number(current.stock),
                image_url: current.image_url
            } : item;
        }).filter(item => products.some(product => product.id === item.id));
        saveCart();
        renderProducts("all");
    } catch (error) {
        console.error("Ürünler yüklenemedi:", error);
        $("productGrid").innerHTML = `<div class="loading">Ürünler şu anda yüklenemedi. ${escapeHtml(error.message)}</div>`;
    }
});
