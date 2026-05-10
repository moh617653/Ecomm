const products = [
  {
    id: "atlas-pack",
    name: "Atlas Day Pack",
    category: "carry",
    label: "Carry",
    price: 84,
    color: "#2a3138",
    shape: "tall"
  },
  {
    id: "desk-pad",
    name: "Modular Desk Pad",
    category: "desk",
    label: "Desk",
    price: 38,
    color: "#d8644a",
    shape: ""
  },
  {
    id: "steel-bottle",
    name: "Trail Steel Bottle",
    category: "travel",
    label: "Travel",
    price: 32,
    color: "#1e7a5f",
    shape: "tall"
  },
  {
    id: "focus-cans",
    name: "Focus Wireless Cans",
    category: "audio",
    label: "Audio",
    price: 129,
    color: "#2f6f9f",
    shape: "round"
  },
  {
    id: "linen-pouch",
    name: "Linen Cable Pouch",
    category: "carry",
    label: "Carry",
    price: 24,
    color: "#c89424",
    shape: ""
  },
  {
    id: "task-lamp",
    name: "Pivot Task Lamp",
    category: "desk",
    label: "Desk",
    price: 68,
    color: "#59616b",
    shape: "tall"
  },
  {
    id: "weekend-kit",
    name: "Weekend Utility Kit",
    category: "travel",
    label: "Travel",
    price: 56,
    color: "#9b5947",
    shape: ""
  },
  {
    id: "mini-speaker",
    name: "Pocket Room Speaker",
    category: "audio",
    label: "Audio",
    price: 74,
    color: "#354f52",
    shape: "round"
  }
];

const state = {
  filter: "all",
  cart: new Map()
};

const productGrid = document.querySelector("#productGrid");
const categoryFilter = document.querySelector("#categoryFilter");
const cartPanel = document.querySelector("#cart");
const cartBackdrop = document.querySelector("#cartBackdrop");
const cartItems = document.querySelector("#cartItems");
const cartTotal = document.querySelector("#cartTotal");
const cartCount = document.querySelector("#cartCount");
const checkoutMessage = document.querySelector("#checkoutMessage");

const currency = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD"
});

function productTemplate(product) {
  return `
    <article class="product-card">
      <div class="product-art" aria-hidden="true">
        <div class="product-visual ${product.shape}" style="--product-color: ${product.color}"></div>
      </div>
      <div class="product-body">
        <div class="product-meta">
          <span>${product.label}</span>
          <span>In stock</span>
        </div>
        <h3>${product.name}</h3>
        <div class="price-row">
          <span class="price">${currency.format(product.price)}</span>
          <button class="add-button" type="button" data-add="${product.id}">Add</button>
        </div>
      </div>
    </article>
  `;
}

function renderProducts() {
  const visibleProducts = state.filter === "all"
    ? products
    : products.filter((product) => product.category === state.filter);

  productGrid.innerHTML = visibleProducts.map(productTemplate).join("");
}

function getCartQuantity() {
  return Array.from(state.cart.values()).reduce((sum, quantity) => sum + quantity, 0);
}

function getCartTotal() {
  return Array.from(state.cart.entries()).reduce((sum, [id, quantity]) => {
    const product = products.find((item) => item.id === id);
    return sum + product.price * quantity;
  }, 0);
}

function renderCart() {
  const entries = Array.from(state.cart.entries());
  cartCount.textContent = getCartQuantity();
  cartTotal.textContent = currency.format(getCartTotal());

  if (entries.length === 0) {
    cartItems.innerHTML = '<p class="empty-cart">Your cart is empty. Add products from the catalog to start an order.</p>';
    return;
  }

  cartItems.innerHTML = entries.map(([id, quantity]) => {
    const product = products.find((item) => item.id === id);
    return `
      <div class="cart-line">
        <div class="cart-line-title">
          <strong>${product.name}</strong>
          <span>${currency.format(product.price)} each</span>
        </div>
        <div class="quantity-controls" aria-label="Quantity controls for ${product.name}">
          <button type="button" data-decrease="${id}" aria-label="Decrease quantity">-</button>
          <span>${quantity}</span>
          <button type="button" data-increase="${id}" aria-label="Increase quantity">+</button>
        </div>
      </div>
    `;
  }).join("");
}

function addToCart(id) {
  state.cart.set(id, (state.cart.get(id) || 0) + 1);
  checkoutMessage.textContent = "";
  renderCart();
  openCart();
}

function decreaseCartItem(id) {
  const nextQuantity = (state.cart.get(id) || 0) - 1;

  if (nextQuantity <= 0) {
    state.cart.delete(id);
  } else {
    state.cart.set(id, nextQuantity);
  }

  checkoutMessage.textContent = "";
  renderCart();
}

function openCart() {
  cartPanel.classList.add("open");
  cartBackdrop.hidden = false;
}

function closeCart() {
  cartPanel.classList.remove("open");
  cartBackdrop.hidden = true;
}

productGrid.addEventListener("click", (event) => {
  const button = event.target.closest("[data-add]");
  if (!button) return;
  addToCart(button.dataset.add);
});

cartItems.addEventListener("click", (event) => {
  const increaseButton = event.target.closest("[data-increase]");
  const decreaseButton = event.target.closest("[data-decrease]");

  if (increaseButton) {
    addToCart(increaseButton.dataset.increase);
  }

  if (decreaseButton) {
    decreaseCartItem(decreaseButton.dataset.decrease);
  }
});

categoryFilter.addEventListener("change", (event) => {
  state.filter = event.target.value;
  renderProducts();
});

document.querySelector(".cart-toggle").addEventListener("click", openCart);
document.querySelector("#closeCart").addEventListener("click", closeCart);
cartBackdrop.addEventListener("click", closeCart);

document.querySelector("#checkoutButton").addEventListener("click", () => {
  if (state.cart.size === 0) {
    checkoutMessage.textContent = "Add at least one item before checkout.";
    return;
  }

  state.cart.clear();
  renderCart();
  checkoutMessage.textContent = "Order received. This demo is ready for a real checkout integration.";
});

renderProducts();
renderCart();
