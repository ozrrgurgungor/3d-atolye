
/* =========================================
   3D ATÖLYE - ANA MAĞAZA
   Yönetim paneli ürünleriyle ortak sistem
   ========================================= */

document.addEventListener("DOMContentLoaded", () => {
    const PRODUCT_KEY = "3d_atolye_products";
    const CART_KEY = "3d-atolye-cart";

    const productsGrid = document.getElementById("productsGrid");
    const productSearch = document.getElementById("productSearch");
    const categoryButtons = document.querySelectorAll(".category-button");
    const cartCount = document.getElementById("cartCount");
    const cartButton = document.getElementById("cartButton");
    const menuToggle = document.getElementById("menuToggle");
    const mainNav = document.getElementById("mainNav");
    const currentYear = document.getElementById("currentYear");

    // Örnek ürünler: Yönetim panelinde henüz ürün yoksa gösterilir.
    const demoProducts = [
        {
            id: "demo-1",
            name: "Hareketli Ejderha",
            category: "oyuncak",
            categoryName: "Oyuncak",
            price: 249,
            description: "Eklemli yapısıyla hareket edebilen özgün ejderha tasarımı.",
            image: "https://placehold.co/600x450/14263c/35e0c1?text=Hareketli+Ejderha"
        },
        {
            id: "demo-2",
            name: "Masaüstü Dekor",
            category: "dekorasyon",
            categoryName: "Dekorasyon",
            price: 179,
            description: "Çalışma masan için modern ve dekoratif tasarım.",
            image: "https://placehold.co/600x450/14263c/35e0c1?text=Masaustu+Dekor"
        },
        {
            id: "demo-3",
            name: "Kişiye Özel Anahtarlık",
            category: "kisisel",
            categoryName: "Özel Tasarım",
            price: 99,
            description: "İsme ve isteğe göre hazırlanabilen özel anahtarlık.",
            image: "https://placehold.co/600x450/14263c/35e0c1?text=Anahtarlik"
        },
        {
            id: "demo-4",
            name: "Articulated Yılan",
            category: "oyuncak",
            categoryName: "Oyuncak",
            price: 149,
            description: "Esnek ve hareketli eklemlere sahip eğlenceli tasarım.",
            image: "https://placehold.co/600x450/14263c/35e0c1?text=Articulated+Yilan"
        },
        {
            id: "demo-5",
            name: "Modern Saksı",
            category: "dekorasyon",
            categoryName: "Dekorasyon",
            price: 129,
            description: "Ev ve ofis ortamları için modern saksı tasarımı.",
            image: "https://placehold.co/600x450/14263c/35e0c1?text=Modern+Saksi"
        },
        {
            id: "demo-6",
            name: "Telefon Standı",
            category: "aksesuar",
            categoryName: "Aksesuar",
            price: 119,
            description: "Telefonunu masanda rahatça kullanmanı sağlayan stand.",
            image: "https://placehold.co/600x450/14263c/35e0c1?text=Telefon+Standi"
        }
    ];

    let products = [];
    let cart = [];
    let activeCategory = "all";

    function escapeHTML(value) {
        return String(value ?? "").replace(/[&<>"']/g, char => ({
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#039;"
        })[char]);
    }

    function formatPrice(price) {
        return new Intl.NumberFormat("tr-TR", {
            style: "currency",
            currency: "TRY",
            maximumFractionDigits: 2
        }).format(Number(price) || 0);
    }

    function normalizeCategory(category) {
        const value = String(category || "")
            .trim()
            .toLocaleLowerCase("tr-TR");

        if (value.includes("oyuncak")) return "oyuncak";
        if (value.includes("dekor")) return "dekorasyon";
        if (value.includes("aksesuar")) return "aksesuar";
        if (value.includes("özel") || value.includes("kisisel") || value.includes("kişisel")) {
            return "kisisel";
        }

        return value
            .replaceAll("ı", "i")
            .replaceAll("ş", "s")
            .replaceAll("ğ", "g")
            .replaceAll("ü", "u")
            .replaceAll("ö", "o")
            .replaceAll("ç", "c")
            .replace(/\s+/g, "-");
    }

    function loadProducts() {
        try {
            const savedProducts = JSON.parse(
                localStorage.getItem(PRODUCT_KEY) || "[]"
            );

            if (!Array.isArray(savedProducts)) {
                return demoProducts;
            }

            if (savedProducts.length === 0) {
                return demoProducts;
            }

            return savedProducts.map(product => ({
                ...product,
                id: String(product.id),
                category: normalizeCategory(product.category),
                categoryName: product.category || "Diğer",
                description: product.description || "Özenle tasarlanmış 3D baskı ürün.",
                image: product.image || "",
                price: Number(product.price) || 0
            }));
        } catch (error) {
            console.error("Ürünler yüklenemedi:", error);
            return demoProducts;
        }
    }

    function loadCart() {
        try {
            const savedCart = JSON.parse(
                localStorage.getItem(CART_KEY) || "[]"
            );

            return Array.isArray(savedCart) ? savedCart : [];
        } catch (error) {
            console.error("Sepet yüklenemedi:", error);
            return [];
        }
    }

    function saveCart() {
        try {
            localStorage.setItem(CART_KEY, JSON.stringify(cart));
            updateCartCount();
        } catch (error) {
            console.error("Sepet kaydedilemedi:", error);
            showNotification("Sepet kaydedilemedi. Tarayıcı depolamasını kontrol et.");
        }
    }

    function updateCartCount() {
        const total = cart.reduce(
            (sum, item) => sum + Math.max(0, Number(item.quantity) || 0),
            0
        );

        if (cartCount) {
            cartCount.textContent = total;
        }
    }

    function renderProducts() {
        if (!productsGrid) return;

        const searchText = productSearch
            ? productSearch.value.trim().toLocaleLowerCase("tr-TR")
            : "";

        const filteredProducts = products.filter(product => {
            const matchesCategory =
                activeCategory === "all" ||
                product.category === activeCategory;

            const searchableText = (
                product.name + " " +
                product.description + " " +
                product.categoryName
            ).toLocaleLowerCase("tr-TR");

            return matchesCategory && searchableText.includes(searchText);
        });

        if (filteredProducts.length === 0) {
            productsGrid.innerHTML = `
                <div class="empty-products">
                    <div class="empty-icon">⌕</div>
                    <h3>Ürün bulunamadı</h3>
                    <p>Farklı bir arama veya kategori deneyebilirsin.</p>
                </div>
            `;
            return;
        }

        productsGrid.innerHTML = filteredProducts.map(product => {
            const safeName = escapeHTML(product.name);
            const safeDescription = escapeHTML(product.description);
            const safeCategory = escapeHTML(product.categoryName);
            const safeImage = escapeHTML(
                product.image ||
                "https://placehold.co/600x450/14263c/35e0c1?text=3D+Atolye"
            );

            return `
                <article class="product-card">
                    <div class="product-image">
                        <img
                            src="${safeImage}"
                            alt="${safeName}"
                            loading="lazy"
                            onerror="this.onerror=null;this.src='https://placehold.co/600x450/14263c/35e0c1?text=3D+Atolye';"
                        >
                        <span class="product-category">${safeCategory}</span>
                    </div>

                    <div class="product-info">
                        <h3>${safeName}</h3>
                        <p>${safeDescription}</p>

                        <div class="product-bottom">
                            <span class="product-price">
                                ${formatPrice(product.price)}
                            </span>

                            <button
                                class="add-cart-button"
                                type="button"
                                data-product-id="${escapeHTML(product.id)}"
                            >
                                Sepete Ekle
                            </button>
                        </div>
                    </div>
                </article>
            `;
        }).join("");
    }

    function addToCart(productId) {
        const product = products.find(
            item => String(item.id) === String(productId)
        );

        if (!product) {
            showNotification("Ürün bulunamadı.");
            return;
        }

        const existingItem = cart.find(
            item => String(item.id) === String(product.id)
        );

        if (existingItem) {
            existingItem.quantity = Number(existingItem.quantity || 0) + 1;
        } else {
            cart.push({
                id: String(product.id),
                name: product.name,
                price: Number(product.price),
                quantity: 1
            });
        }

        saveCart();
        showNotification(product.name + " sepete eklendi.");
    }

    function showNotification(message) {
        document.querySelector(".store-notification")?.remove();

        const notification = document.createElement("div");
        notification.className = "store-notification";
        notification.textContent = message;

        notification.style.cssText = `
            position: fixed;
            right: 20px;
            bottom: 20px;
            z-index: 9999;
            max-width: calc(100% - 40px);
            padding: 15px 20px;
            border: 1px solid rgba(53,224,193,.5);
            border-radius: 12px;
            background: #102b32;
            color: #63f5dc;
            font-size: 13px;
            font-weight: 700;
            box-shadow: 0 10px 35px rgba(0,0,0,.35);
        `;

        document.body.appendChild(notification);

        window.setTimeout(() => notification.remove(), 2500);
    }

    // Ürün kartlarından sepete ekleme
    productsGrid?.addEventListener("click", event => {
        const button = event.target.closest(".add-cart-button");
        if (!button) return;

        addToCart(button.dataset.productId);
    });

    // Arama
    productSearch?.addEventListener("input", renderProducts);

    // Kategori filtreleme
    categoryButtons.forEach(button => {
        button.addEventListener("click", () => {
            categoryButtons.forEach(item => item.classList.remove("active"));
            button.classList.add("active");

            activeCategory = normalizeCategory(button.dataset.category || "all");
            if (button.dataset.category === "all" || !button.dataset.category) {
                activeCategory = "all";
            }

            renderProducts();
        });
    });

    // Mobil menü
    if (menuToggle && mainNav) {
        menuToggle.addEventListener("click", () => {
            const isOpen = mainNav.classList.toggle("open");
            menuToggle.setAttribute("aria-expanded", String(isOpen));
            menuToggle.textContent = isOpen ? "×" : "☰";
        });

        mainNav.querySelectorAll("a").forEach(link => {
            link.addEventListener("click", () => {
                mainNav.classList.remove("open");
                menuToggle.setAttribute("aria-expanded", "false");
                menuToggle.textContent = "☰";
            });
        });
    }


    // ==========================================
    // GERÇEK SEPET SİSTEMİ
    // ==========================================

    const cartOverlay = document.createElement("div");
    cartOverlay.className = "cart-overlay";
    cartOverlay.id = "cartOverlay";

    cartOverlay.innerHTML = `
        <aside class="cart-drawer" role="dialog"
            aria-modal="true" aria-label="Alışveriş sepeti">

            <div class="cart-header">
                <div>
                    <span class="cart-subtitle">ALIŞVERİŞİN</span>
                    <h2>Sepetim</h2>
                </div>
                <button class="cart-close" type="button"
                    aria-label="Sepeti kapat">&times;</button>
            </div>

            <div class="cart-body" id="cartBody"></div>

            <div class="cart-footer" id="cartFooter"></div>
        </aside>
    `;

    document.body.appendChild(cartOverlay);

    const cartBody = cartOverlay.querySelector("#cartBody");
    const cartFooter = cartOverlay.querySelector("#cartFooter");

    function escapeCartHTML(value) {
        return String(value ?? "").replace(/[&<>"']/g, char => ({
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#039;"
        })[char]);
    }

    function openCart() {
        renderCart();
        cartOverlay.classList.add("active");
        document.body.classList.add("cart-open");
    }

    function closeCart() {
        cartOverlay.classList.remove("active");
        document.body.classList.remove("cart-open");
    }

    function renderCart() {
        updateCartCount();

        if (cart.length === 0) {
            cartBody.innerHTML = `
                <div class="cart-empty">
                    <div class="cart-empty-icon">🛒</div>
                    <h3>Sepetin henüz boş</h3>
                    <p>Beğendiğin 3D tasarımları keşfetmeye başla.</p>
                    <button class="cart-continue" type="button">
                        Ürünleri Keşfet
                    </button>
                </div>
            `;

            cartFooter.innerHTML = "";
            return;
        }

        cartBody.innerHTML = cart.map(item => {
            const product = products.find(
                p => String(p.id) === String(item.id)
            );

            const image = product?.image || "";

            return `
                <article class="cart-item">
                    <div class="cart-item-image">
                        ${
                            image
                                ? `<img src="${escapeCartHTML(image)}"
                                    alt="${escapeCartHTML(item.name)}">`
                                : `<span>3D</span>`
                        }
                    </div>

                    <div class="cart-item-info">
                        <h3>${escapeCartHTML(item.name)}</h3>

                        <strong>
                            ${formatPrice(Number(item.price))}
                        </strong>

                        <div class="cart-quantity">
                            <button type="button"
                                data-action="decrease"
                                data-id="${escapeCartHTML(item.id)}">−</button>

                            <span>${Number(item.quantity)}</span>

                            <button type="button"
                                data-action="increase"
                                data-id="${escapeCartHTML(item.id)}">+</button>
                        </div>
                    </div>

                    <button class="cart-remove" type="button"
                        data-action="remove"
                        data-id="${escapeCartHTML(item.id)}"
                        aria-label="Ürünü sil">
                        &times;
                    </button>
                </article>
            `;
        }).join("");

        const total = cart.reduce(
            (sum, item) =>
                sum + Number(item.price) * Number(item.quantity),
            0
        );

        cartFooter.innerHTML = `
            <div class="cart-total">
                <span>Genel toplam</span>
                <strong>${formatPrice(total)}</strong>
            </div>

            <button class="cart-clear" type="button">
                Sepeti Temizle
            </button>

            <button class="cart-checkout" type="button">
                Siparişe Devam Et
                <span>→</span>
            </button>

            <p class="cart-secure">
                3D Atölye • Özgün Tasarım, Özenli Üretim
            </p>
        `;
    }

    function changeCartQuantity(id, amount) {
        const item = cart.find(
            p => String(p.id) === String(id)
        );

        if (!item) return;

        item.quantity = Number(item.quantity) + amount;

        if (item.quantity <= 0) {
            cart = cart.filter(
                p => String(p.id) !== String(id)
            );
        }

        saveCart();
        renderCart();
    }

    function removeCartItem(id) {
        cart = cart.filter(
            item => String(item.id) !== String(id)
        );

        saveCart();
        renderCart();
        showNotification("Ürün sepetten kaldırıldı.");
    }

    cartButton?.addEventListener("click", openCart);

    cartOverlay.querySelector(".cart-close")
        .addEventListener("click", closeCart);

    cartOverlay.addEventListener("click", event => {
        if (event.target === cartOverlay) {
            closeCart();
        }
    });

    cartBody.addEventListener("click", event => {
        if (event.target.closest(".cart-continue")) {
            closeCart();
            document.getElementById("urunler")
                ?.scrollIntoView({ behavior: "smooth" });
            return;
        }

        const button = event.target.closest("[data-action]");
        if (!button) return;

        const id = button.dataset.id;
        const action = button.dataset.action;

        if (action === "increase") {
            changeCartQuantity(id, 1);
        }

        if (action === "decrease") {
            changeCartQuantity(id, -1);
        }

        if (action === "remove") {
            removeCartItem(id);
        }
    });

    cartFooter.addEventListener("click", event => {
        if (event.target.closest(".cart-clear")) {
            cart = [];
            saveCart();
            renderCart();
            showNotification("Sepet temizlendi.");
        }

        if (event.target.closest(".cart-checkout")) {
            showNotification(
                "Sipariş sistemi bir sonraki aşamada bağlanacak."
            );
        }
    });

    document.addEventListener("keydown", event => {
        if (event.key === "Escape") closeCart();
    });


    // Yönetim panelinde başka sekmede ürün değişirse listeyi yenile.
    window.addEventListener("storage", event => {
        if (event.key === PRODUCT_KEY) {
            products = loadProducts();
            renderProducts();
        }

        if (event.key === CART_KEY) {
            cart = loadCart();
            updateCartCount();
        }
    });

    if (currentYear) {
        currentYear.textContent = new Date().getFullYear();
    }

    // İlk yükleme
    products = loadProducts();
    cart = loadCart();

    renderProducts();
    updateCartCount();

    console.log("3D Atölye mağazası hazır.");
});
