
const productModal = document.querySelector("#product-modal");
const loginModal = document.querySelector("#login-modal");
const cartDrawer = document.querySelector("#cart-drawer");
const toast = document.querySelector("#toast");
const cartItems = document.querySelector("#cart-items");
const cartCount = document.querySelector("#cart-count");
const cartTotal = document.querySelector("#cart-total");
let activeProduct = null;
let cart = JSON.parse(localStorage.getItem("quickcart-cart") || "[]");
let inventory = JSON.parse(localStorage.getItem("quickcart-stock") || "{}");
const isDashboardPage = window.location.pathname.endsWith("dashboard.html");
const isLoggedIn = sessionStorage.getItem("quickcart-session") === "active";
let redirectToDashboardAfterLogin = false;
let checkoutPending = false;
const USD_TO_PHP = 2;
const DEFAULT_PRODUCT_STOCK = 20;

if (isDashboardPage && !isLoggedIn) {
  window.location.replace("index.html");
}

function formatPHP(usdAmount) {
  const pesoAmount = usdAmount * USD_TO_PHP;
  return new Intl.NumberFormat("en-PH", {
    style: "currency",
    currency: "PHP",
    maximumFractionDigits: 0
  }).format(pesoAmount);
}

function formatExistingPrices() {
  document.querySelectorAll(".product-info strong").forEach((price) => {
    const card = price.closest(".product-card");
    if (card?.dataset.name === "Laptop") {
      price.textContent = "₱5,798";
      return;
    }
    const usdAmount = Number(price.textContent.replace(/[^0-9.]/g, ""));
    if (usdAmount) price.textContent = formatPHP(usdAmount);
  });
  document.querySelectorAll(".order-row strong").forEach((price) => {
    const value = price.textContent.trim();
    if (/^\$/.test(value)) {
      price.textContent = formatPHP(Number(value.replace(/[^0-9.]/g, "")));
    }
  });
}

formatExistingPrices();

function saveInventory() {
  localStorage.setItem("quickcart-stock", JSON.stringify(inventory));
}

function renderInventory() {
  document.querySelectorAll(".product-card").forEach((card) => {
    const remaining = inventory[card.dataset.name] || 0;
    let stockLabel = card.querySelector(".stock-count");
    if (!stockLabel) {
      stockLabel = document.createElement("p");
      stockLabel.className = "stock-count";
      stockLabel.setAttribute("aria-live", "polite");
      card.querySelector(".product-info > div").append(stockLabel);
    }
    stockLabel.textContent = remaining === 1 ? "1 left in stock" : `${remaining} left in stock`;
    stockLabel.classList.toggle("out-of-stock", remaining === 0);
  });

  if (activeProduct) {
    const remaining = inventory[activeProduct.name] || 0;
    const modalStock = document.querySelector("#modal-stock");
    if (modalStock) {
      modalStock.textContent = remaining === 1 ? "1 left in stock" : `${remaining} left in stock`;
      modalStock.classList.toggle("out-of-stock", remaining === 0);
    }
    const addButton = document.querySelector("#modal-add");
    if (addButton) addButton.disabled = remaining === 0;
  }
}

document.querySelectorAll(".product-card").forEach((card) => {
  const name = card.dataset.name;
  if (!Object.prototype.hasOwnProperty.call(inventory, name)) {
    const alreadyInCart = cart.filter((item) => item.name === name).length;
    inventory[name] = Math.max(0, DEFAULT_PRODUCT_STOCK - alreadyInCart);
  }
});
saveInventory();
renderInventory();

let selectedCategory = "All";

function filterProducts() {
  const searchText = document.querySelector("#product-search")?.value.trim().toLowerCase() || "";
  document.querySelectorAll(".product-card").forEach((card) => {
    const matchesCategory = selectedCategory === "All" || card.dataset.category === selectedCategory;
    const name = card.dataset.name.toLowerCase();
    const category = card.dataset.category.toLowerCase();
    const matchesSearch = !searchText || name.includes(searchText) || category.includes(searchText);
    card.classList.toggle("hidden", !matchesCategory || !matchesSearch);
  });
}

document.querySelectorAll(".category-filter").forEach((button) => {
  button.addEventListener("click", () => {
    selectedCategory = button.dataset.category;
    document.querySelectorAll(".category-filter").forEach((filter) => filter.classList.remove("active"));
    button.classList.add("active");
    filterProducts();
  });
});

document.querySelector("#product-search")?.addEventListener("input", filterProducts);

function showToast(message) {
  toast.textContent = message;
  toast.classList.add("show");
  window.setTimeout(() => toast.classList.remove("show"), 2200);
}

function openModal(modal) {
  if (!modal) return;
  modal.classList.add("open");
  modal.setAttribute("aria-hidden", "false");
}

function closeModal(modal) {
  if (!modal) return;
  modal.classList.remove("open");
  modal.setAttribute("aria-hidden", "true");
}

document.querySelectorAll(".product-open").forEach((button) => {
  button.addEventListener("click", () => {
    const card = button.closest(".product-card");
    activeProduct = { name: card.dataset.name, price: Number(card.dataset.price), image: card.dataset.image, category: card.querySelector(".product-info p").textContent };
    renderInventory();
    document.querySelector("#modal-image").src = activeProduct.image;
    document.querySelector("#modal-image").alt = activeProduct.name;
    document.querySelector("#modal-category").textContent = activeProduct.category;
    document.querySelector("#modal-name").textContent = activeProduct.name;
    document.querySelector("#modal-price").textContent = formatPHP(activeProduct.price);
    const modalNikeLogo = document.querySelector("#modal-nike-logo");
    modalNikeLogo.hidden = activeProduct.name !== "Nike T-shirt";
    modalNikeLogo.style.opacity = "1";
    modalNikeLogo.style.visibility = "visible";
    openModal(productModal);
  });
});

document.querySelector("#modal-close")?.addEventListener("click", () => closeModal(productModal));
productModal?.querySelector(".modal-backdrop")?.addEventListener("click", () => closeModal(productModal));

document.querySelector("#modal-add")?.addEventListener("click", () => {
  if (!activeProduct) return;

  if ((inventory[activeProduct.name] || 0) <= 0) {
    showToast("This item is out of stock");
    return;
  }

  inventory[activeProduct.name] -= 1;
  saveInventory();
  cart.push(activeProduct);
  localStorage.setItem("quickcart-cart", JSON.stringify(cart));
  renderInventory();
  renderCart();
  closeModal(productModal);
  showToast(`${activeProduct.name} is on your cart`);
});

function renderCart() {
  const total = cart.reduce((sum, item) => sum + item.price, 0);
  cartCount.textContent = cart.length;
  cartTotal.textContent = formatPHP(total);
  if (document.querySelector("#dashboard-cart-count")) document.querySelector("#dashboard-cart-count").textContent = cart.length;
  if (document.querySelector("#dashboard-cart-total")) document.querySelector("#dashboard-cart-total").textContent = formatPHP(total);
  if (!cart.length) {
    cartItems.innerHTML = '<p class="empty-cart">Your cart is empty.</p>';
    return;
  }
  cartItems.innerHTML = cart.map((item, index) => `<div class="cart-line"><img src="${item.image}" alt="${item.name}"><div><h3>${item.name}</h3><p>${formatPHP(item.price)}</p></div><button type="button" data-remove="${index}" aria-label="Remove ${item.name}">&times;</button></div>`).join("");
  cartItems.querySelectorAll("[data-remove]").forEach((button) => button.addEventListener("click", () => {
    const [removedItem] = cart.splice(Number(button.dataset.remove), 1);
    inventory[removedItem.name] = (inventory[removedItem.name] || 0) + 1;
    saveInventory();
    localStorage.setItem("quickcart-cart", JSON.stringify(cart));
    renderInventory();
    renderCart();
  }));
}

document.querySelector("#cart-button").addEventListener("click", () => { cartDrawer.classList.add("open"); cartDrawer.setAttribute("aria-hidden", "false"); });
document.querySelector("#cart-close").addEventListener("click", () => { cartDrawer.classList.remove("open"); cartDrawer.setAttribute("aria-hidden", "true"); });

function completeCheckout() {
  if (!cart.length) {
    showToast("Your cart is empty");
    return;
  }

  const existingOrders = JSON.parse(localStorage.getItem("quickcart-orders") || "[]");
  localStorage.setItem("quickcart-orders", JSON.stringify([...existingOrders, ...cart]));
  cart = [];
  localStorage.setItem("quickcart-cart", JSON.stringify(cart));
  renderCart();
  renderOrderedProducts();
  cartDrawer.classList.remove("open");
  cartDrawer.setAttribute("aria-hidden", "true");
  showToast("Thank you for your order! Your order is now ready for delivery");
}

document.querySelector(".drawer-footer button")?.addEventListener("click", () => {
  if (!cart.length) {
    showToast("Your cart is empty");
    return;
  }

  if (sessionStorage.getItem("quickcart-session") !== "active") {
    checkoutPending = true;
    cartDrawer.classList.remove("open");
    cartDrawer.setAttribute("aria-hidden", "true");
    showToast("Sign in to complete your checkout");
    openModal(loginModal);
    return;
  }

  completeCheckout();
});

renderCart();

const dashboardTabs = document.querySelectorAll("[data-dashboard-tab]");
const dashboardOverview = document.querySelector("#dashboard-overview");
const dashboardOrders = document.querySelector("#dashboard-orders");
const orderedProducts = document.querySelector("#ordered-products");

function renderOrderedProducts() {
  if (!orderedProducts) return;
  const orders = JSON.parse(localStorage.getItem("quickcart-orders") || "[]");
  if (!orders.length) {
    orderedProducts.innerHTML = '<p class="empty-cart">You have no orders yet.</p>';
    return;
  }
  orderedProducts.innerHTML = orders.map((item, index) => `
    <div class="ordered-row">
      <img src="${item.image}" alt="${item.name}">
      <div><strong>#QC-${String(index + 1050).padStart(4, "0")}</strong><h3>${item.name}</h3><p>Qty: 1</p></div>
      <span class="order-status shipped">Processing</span>
      <strong>${formatPHP(item.price)}</strong>
    </div>`).join("");
}

function showDashboardTab(tabName) {
  document.querySelectorAll(".dashboard-tab").forEach((tab) => tab.classList.toggle("active", tab.dataset.dashboardTab === tabName));
  if (dashboardOverview) dashboardOverview.hidden = tabName !== "overview";
  if (dashboardOrders) dashboardOrders.hidden = tabName !== "orders";
  if (tabName === "orders") renderOrderedProducts();
}

dashboardTabs.forEach((tab) => {
  tab.addEventListener("click", () => showDashboardTab(tab.dataset.dashboardTab));
});

const accountMenuModal = document.querySelector("#account-menu-modal");

document.querySelector("[data-my-account]")?.addEventListener("click", (event) => {
  event.currentTarget.classList.add("active");
  document.querySelectorAll(".dashboard-tab").forEach((tab) => {
    if (tab !== event.currentTarget) tab.classList.remove("active");
  });
  const account = JSON.parse(localStorage.getItem("quickcart-account") || "null");
  document.querySelector("#account-menu-email").textContent = account?.email || "Thank you for shopping and have a nice day.";
  openModal(accountMenuModal);
});

document.querySelector("#account-menu-close")?.addEventListener("click", () => closeModal(accountMenuModal));
accountMenuModal?.querySelector(".modal-backdrop")?.addEventListener("click", () => closeModal(accountMenuModal));

document.querySelector("#continue-shopping-button")?.addEventListener("click", () => {
  closeModal(accountMenuModal);
  window.location.href = "index.html#featured";
});

document.querySelector("#logout-button")?.addEventListener("click", () => {
  closeModal(accountMenuModal);
  sessionStorage.removeItem("quickcart-session");
  const signInButton = document.querySelector("#sign-in-button");
  if (signInButton) signInButton.textContent = "Sign in";
  if (isDashboardPage) {
    window.location.replace("index.html");
    return;
  }
  showToast("You have been logged out");
});

document.querySelector("[data-open-orders]")?.addEventListener("click", () => showDashboardTab("orders"));

renderOrderedProducts();

const signInButton = document.querySelector("#sign-in-button");
if (signInButton && isLoggedIn) signInButton.textContent = "My account";
signInButton?.addEventListener("click", () => {
  if (sessionStorage.getItem("quickcart-session") === "active") {
    const account = JSON.parse(localStorage.getItem("quickcart-account") || "null");
    document.querySelector("#account-menu-email").textContent = account?.email || "Thank you for shopping and have a nice day.";
    openModal(accountMenuModal);
    return;
  }
  openModal(loginModal);
});

document.querySelectorAll('a[href="dashboard.html"]').forEach((link) => {
  link.addEventListener("click", (event) => {
    if (sessionStorage.getItem("quickcart-session") === "active") return;
    event.preventDefault();
    redirectToDashboardAfterLogin = true;
    openModal(loginModal);
  });
});

document.querySelector("#login-close").addEventListener("click", () => {
  checkoutPending = false;
  closeModal(loginModal);
});
loginModal?.querySelector(".modal-backdrop")?.addEventListener("click", () => {
  checkoutPending = false;
  closeModal(loginModal);
});

const createAccountModal = document.querySelector("#create-account-modal");
const createAccountForm = document.querySelector("#create-account-form");

document.querySelector("#create-account-link")?.addEventListener("click", (event) => {
  event.preventDefault();
  closeModal(loginModal);
  openModal(createAccountModal);
});

document.querySelector("#create-account-close")?.addEventListener("click", () => closeModal(createAccountModal));
createAccountModal?.querySelector(".modal-backdrop")?.addEventListener("click", () => closeModal(createAccountModal));

createAccountForm?.addEventListener("submit", (event) => {
  event.preventDefault();
  const name = document.querySelector("#create-name").value.trim();
  const email = document.querySelector("#create-email").value.trim().toLowerCase();
  const password = document.querySelector("#create-password").value;
  const confirmation = document.querySelector("#confirm-password").value;
  const error = document.querySelector("#account-error");

  if (password !== confirmation) {
    error.textContent = "Passwords do not match.";
    return;
  }

  localStorage.setItem("quickcart-account", JSON.stringify({ name, email, password }));
  closeModal(createAccountModal);
  showToast("Account created successfully");
  createAccountForm.reset();
});

document.querySelector("#toggle-password").addEventListener("click", () => {
  const password = document.querySelector("#password");
  const show = password.type === "password";
  password.type = show ? "text" : "password";
  document.querySelector("#toggle-password").textContent = show ? "Hide" : "Show";
});

document.querySelector("#login-form")?.addEventListener("submit", (event) => {
  event.preventDefault();
  const email = document.querySelector("#email").value.trim().toLowerCase();
  const password = document.querySelector("#password").value;
  const account = JSON.parse(localStorage.getItem("quickcart-account") || "null");

  if (!account) {
    showToast("Create an account first. This Gmail or email has not been registered.");
    return;
  }

  if (email !== account.email || password !== account.password) {
    showToast("Email or password is incorrect");
    return;
  }

  sessionStorage.setItem("quickcart-session", "active");
  if (signInButton) signInButton.textContent = "My account";
  closeModal(loginModal);
  if (checkoutPending) {
    checkoutPending = false;
    completeCheckout();
    return;
  }
  showToast("Signed in successfully. Choose a product you like.");
  if (redirectToDashboardAfterLogin) {
    window.location.href = "dashboard.html";
    return;
  }
  if (productModal?.classList.contains("open")) return;
  window.setTimeout(() => {
    if (isDashboardPage) {
      window.location.href = "index.html#featured";
    } else {
      document.querySelector("#featured")?.scrollIntoView({ behavior: "smooth" });
    }
  }, 900);
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    checkoutPending = false;
    closeModal(productModal);
    closeModal(loginModal);
    closeModal(createAccountModal);
    closeModal(accountMenuModal);
    cartDrawer.classList.remove("open");
  }
});