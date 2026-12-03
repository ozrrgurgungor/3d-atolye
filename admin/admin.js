
const STORAGE_KEY = "3d_atolye_products";

let products = loadProducts();
let currentPage = "dashboard";
let editingProductId = null;

const pageContent = document.getElementById("pageContent");
const modal = document.getElementById("productModal");
const productForm = document.getElementById("productForm");

const money = value =>
    Number(value || 0).toLocaleString("tr-TR", {
        style: "currency",
        currency: "TRY"
    });

function loadProducts() {
    try {
        const data = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
        return Array.isArray(data) ? data : [];
    } catch (error) {
        console.error("Ürünler yüklenemedi:", error);
        return [];
    }
}

function saveProducts() {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(products));
        return true;
    } catch (error) {
        console.error("Ürünler kaydedilemedi:", error);
        alert("Kayıt başarısız! Tarayıcı depolama alanını kontrol et.");
        return false;
    }
}

function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[char]);
}

function createId() {
    return crypto.randomUUID
        ? crypto.randomUUID()
        : Date.now().toString(36) + Math.random().toString(36).slice(2);
}

// MODAL

function openModal(productId = null) {
    if (!modal || !productForm) return;

    editingProductId = productId;

    productForm.reset();

    const title = modal.querySelector(".modal-header h2");
    const submitButton = productForm.querySelector('button[type="submit"]');

    if (productId) {
        const product = products.find(item => item.id === productId);
        if (!product) return;

        document.getElementById("productName").value = product.name || "";
        document.getElementById("productCategory").value = product.category || "Oyuncak";
        document.getElementById("productPrice").value = product.price ?? 0;
        document.getElementById("productStock").value = product.stock ?? 0;
        document.getElementById("productImage").value = product.image || "";

        if (title) title.textContent = "Ürünü Düzenle";
        if (submitButton) submitButton.textContent = "Değişiklikleri Kaydet";
    } else {
        if (title) title.textContent = "Yeni Ürün Ekle";
        if (submitButton) submitButton.textContent = "Ürünü Kaydet";
    }

    modal.classList.add("open");
    document.getElementById("productName")?.focus();
}

function closeModal() {
    modal?.classList.remove("open");
    editingProductId = null;
    productForm?.reset();
}

// ÜRÜN KAYDETME VE GÜNCELLEME

productForm?.addEventListener("submit", event => {
    event.preventDefault();

    const name = document.getElementById("productName").value.trim();
    const category = document.getElementById("productCategory").value;
    const price = Number(document.getElementById("productPrice").value);
    const stock = Number(document.getElementById("productStock").value);
    const image = document.getElementById("productImage").value.trim();

    if (
        !name ||
        !Number.isFinite(price) ||
        price < 0 ||
        !Number.isInteger(stock) ||
        stock < 0
    ) {
        alert("Lütfen ürün bilgilerini doğru gir.");
        return;
    }

    const previousProducts = [...products];

    if (editingProductId) {
        products = products.map(product => {
            if (product.id !== editingProductId) return product;

            return {
                ...product,
                name,
                category,
                price,
                stock,
                image,
                updatedAt: new Date().toISOString()
            };
        });
    } else {
        products.push({
            id: createId(),
            name,
            category,
            price,
            stock,
            image,
            description: "Özenle tasarlanmış 3D baskı ürün.",
            createdAt: new Date().toISOString()
        });
    }

    if (!saveProducts()) {
        products = previousProducts;
        return;
    }

    closeModal();
    renderPage(currentPage);

    alert(editingProductId
        ? "Ürün güncellendi!"
        : "Ürün başarıyla kaydedildi!");
});

// ÜRÜN LİSTESİ

function renderProducts() {
    return `
        <div class="welcome">
            <div>
                <span class="eyebrow">3D ATÖLYE YÖNETİMİ</span>
                <h2>Ürünlerim</h2>
                <p>Ürünlerini ekle, düzenle ve yönet.</p>
            </div>

            <button class="primary-button" id="pageAddProduct">
                + Yeni Ürün
            </button>
        </div>

        <section class="panel">
            <div class="panel-heading">
                <div>
                    <h3>Ürün Listesi</h3>
                    <p>${products.length} kayıtlı ürün</p>
                </div>
            </div>

            <div class="table-wrap">
                <table>
                    <thead>
                        <tr>
                            <th>ÜRÜN</th>
                            <th>KATEGORİ</th>
                            <th>FİYAT</th>
                            <th>STOK</th>
                            <th>İŞLEMLER</th>
                        </tr>
                    </thead>

                    <tbody>
                        ${products.length ? [...products].reverse().map(product => `
                            <tr>
                                <td>
                                    <div class="product-row">
                                        ${product.image
                                            ? `<img class="product-thumb" src="${escapeHTML(product.image)}" alt="">`
                                            : `<div class="product-thumb"></div>`
                                        }
                                        <strong>${escapeHTML(product.name)}</strong>
                                    </div>
                                </td>

                                <td>${escapeHTML(product.category)}</td>
                                <td>${money(product.price)}</td>
                                <td>${Number(product.stock || 0)}</td>

                                <td>
                                    <button
                                        class="text-button"
                                        data-edit="${escapeHTML(product.id)}"
                                        type="button">
                                        Düzenle
                                    </button>

                                    <button
                                        class="text-button"
                                        data-delete="${escapeHTML(product.id)}"
                                        type="button">
                                        Sil
                                    </button>
                                </td>
                            </tr>
                        `).join("") : `
                            <tr>
                                <td colspan="5">Henüz ürün eklenmedi.</td>
                            </tr>
                        `}
                    </tbody>
                </table>
            </div>
        </section>
    `;
}

// ANA PANEL

function updateDashboard() {
    const totalProducts = document.getElementById("totalProducts");
    const totalOrders = document.getElementById("totalOrders");
    const totalCustomers = document.getElementById("totalCustomers");
    const totalStock = document.getElementById("totalStock");
    const recentProducts = document.getElementById("recentProducts");
    const recentOrders = document.getElementById("recentOrders");

    if (totalProducts) totalProducts.textContent = products.length;
    if (totalOrders) totalOrders.textContent = "0";
    if (totalCustomers) totalCustomers.textContent = "0";

    const stock = products.reduce(
        (total, product) => total + Number(product.stock || 0),
        0
    );

    if (totalStock) totalStock.textContent = stock;

    if (recentProducts) {
        recentProducts.innerHTML = products.length
            ? [...products].reverse().slice(0, 5).map(product => `
                <tr>
                    <td>
                        <div class="product-row">
                            ${product.image
                                ? `<img class="product-thumb" src="${escapeHTML(product.image)}" alt="">`
                                : `<div class="product-thumb"></div>`
                            }
                            <strong>${escapeHTML(product.name)}</strong>
                        </div>
                    </td>
                    <td>${money(product.price)}</td>
                    <td>${Number(product.stock || 0)}</td>
                </tr>
            `).join("")
            : `<tr><td colspan="3">Henüz ürün eklenmedi.</td></tr>`;
    }

    if (recentOrders) {
        recentOrders.textContent = "Henüz sipariş bulunmuyor.";
    }
}

function renderDashboard() {
    pageContent.innerHTML = `
        <div class="welcome">
            <div>
                <span class="eyebrow">YÖNETİM PANELİ</span>
                <h2>Hoş geldin!</h2>
                <p>3D Atölye mağazanı buradan yönetebilirsin.</p>
            </div>

            <button class="primary-button" id="quickAdd">
                + Yeni Ürün
            </button>
        </div>

        <div class="stats-grid">
            <article class="stat-card">
                <span>Toplam Ürün</span>
                <strong id="totalProducts">0</strong>
                <small>Mağaza ürünleri</small>
            </article>

            <article class="stat-card">
                <span>Toplam Sipariş</span>
                <strong id="totalOrders">0</strong>
                <small>Kayıtlı siparişler</small>
            </article>

            <article class="stat-card">
                <span>Toplam Müşteri</span>
                <strong id="totalCustomers">0</strong>
                <small>Kayıtlı müşteriler</small>
            </article>

            <article class="stat-card">
                <span>Ürün Stoku</span>
                <strong id="totalStock">0</strong>
                <small>Toplam stok adedi</small>
            </article>
        </div>

        <section class="panel">
            <div class="panel-heading">
                <h3>Son Ürünler</h3>
                <button class="text-button" data-goto="products">
                    Tümünü gör →
                </button>
            </div>

            <div class="table-wrap">
                <table>
                    <thead>
                        <tr>
                            <th>ÜRÜN</th>
                            <th>FİYAT</th>
                            <th>STOK</th>
                        </tr>
                    </thead>
                    <tbody id="recentProducts"></tbody>
                </table>
            </div>
        </section>

        <section class="panel">
            <h3>Son Siparişler</h3>
            <div id="recentOrders" class="empty-state">
                Henüz sipariş bulunmuyor.
            </div>
        </section>
    `;

    document.getElementById("quickAdd")
        ?.addEventListener("click", () => openModal());

    updateDashboard();
}

// STOK YÖNETİMİ

function renderInventory() {
    pageContent.innerHTML = `
        <div class="welcome">
            <div>
                <span class="eyebrow">ENVANTER</span>
                <h2>Stok Yönetimi</h2>
                <p>Ürünlerinin mevcut stok durumları.</p>
            </div>
        </div>

        <section class="panel">
            <div class="table-wrap">
                <table>
                    <thead>
                        <tr>
                            <th>ÜRÜN</th>
                            <th>KATEGORİ</th>
                            <th>STOK</th>
                            <th>DURUM</th>
                        </tr>
                    </thead>

                    <tbody>
                        ${products.length ? products.map(product => {
                            const stock = Number(product.stock || 0);

                            return `
                                <tr>
                                    <td>${escapeHTML(product.name)}</td>
                                    <td>${escapeHTML(product.category)}</td>
                                    <td>${stock}</td>
                                    <td>
                                        ${stock === 0
                                            ? "Stok tükendi"
                                            : stock <= 5
                                                ? "Az stok"
                                                : "Stokta"
                                        }
                                    </td>
                                </tr>
                            `;
                        }).join("") : `
                            <tr><td colspan="4">Henüz ürün bulunmuyor.</td></tr>
                        `}
                    </tbody>
                </table>
            </div>
        </section>
    `;
}

// SAYFA YÖNETİMİ

const pageNames = {
    dashboard: "Genel Bakış",
    products: "Ürün Yönetimi",
    orders: "Sipariş Yönetimi",
    customers: "Müşteri Yönetimi",
    inventory: "Stok Yönetimi",
    settings: "Sistem Ayarları"
};

function setActivePage(page) {
    currentPage = page;

    document.querySelectorAll(".nav-item[data-page]")
        .forEach(item => {
            item.classList.toggle("active", item.dataset.page === page);
        });

    const title = document.getElementById("pageTitle");
    const breadcrumb = document.getElementById("breadcrumb");

    if (title) title.textContent = pageNames[page] || "Yönetim";

    if (breadcrumb) {
        breadcrumb.textContent =
            (pageNames[page] || "Yönetim").toLocaleUpperCase("tr-TR");
    }

    document.getElementById("sidebar")?.classList.remove("open");
}

function renderPage(page) {
    if (!pageNames[page]) page = "dashboard";

    setActivePage(page);

    if (page === "dashboard") {
        renderDashboard();
        return;
    }

    if (page === "products") {
        pageContent.innerHTML = renderProducts();

        document.getElementById("pageAddProduct")
            ?.addEventListener("click", () => openModal());

        return;
    }

    if (page === "inventory") {
        renderInventory();
        return;
    }

    const descriptions = {
        orders: ["Siparişler", "Sipariş sistemi henüz bağlanmadı."],
        customers: ["Müşteriler", "Müşteri kayıt sistemi henüz bağlanmadı."],
        settings: ["Sistem Ayarları", "Mağaza yapılandırma seçenekleri."]
    };

    const info = descriptions[page];

    pageContent.innerHTML = `
        <div class="welcome">
            <div>
                <span class="eyebrow">3D ATÖLYE</span>
                <h2>${info[0]}</h2>
                <p>${info[1]}</p>
            </div>
        </div>

        <section class="panel">
            <div class="empty-state">
                ${info[1]}
                <br><br>
                Bu bölüm sonraki geliştirme aşamasında tamamlanacak.
            </div>
        </section>
    `;
}

// BUTON OLAYLARI

document.querySelectorAll(".nav-item[data-page]")
    .forEach(button => {
        button.addEventListener("click", () => {
            renderPage(button.dataset.page);
        });
    });

pageContent?.addEventListener("click", event => {
    const editButton = event.target.closest("[data-edit]");
    const deleteButton = event.target.closest("[data-delete]");
    const gotoButton = event.target.closest("[data-goto]");

    if (editButton) {
        openModal(editButton.dataset.edit);
        return;
    }

    if (gotoButton) {
        renderPage(gotoButton.dataset.goto);
        return;
    }

    if (deleteButton) {
        const id = deleteButton.dataset.delete;

        const product = products.find(item => item.id === id);
        if (!product) return;

        if (!confirm(`"${product.name}" ürününü silmek istiyor musun?`)) {
            return;
        }

        const previousProducts = [...products];

        products = products.filter(item => item.id !== id);

        if (!saveProducts()) {
            products = previousProducts;
            return;
        }

        renderPage(currentPage);
        alert("Ürün başarıyla silindi.");
    }
});

// MODAL KONTROLLERİ

document.getElementById("quickAdd")
    ?.addEventListener("click", () => openModal());

document.getElementById("closeModal")
    ?.addEventListener("click", closeModal);

modal?.addEventListener("click", event => {
    if (event.target === modal) closeModal();
});

document.getElementById("menuToggle")
    ?.addEventListener("click", () => {
        document.getElementById("sidebar")?.classList.toggle("open");
    });

// BAŞKA SEKMEDEKİ DEĞİŞİKLİKLER

window.addEventListener("storage", event => {
    if (event.key === STORAGE_KEY) {
        products = loadProducts();
        renderPage(currentPage);
    }
});

// İLK YÜKLEME

renderPage("dashboard");

console.log("3D Atölye profesyonel yönetim paneli hazır.");
