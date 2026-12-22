
const productModal = document.querySelector("#product-modal");
const loginModal = document.querySelector("#login-modal");
const cartDrawer = document.querySelector("#cart-drawer");
const toast = document.querySelector("#toast");
const cartItems = document.querySelector("#cart-items");
const cartCount = document.querySelector("#cart-count");
const cartTotal = document.querySelector("#cart-total");
let activeProduct = null;
let cart = [];

function showToast(message) {
  toast.textContent = message;
  toast.classList.add("show");
  window.setTimeout(() => toast.classList.remove("show"), 2200);
}

function openModal(modal) {
  modal.classList.add("open");
  modal.setAttribute("aria-hidden", "false");
}

function closeModal(modal) {
  modal.classList.remove("open");
  modal.setAttribute("aria-hidden", "true");
}

document.querySelectorAll(".product-open").forEach((button) => {
  button.addEventListener("click", () => {
    const card = button.closest(".product-card");
    activeProduct = { name: card.dataset.name, price: Number(card.dataset.price), image: card.dataset.image, category: card.querySelector(".product-info p").textContent };
    document.querySelector("#modal-image").src = activeProduct.image;
    document.querySelector("#modal-image").alt = activeProduct.name;
    document.querySelector("#modal-category").textContent = activeProduct.category;
    document.querySelector("#modal-name").textContent = activeProduct.name;
    document.querySelector("#modal-price").textContent = `$${activeProduct.price}`;
    openModal(productModal);
  });
});

document.querySelector("#modal-close").addEventListener("click", () => closeModal(productModal));
productModal.querySelector(".modal-backdrop").addEventListener("click", () => closeModal(productModal));

document.querySelector("#modal-add").addEventListener("click", () => {
  cart.push(activeProduct);
  renderCart();
  closeModal(productModal);
  showToast(`${activeProduct.name} added to cart`);
});

function renderCart() {
  const total = cart.reduce((sum, item) => sum + item.price, 0);
  cartCount.textContent = cart.length;
  cartTotal.textContent = `$${total}`;
  document.querySelector("#dashboard-cart-count").textContent = cart.length;
  document.querySelector("#dashboard-cart-total").textContent = `$${total}`;
  if (!cart.length) {
    cartItems.innerHTML = '<p class="empty-cart">Your cart is empty.</p>';
    return;
  }
  cartItems.innerHTML = cart.map((item, index) => `<div class="cart-line"><img src="${item.image}" alt="${item.name}"><div><h3>${item.name}</h3><p>$${item.price}</p></div><button type="button" data-remove="${index}" aria-label="Remove ${item.name}">&times;</button></div>`).join("");
  cartItems.querySelectorAll("[data-remove]").forEach((button) => button.addEventListener("click", () => {
    cart.splice(Number(button.dataset.remove), 1);
    renderCart();
  }));
}

document.querySelector("#cart-button").addEventListener("click", () => { cartDrawer.classList.add("open"); cartDrawer.setAttribute("aria-hidden", "false"); });
document.querySelector("#cart-close").addEventListener("click", () => { cartDrawer.classList.remove("open"); cartDrawer.setAttribute("aria-hidden", "true"); });

const shopView = document.querySelector("#shop-view");
const dashboardView = document.querySelector("#dashboard-view");
const shopButton = document.querySelector("#shop-button");
const dashboardButton = document.querySelector("#dashboard-button");

function showShop() {
  shopView.style.display = "block";
  dashboardView.classList.remove("active");
  shopButton.classList.add("active");
  dashboardButton.classList.remove("active");
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function showDashboard() {
  shopView.style.display = "none";
  dashboardView.classList.add("active");
  shopButton.classList.remove("active");
  dashboardButton.classList.add("active");
  window.scrollTo({ top: 0, behavior: "smooth" });
}

shopButton.addEventListener("click", showShop);
dashboardButton.addEventListener("click", showDashboard);
document.querySelector("#dashboard-shop-button").addEventListener("click", showShop);

document.querySelector("#sign-in-button").addEventListener("click", () => openModal(loginModal));
document.querySelector("#login-close").addEventListener("click", () => closeModal(loginModal));
loginModal.querySelector(".modal-backdrop").addEventListener("click", () => closeModal(loginModal));

document.querySelector("#toggle-password").addEventListener("click", () => {
  const password = document.querySelector("#password");
  const show = password.type === "password";
  password.type = show ? "text" : "password";
  document.querySelector("#toggle-password").textContent = show ? "Hide" : "Show";
});

document.querySelector("#login-form").addEventListener("submit", (event) => {
  event.preventDefault();
  closeModal(loginModal);
  showToast("Signed in successfully");
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    closeModal(productModal);
    closeModal(loginModal);
    cartDrawer.classList.remove("open");
  }
});

document.querySelector("#modal-add").addEventListener("click", () => {
  if (!activeProduct) return;

  cart = [{ ...activeProduct }];

  renderCart();
  closeModal(productModal);
  showToast(`${activeProduct.name} added to cart`);
});