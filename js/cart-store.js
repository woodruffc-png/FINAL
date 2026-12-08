(() => {
  const STORAGE_KEY = "wine-seller-cart-v1";
  const SHIPPING_COST = 2000;
  const products = [
    { id: "merlot", name: "Merlot", collection: "Red Wine Collection", price: 8900, image: "images/product-merlot.png" },
    { id: "pinot-noir", name: "Pinot Noir", collection: "Red Wine Collection", price: 8900, image: "images/product-pinot-noir.png" },
    { id: "prosecco", name: "Prosecco", collection: "Sparkling Wine Collection", price: 8500, image: "images/product-prosecco.png" },
    { id: "cremant", name: "Crémant", collection: "Sparkling Wine Collection", price: 8600, image: "images/product-cremant.png" },
    { id: "provence-rose", name: "Provence Rosé", collection: "Rosé Wine Collection", price: 9200, image: "images/product-provence-rose.png" },
    { id: "grenache-rosando", name: "Grenache Rosando", collection: "Rosé Wine Collection", price: 9200, image: "images/product-grenache-rose.png" },
    { id: "roussanne", name: "Roussanne", collection: "Orange Wine Collection", price: 7900, image: "images/product-roussanne.png" },
    { id: "orange-riesling", name: "Orange Riesling", collection: "Orange Wine Collection", price: 7700, image: "images/product-orange-riesling.png" },
    { id: "albarino", name: "Albariño", collection: "White Wine Collection", price: 8300, image: "images/product-albarino.png" },
    { id: "sauvignon-blanc", name: "Sauvignon Blanc", collection: "White Wine Collection", price: 8500, image: "images/product-sauvignon-blanc.png" }
  ];
  const productsById = new Map(products.map((product) => [product.id, product]));
  const productsByName = new Map(products.map((product) => [product.name, product]));

  const isRecord = (value) => value !== null && typeof value === "object" && !Array.isArray(value);

  const readState = () => {
    const storedState = localStorage.getItem(STORAGE_KEY);
    if (storedState === null) {
      return { items: {}, delivery: "shipping" };
    }

    const state = JSON.parse(storedState);
    if (!isRecord(state) || !isRecord(state.items)) {
      throw new Error("The saved cart has an invalid format.");
    }
    if (state.delivery !== "shipping" && state.delivery !== "pickup") {
      throw new Error("The saved cart has an invalid delivery option.");
    }

    Object.entries(state.items).forEach(([id, quantity]) => {
      if (!productsById.has(id) || !Number.isSafeInteger(quantity) || quantity < 1) {
        throw new Error(`The saved cart contains an invalid item: ${id}.`);
      }
    });

    return state;
  };

  const writeState = (state) => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    updateHeader();
    window.dispatchEvent(new Event("winecartchange"));
  };

  const getItems = () => {
    const { items } = readState();
    return Object.entries(items).map(([id, quantity]) => ({
      ...productsById.get(id),
      quantity
    }));
  };

  const getItemCount = () => getItems().reduce((sum, item) => sum + item.quantity, 0);

  const updateHeader = () => {
    const count = getItemCount();
    const label = count === 0
      ? "Shopping cart, empty"
      : `Shopping cart, ${count} ${count === 1 ? "item" : "items"}`;

    document.querySelectorAll(".cart-link, .about-cart").forEach((link) => {
      link.setAttribute("aria-label", label);
    });
    document.querySelectorAll(".cart-count, #cart-count").forEach((badge) => {
      badge.textContent = String(count);
      if (badge.classList.contains("cart-count")) {
        badge.hidden = count === 0;
      }
    });
  };

  const resolveProduct = (reference) => {
    const product = productsById.get(reference) || productsByName.get(reference);
    if (!product) {
      throw new Error(`Unknown cart product: ${reference}.`);
    }
    return product;
  };

  const addItem = (reference, quantity = 1) => {
    const product = resolveProduct(reference);
    if (!Number.isSafeInteger(quantity) || quantity < 1) {
      throw new Error("Cart quantity must be a positive whole number.");
    }

    const state = readState();
    state.items[product.id] = (state.items[product.id] || 0) + quantity;
    writeState(state);
    return product;
  };

  const setQuantity = (id, quantity) => {
    if (!productsById.has(id)) {
      throw new Error(`Unknown cart product: ${id}.`);
    }
    if (!Number.isSafeInteger(quantity) || quantity < 0) {
      throw new Error("Cart quantity must be a non-negative whole number.");
    }

    const state = readState();
    if (!state.items[id]) {
      throw new Error(`The cart does not contain ${id}.`);
    }
    if (quantity === 0) {
      delete state.items[id];
    } else {
      state.items[id] = quantity;
    }
    writeState(state);
  };

  const getDelivery = () => readState().delivery;

  const setDelivery = (delivery) => {
    if (delivery !== "shipping" && delivery !== "pickup") {
      throw new Error(`Unknown delivery option: ${delivery}.`);
    }

    const state = readState();
    state.delivery = delivery;
    writeState(state);
  };

  window.WineSellerCart = Object.freeze({
    products,
    shippingCost: SHIPPING_COST,
    addItem,
    getItems,
    getItemCount,
    getDelivery,
    setDelivery,
    setQuantity
  });

  document.addEventListener("click", (event) => {
    if (!(event.target instanceof Element)) {
      return;
    }

    const button = event.target.closest(".add-button, .product-add-button");
    if (!button) {
      return;
    }

    const productCard = button.closest(".product-card");
    const reference = button.dataset.cartProduct || productCard?.dataset.product;
    if (!reference) {
      throw new Error("The add-to-cart button is missing its product.");
    }

    let quantity = 1;
    if (button.classList.contains("product-add-button")) {
      const quantityOutput = button.closest(".product-info")?.querySelector(".product-quantity output");
      if (!quantityOutput) {
        throw new Error("The product quantity control could not be found.");
      }
      quantity = Number(quantityOutput.value || quantityOutput.textContent);
    }

    const product = addItem(reference, quantity);
    const status = document.querySelector("#cart-status, #prosecco-cart-status");
    if (status) {
      status.textContent = `Added ${quantity} ${quantity === 1 ? "bottle" : "bottles"} of ${product.name} to cart.`;
    }
  });

  window.addEventListener("storage", (event) => {
    if (event.key === STORAGE_KEY) {
      updateHeader();
      window.dispatchEvent(new Event("winecartchange"));
    }
  });

  updateHeader();
})();
