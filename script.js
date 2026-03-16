document.addEventListener("DOMContentLoaded", () => {
  // Toggle mobile navigation
  const navToggle = document.querySelector('.nav-toggle');
  const navMenu = document.querySelector('.navbar ul');
  if (navToggle) {
    navToggle.addEventListener('click', () => {
      navMenu.classList.toggle('active');
    });
  }

  // Identify which page is loaded
  const htmlId = document.documentElement.id;

  if (htmlId === "index-page") {
    loadProducts();
    const searchInput = document.getElementById("search-input");
    const categoryFilter = document.getElementById("category-filter");

    searchInput.addEventListener("input", filterProducts);
    categoryFilter.addEventListener("change", filterProducts);
  }

  if (htmlId === "cart-page") {
    loadCart();
  }

  if (htmlId === "payment-page") {
    initPaymentPage();
  }
});

/* --------------------------
   PRODUCT LOADING & RENDERING
--------------------------- */
let productsData = [];

function loadProducts() {
  fetch("products.json")
    .then((res) => res.json())
    .then((data) => {
      productsData = data.products;
      renderProducts(productsData);
    })
    .catch((err) => console.error("Error loading products:", err));
}

function renderProducts(products) {
  const productGrid = document.getElementById("product-grid");
  productGrid.innerHTML = "";
  products.forEach((product) => {
    const productDiv = document.createElement("div");
    productDiv.className = "product";
    productDiv.innerHTML = `
      <img src="${product.image}" alt="${product.name}">
      <h3>${product.name}</h3>
      <p>₹ ${product.price}</p>
      <div class="btn-group">
        <button class="btn buy-btn" data-id="${product.id}">Buy Now</button>
        <button class="btn cart-btn" data-id="${product.id}">Add to Cart</button>
      </div>
    `;
    productGrid.appendChild(productDiv);
  });

  document.querySelectorAll(".buy-btn").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      const id = e.target.getAttribute("data-id");
      // Redirect to payment page with product id
      window.location.href = `payment.html?productId=${id}`;
    });
  });

  document.querySelectorAll(".cart-btn").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      const id = parseInt(e.target.getAttribute("data-id"));
      addToCart(id);
    });
  });
}

function filterProducts() {
  const query = document.getElementById("search-input").value.toLowerCase();
  const category = document.getElementById("category-filter").value;
  const filtered = productsData.filter((product) => {
    const matchQuery =
      product.name.toLowerCase().includes(query) ||
      product.description.toLowerCase().includes(query);
    const matchCategory = category === "all" || product.category === category;
    return matchQuery && matchCategory;
  });
  renderProducts(filtered);
}

/* --------------------------
   CART FUNCTIONS
--------------------------- */
function addToCart(productId) {
  const product = productsData.find((p) => p.id === productId);
  if (!product) return;
  let cart = JSON.parse(localStorage.getItem("cart")) || [];
  cart.push(product);
  localStorage.setItem("cart", JSON.stringify(cart));
  alert(`${product.name} has been added to your cart.`);
}

function loadCart() {
  const cartItemsDiv = document.getElementById("cart-items");
  const emptyCartDiv = document.getElementById("empty-cart");
  let cart = JSON.parse(localStorage.getItem("cart")) || [];
  if (cart.length === 0) {
    emptyCartDiv.style.display = "block";
    cartItemsDiv.innerHTML = "";
  } else {
    emptyCartDiv.style.display = "none";
    cartItemsDiv.innerHTML = "";
    cart.forEach((item, index) => {
      const cartItem = document.createElement("div");
      cartItem.className = "cart-item";
      cartItem.innerHTML = `
        <div>
          <strong>${item.name}</strong> - ₹ ${item.price}
        </div>
        <button class="btn remove-btn" data-index="${index}">Remove</button>
      `;
      cartItemsDiv.appendChild(cartItem);
    });

    document.querySelectorAll(".remove-btn").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        const index = parseInt(e.target.getAttribute("data-index"));
        removeFromCart(index);
      });
    });
  }
}

function removeFromCart(index) {
  let cart = JSON.parse(localStorage.getItem("cart")) || [];
  cart.splice(index, 1);
  localStorage.setItem("cart", JSON.stringify(cart));
  loadCart();
}

/* --------------------------
   PAYMENT FUNCTIONS
--------------------------- */
function initPaymentPage() {
  const params = new URLSearchParams(window.location.search);
  const productId = params.get("productId");
  const productDetailsDiv = document.getElementById("product-details");

  if (productId && productsData.length === 0) {
    fetch("products.json")
      .then((res) => res.json())
      .then((data) => {
        productsData = data.products;
        displayProductDetails(productId);
      })
      .catch((err) => console.error("Error loading product:", err));
  } else {
    displayProductDetails(productId);
  }

  // Payment form
  const paymentForm = document.getElementById("payment-form");
  paymentForm.addEventListener("submit", (e) => {
    e.preventDefault();
    processPayment(productId);
  });

  // Toggle transactions
  document
    .getElementById("toggle-transactions")
    .addEventListener("click", toggleTransactions);
}

function displayProductDetails(productId) {
  if (!productId) return;
  const product = productsData.find((p) => p.id === parseInt(productId));
  const productDetailsDiv = document.getElementById("product-details");
  if (product) {
    productDetailsDiv.innerHTML = `
      <h3>Pay for: ${product.name}</h3>
      <p>Amount: ₹ ${product.price}</p>
    `;
  } else {
    productDetailsDiv.innerHTML = `<p>Product not found.</p>`;
  }
}

function processPayment(productId) {
  const paymentResultDiv = document.getElementById("payment-result");
  paymentResultDiv.textContent = "Processing payment...";

  setTimeout(() => {
    // Payment success simulation
    paymentResultDiv.textContent = "Payment Successful! Thank you for your purchase.";
    saveTransaction(productId);
  }, 1500);
}

function saveTransaction(productId) {
  const product = productsData.find((p) => p.id === parseInt(productId));
  if (!product) return;

  let transactions = JSON.parse(localStorage.getItem("transactions")) || [];
  const transaction = {
    productName: product.name,
    amount: product.price,
    date: new Date().toLocaleString(),
    card: "**** 4242", // placeholder
    status: "completed",
  };
  // add newest at the top
  transactions.unshift(transaction);
  // keep only the latest 5
  if (transactions.length > 5) transactions = transactions.slice(0, 5);
  localStorage.setItem("transactions", JSON.stringify(transactions));
}

function toggleTransactions() {
  const transDiv = document.getElementById("transactions");
  if (transDiv.style.display === "none") {
    loadTransactions();
    transDiv.style.display = "block";
  } else {
    transDiv.style.display = "none";
  }
}

function loadTransactions() {
  const transactionList = document.getElementById("transaction-list");
  transactionList.innerHTML = "";
  let transactions = JSON.parse(localStorage.getItem("transactions")) || [];

  if (transactions.length === 0) {
    transactionList.innerHTML = "<li>No transactions yet.</li>";
  } else {
    transactions.forEach((tx) => {
      const li = document.createElement("li");
      li.className = "transaction-item";
      li.innerHTML = `
        <div class="tx-date">${tx.date}</div>
        <div class="tx-product">${tx.productName}</div>
        <div class="tx-amount">₹ ${tx.amount}</div>
        <div class="tx-card">💳 Card: ${tx.card}</div>
        <div class="tx-status">✅ ${tx.status}</div>
      `;
      transactionList.appendChild(li);
    });
  }
}
