console.log("🟢 1. Skrypt TaVirol załadowany pomyślnie!");

// НАЛАШТУВАННЯ SUPABASE
const SUPABASE_URL = "https://jrbpjwamytuxllupeoks.supabase.co";
const SUPABASE_ANON_KEY = "sb_publishable_ZevFHz-7fo1t4Q9ibOl1YQ_3hRRaIAK";

var supabase = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

// Глобальні змінні стану
let cart = [];
let allProducts = [];
let currentCategory = "all";
let currentSubcategory = "all";

// Словник гарних назв підкатегорій для клієнтів
const subcategoryLabels = {
    philadelphia: "🧀 Rolki Philadelphia",
    sezam: "🌾 Rolki Sezamowe",
    california: "🦀 Rolki Kalifornia",
    serowe: "🧀 Serowe Rolki",
    futo: "🍙 Futo Rolki",
    maki: "🥢 Maki Rolki",
    black: "🖤 Black Rolki"
};

// Список підкатегорій, які належать виключно до категорії "sushi"
const sushiSubcategories = ["philadelphia", "sezam", "california", "serowe", "futo", "maki", "black"];

// DOM елементи
const cartBox = document.querySelector(".cart");
const cartPopup = document.querySelector(".cart-popup");
const menuBtn = document.querySelector(".menu-btn");
const mobileMenu = document.querySelector(".mobile-menu");
const overlay = document.querySelector(".overlay");
const cartItems = document.querySelector(".cart-items");
const cartTotal = document.querySelector(".cart-total strong");

// 1. ЗАВАНТАЖЕННЯ ТОВАРІВ З БАЗИ
async function loadProducts() {
    console.log("🟢 2. Rozpoczynam ładowanie produktów z Supabase...");
    const { data: products, error } = await supabase
        .from('products')
        .select('*');

    if (error) {
        console.error("🔴 BŁĄD SUPABASE:", error);
        const menuGrid = document.getElementById("menu-grid");
        if (menuGrid) {
            menuGrid.innerHTML = `<p style="text-align: center; color: red;">Nie udało się załadować menu. Spróbuj później.</p>`;
        }
        return;
    }

    allProducts = products;
    console.log("🟢 3. Produkty pomyślnie pobrane! Ilość w bazie:", allProducts.length);
    
    renderProducts(allProducts);
    setupUnifiedFiltering();
}

// 2. ВІДОБРАЖЕННЯ КАРТОК СТРАВ
function renderProducts(productsList) {
    const menuGrid = document.getElementById("menu-grid");
    if (!menuGrid) {
        console.error("🔴 BŁĄD DOM: Nie znaleziono elementu #menu-grid!");
        return;
    }
    menuGrid.innerHTML = "";

    if (productsList.length === 0) {
        menuGrid.innerHTML = `<p style="text-align: center; color: #777; width: 100%; grid-column: 1/-1; padding: 40px 0;">Menu w tej sekcji jest obecnie puste.</p>`;
        return;
    }

    productsList.forEach(product => {
        const imageUrl = product.image_url && product.image_url !== "undefined" 
            ? product.image_url 
            : 'https://images.unsplash.com/photo-1579871494447-9811cf80d66c?auto=format&fit=crop&w=600&q=80';

        menuGrid.innerHTML += `
        <div class="card" data-category="${product.category}" data-subcategory="${product.subcategory || ''}">
            <img src="${imageUrl}" alt="${product.name}">
            <div class="card-content">
                <h3 class="product-name">${product.name}</h3>
                <p>${product.description}</p>
                <span class="product-price">${product.price} zł</span>
                <button class="buy-btn" data-name="${product.name}" data-price="${product.price}">Dodaj do koszyka</button>
            </div>
        </div>
        `;
    });

    setupBuyButtons();
}

// 3. НАЛАШТУВАННЯ ДВОЯРУСНОЇ ФІЛЬТРАЦІЇ
function setupUnifiedFiltering() {
    const mainButtons = document.querySelectorAll("#main-categories button");
    console.log("🟢 4. Podpięto przyciski kategorii głównych. Ilość przycisków:", mainButtons.length);

    mainButtons.forEach(btn => {
        btn.addEventListener("click", () => {
            mainButtons.forEach(b => b.classList.remove("active"));
            btn.classList.add("active");

            currentCategory = btn.getAttribute("data-filter");
            currentSubcategory = "all"; // Скидаємо підкатегорію

            console.log("🔵 KLIKNIĘTO KATEGORIĘ:", currentCategory);

            toggleSubcategoriesBar(currentCategory);
            filterAndRender();
        });
    });
}

function toggleSubcategoriesBar(category) {
    const subContainer = document.getElementById("sub-categories");
    if (!subContainer) {
        console.error("🔴 BŁĄD DOM: Nie znaleziono elementu #sub-categories!");
        return;
    }

    if (category !== "sushi") {
        console.log("⚡ Chowanie paska podkategorii (wybrano kategoria inna niż sushi)");
        subContainer.style.display = "none";
        subContainer.innerHTML = "";
        return;
    }

    console.log("⚡ Pokazywanie paska podkategorii dla SUSHI");
    subContainer.style.display = "flex";
    subContainer.innerHTML = `<button class="active" data-sub="all">Pokaż wszystko</button>`;

    sushiSubcategories.forEach(subKey => {
        const label = subcategoryLabels[subKey] || subKey;
        subContainer.innerHTML += `<button data-sub="${subKey}">${label}</button>`;
    });

    const subButtons = subContainer.querySelectorAll("button");
    subButtons.forEach(btn => {
        btn.addEventListener("click", () => {
            subButtons.forEach(b => b.classList.remove("active"));
            btn.classList.add("active");

            currentSubcategory = btn.getAttribute("data-sub");
            console.log("🟣 Kliknięto podkategorię sushi:", currentSubcategory);
            filterAndRender();
        });
    });
}

function filterAndRender() {
    let filtered = allProducts;

    if (currentCategory !== "all") {
        filtered = filtered.filter(p => p.category === currentCategory);
    }

    if (currentCategory === "sushi" && currentSubcategory !== "all") {
        filtered = filtered.filter(p => p.subcategory === currentSubcategory);
    }

    console.log(`🔍 Filtrowanie zakończone. Pokazuję ${filtered.length} produktów.`);
    renderProducts(filtered);
}

// 4. БЕЗПЕЧНА ВІДПРАВКА В TELEGRAM (Пряма інтеграція)
async function sendToTelegram(message) {
    try {
        const botToken = "8855134124:AAGTYYde1lGLy1yV6eFtHlZ2l0MCmi-8Tvg";
        const chatId = "5735338032";
        const url = `https://api.telegram.org/bot${botToken}/sendMessage`;

        const response = await fetch(url, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                chat_id: chatId,
                text: message,
                parse_mode: "HTML"
            })
        });
        
        const result = await response.json();
        return result.ok;
    } catch (error) {
        console.error("Error sending message to Telegram:", error);
        return false;
    }
}

// 5. ЛОГІКА КОШИКА
window.changeQuantity = function (name, change) {
    const item = cart.find(product => product.name === name);
    if (!item) return;

    item.quantity += change;

    if (item.quantity <= 0) {
        cart = cart.filter(product => product.name !== name);
    }
    updateCart();
};

window.removeItem = function (name) {
    cart = cart.filter(product => product.name !== name);
    updateCart();
};

function setupBuyButtons() {
    const buyButtons = document.querySelectorAll(".buy-btn");
    
    buyButtons.forEach(button => {
        button.addEventListener("click", () => {
            const cardElement = button.closest(".card");
            const productName = button.getAttribute("data-name") || cardElement?.querySelector(".product-name")?.innerText;
            
            let productPrice = Number(button.getAttribute("data-price"));
            if (isNaN(productPrice) || !productPrice) {
                const priceText = cardElement?.querySelector(".product-price")?.innerText || "0";
                productPrice = Number(priceText.replace(/[^\d.,]/g, "").replace(",", "."));
            }

            if (!productName) return;

            const existingProduct = cart.find(item => item.name === productName);

            if (existingProduct) {
                existingProduct.quantity++;
            } else {
                cart.push({
                    name: productName,
                    price: productPrice,
                    quantity: 1
                });
            }

            button.innerText = "Dodano! ✓";
            button.style.background = "#28a745";
            setTimeout(() => {
                button.innerText = "Dodaj do koszyka";
                button.style.background = "#e30613";
            }, 1000);

            updateCart();
        });
    });
}

if (cartBox && cartPopup) {
    cartBox.addEventListener("click", (e) => {
        e.stopPropagation();
        const isVisible = window.getComputedStyle(cartPopup).display === "block";
        cartPopup.style.display = isVisible ? "none" : "block";
    });
}

document.addEventListener("click", (e) => {
    if (cartPopup && cartBox && window.getComputedStyle(cartPopup).display === "block") {
        if (!cartPopup.contains(e.target) && !cartBox.contains(e.target)) {
            cartPopup.style.display = "none";
        }
    }
});

function updateCart() {
    let cartCount = 0;
    let total = 0;

    if (!cartItems) return;
    cartItems.innerHTML = "";

    const checkoutFormCart = document.querySelector(".checkout-form-cart");

    if (cart.length === 0) {
        cartItems.innerHTML = `<p style="text-align:center; color:#777; padding: 20px 0;">Twój koszyk jest pusty</p>`;
        if (checkoutFormCart) checkoutFormCart.style.display = "none";
    } else {
        if (checkoutFormCart) checkoutFormCart.style.display = "block";
        cart.forEach(item => {
            cartCount += item.quantity;
            total += item.price * item.quantity;

            cartItems.innerHTML += `
            <div class="cart-item">
                <div class="cart-info">
                    <p>${item.name}</p>
                    <strong>${item.price} zł</strong>
                </div>
                <div class="cart-controls">
                    <button onclick="changeQuantity('${item.name}', -1)">−</button>
                    <span>${item.quantity}</span>
                    <button onclick="changeQuantity('${item.name}', 1)">+</button>
                    <button class="remove-btn" onclick="removeItem('${item.name}')">🗑️</button>
                </div>
            </div>
            `;
        });
    }

    if (cartBox) {
        cartBox.innerHTML = `🛒 <span class="cart-count">${cartCount}</span>`;
    }
    if (cartTotal) {
        cartTotal.innerText = `${total.toFixed(2)} zł`;
    }
}

// МЕНЮ ДЛЯ МОБІЛЬНИХ
if (menuBtn && mobileMenu && overlay) {
    menuBtn.addEventListener("click", () => {
        mobileMenu.classList.toggle("active");
        overlay.classList.toggle("active");
    });

    overlay.addEventListener("click", () => {
        mobileMenu.classList.remove("active");
        overlay.classList.remove("active");
    });
}

const mobileLinks = document.querySelectorAll(".mobile-menu a");
mobileLinks.forEach(link => {
    link.addEventListener("click", () => {
        if (mobileMenu && overlay) {
            mobileMenu.classList.remove("active");
            overlay.classList.remove("active");
        }
    });
});

// НАДСИЛАННЯ ФОРМИ ЗВОРОТНОГО ЗВ'ЯЗКУ
const contactForm = document.getElementById("call-back-form");
if (contactForm) {
    contactForm.addEventListener("submit", async (e) => {
        e.preventDefault();
        
        const nameInput = contactForm.querySelector('input[placeholder="Twoje imię"]');
        const phoneInput = contactForm.querySelector('input[placeholder="Numer telefonu"]');
        const msgInput = contactForm.querySelector('textarea');

        const name = nameInput ? nameInput.value : "Nieznane";
        const phone = phoneInput ? phoneInput.value : "Brak telefonu";
        const msg = msgInput ? msgInput.value : "Brak wiadomości";

        const telegramText = `
<b>📞 Prośba o kontakt!</b>
<b>Imię:</b> ${name}
<b>Telefon:</b> ${phone}
<b>Wiadomość:</b> ${msg}
        `;

        const submitBtn = contactForm.querySelector('button[type="submit"]');
        if (submitBtn) {
            submitBtn.disabled = true;
            submitBtn.innerText = "Wysyłanie...";
        }

        const success = await sendToTelegram(telegramText);

        if (success) {
            alert("Dziękujemy! Skontaktujemy się z Tobą telefonicznie w ciągu 5 minut.");
            contactForm.reset();
        } else {
            alert("Coś poszło nie tak. Spróbuj ponownie.");
        }
        
        if (submitBtn) {
            submitBtn.disabled = false;
            submitBtn.innerText = "Wyślij";
        }
    });
}

// НАДСИЛАННЯ ЗАМОВЛЕННЯ З КОШИКА
const submitOrderBtn = document.getElementById("submit-order-btn");
if (submitOrderBtn) {
    submitOrderBtn.addEventListener("click", async () => {
        const deliveryTypeSelect = document.getElementById("cart-delivery-type");
        const addressInput = document.getElementById("cart-address");
        const phoneInput = document.getElementById("cart-phone");
        const personsInput = document.getElementById("cart-persons");
        const timeInput = document.getElementById("cart-time");

        const deliveryType = deliveryTypeSelect ? deliveryTypeSelect.value : "dostawa";
        const address = addressInput ? addressInput.value.trim() : "";
        const phone = phoneInput ? phoneInput.value.trim() : "";
        const persons = personsInput ? personsInput.value.trim() : "1";
        const time = timeInput ? timeInput.value.trim() : "ASAP";

        if (!phone) {
            alert("Proszę podać numer telefonu!");
            return;
        }

        if (deliveryType === "dostawa" && !address) {
            alert("Proszę podać adres dostawy!");
            return;
        }

        if (!persons || Number(persons) < 1) {
            alert("Proszę podać prawidłową liczbę osób!");
            return;
        }

        if (!time) {
            alert("Proszę podać godzinę dostawy!");
            return;
        }

        let orderDetails = "";
        let total = 0;

        cart.forEach(item => {
            orderDetails += `• <b>${item.name}</b> x${item.quantity} - ${(item.price * item.quantity).toFixed(2)} zł\n`;
            total += item.price * item.quantity;
        });

        const deliveryText = deliveryType === "dostawa" 
            ? `🛵 <b>Dostawa na adres:</b> ${address}` 
            : `🥡 <b>Odbiór osobisty (Samowywóz)</b>`;

        const telegramText = `
<b>🍣 NOWE ZAMÓWIENIE!</b>
━━━━━━━━━━━━━━━━━━
📞 <b>Telefon:</b> ${phone}
${deliveryText}
👤 <b>Liczba osób:</b> ${persons}
🕒 <b>Na godzinę:</b> ${time}
━━━━━━━━━━━━━━━━━━
<b>Zamówione pozycje:</b>
${orderDetails}
━━━━━━━━━━━━━━━━━━
💰 <b>Razem do zapłaty:</b> <b>${total.toFixed(2)} zł</b>
        `;

        submitOrderBtn.disabled = true;
        submitOrderBtn.innerText = "Wysyłanie...";

        const success = await sendToTelegram(telegramText);

        if (success) {
            alert("Dziękujemy! Twoje zamówienie zostało wysłane i jest w trakcie realizacji.");

            cart = [];
            updateCart();

            if (phoneInput) phoneInput.value = "";
            if (addressInput) addressInput.value = "";
            if (personsInput) personsInput.value = "1";
            if (timeInput) timeInput.value = "";

            if (cartPopup) cartPopup.style.display = "none";
        } else {
            alert("Coś poszło nie tak. Spróbuj ponownie.");
        }

        submitOrderBtn.disabled = false;
        submitOrderBtn.innerText = "Wyślij zamówienie";
    });
}

document.addEventListener("DOMContentLoaded", loadProducts);