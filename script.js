
const productModal = document.querySelector("#product-modal");
const loginModal = document.querySelector("#login-modal");
const cartDrawer = document.querySelector("#cart-drawer");
const toast = document.querySelector("#toast");
const cartItems = document.querySelector("#cart-items");
const cartCount = document.querySelector("#cart-count");
const cartTotal = document.querySelector("#cart-total");
let activeProduct = null;
let cart = JSON.parse(localStorage.getItem("quickcart-cart") || "[]");

document.querySelectorAll(".category-filter").forEach((button) => {
  button.addEventListener("click", () => {
    const selectedCategory = button.dataset.category;
    document.querySelectorAll(".category-filter").forEach((filter) => filter.classList.remove("active"));
    button.classList.add("active");
    document.querySelectorAll(".product-card").forEach((card) => {
      card.classList.toggle("hidden", selectedCategory !== "All" && card.dataset.category !== selectedCategory);
    });
  });
});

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
    document.querySelector("#modal-image").src = activeProduct.image;
    document.querySelector("#modal-image").alt = activeProduct.name;
    document.querySelector("#modal-category").textContent = activeProduct.category;
    document.querySelector("#modal-name").textContent = activeProduct.name;
    document.querySelector("#modal-price").textContent = `$${activeProduct.price}`;
    openModal(productModal);
  });
});

document.querySelector("#modal-close")?.addEventListener("click", () => closeModal(productModal));
productModal?.querySelector(".modal-backdrop")?.addEventListener("click", () => closeModal(productModal));

document.querySelector("#modal-add")?.addEventListener("click", () => {
  cart.push(activeProduct);
  localStorage.setItem("quickcart-cart", JSON.stringify(cart));
  renderCart();
  closeModal(productModal);
  showToast(`${activeProduct.name} added to cart`);
});

function renderCart() {
  const total = cart.reduce((sum, item) => sum + item.price, 0);
  cartCount.textContent = cart.length;
  cartTotal.textContent = `$${total}`;
  if (document.querySelector("#dashboard-cart-count")) document.querySelector("#dashboard-cart-count").textContent = cart.length;
  if (document.querySelector("#dashboard-cart-total")) document.querySelector("#dashboard-cart-total").textContent = `$${total}`;
  if (!cart.length) {
    cartItems.innerHTML = '<p class="empty-cart">Your cart is empty.</p>';
    return;
  }
  cartItems.innerHTML = cart.map((item, index) => `<div class="cart-line"><img src="${item.image}" alt="${item.name}"><div><h3>${item.name}</h3><p>$${item.price}</p></div><button type="button" data-remove="${index}" aria-label="Remove ${item.name}">&times;</button></div>`).join("");
  cartItems.querySelectorAll("[data-remove]").forEach((button) => button.addEventListener("click", () => {
    cart.splice(Number(button.dataset.remove), 1);
    localStorage.setItem("quickcart-cart", JSON.stringify(cart));
    renderCart();
  }));
}

document.querySelector("#cart-button").addEventListener("click", () => { cartDrawer.classList.add("open"); cartDrawer.setAttribute("aria-hidden", "false"); });
document.querySelector("#cart-close").addEventListener("click", () => { cartDrawer.classList.remove("open"); cartDrawer.setAttribute("aria-hidden", "true"); });

renderCart();

document.querySelector("#sign-in-button").addEventListener("click", () => openModal(loginModal));
document.querySelector("#login-close").addEventListener("click", () => closeModal(loginModal));
loginModal?.querySelector(".modal-backdrop")?.addEventListener("click", () => closeModal(loginModal));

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

  if (account && (email !== account.email || password !== account.password)) {
    showToast("Email or password is incorrect");
    return;
  }

  closeModal(loginModal);
  showToast(account ? `Welcome back, ${account.name}` : "Signed in successfully");
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    closeModal(productModal);
    closeModal(loginModal);
    closeModal(createAccountModal);
    cartDrawer.classList.remove("open");
  }
});