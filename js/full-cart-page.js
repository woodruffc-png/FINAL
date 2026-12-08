(() => {
  const cart = window.WineSellerCart;
  const stage = document.querySelector(".full-cart-stage");
  const itemsList = document.querySelector("#cart-items-list");
  const itemTemplate = document.querySelector("#cart-item-template");
  const deliveryOptions = document.querySelector(".delivery-options");
  const money = new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD"
  });

  const updateStageHeight = (items) => {
    const cqw = stage.clientWidth / 100;
    const itemHeights = items.map((item) => (
      item.id === "prosecco" ? 13.4028 : 12.5694
    ) * cqw);
    const dividerHeight = stage.clientWidth / 1440;
    const dividerSpacing = (1.1111 + 1.1806) * cqw + dividerHeight;
    const listBottom = 59.9306 * cqw
      + itemHeights.reduce((height, itemHeight, index) => (
        height + itemHeight + (index < itemHeights.length - 1 ? dividerSpacing : 0)
      ), 0);

    stage.style.setProperty(
      "--cart-stage-height",
      `${Math.max(104.1667 * cqw, listBottom + 2 * cqw)}px`
    );
  };

  const updateSummary = (items) => {
    const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
    const shipping = cart.getDelivery() === "shipping" ? cart.shippingCost : 0;

    document.querySelector("#cart-subtotal").textContent = money.format(subtotal / 100);
    document.querySelector("#cart-shipping").textContent = money.format(shipping / 100);
    document.querySelector("#cart-total").textContent = money.format((subtotal + shipping) / 100);
  };

  const renderCart = () => {
    const items = cart.getItems();
    if (items.length === 0) {
      window.location.replace("cart.html");
      return;
    }

    updateStageHeight(items);

    itemsList.replaceChildren();
    items.forEach((item, index) => {
      const fragment = itemTemplate.content.cloneNode(true);
      const article = fragment.querySelector(".cart-item");
      const image = article.querySelector(".cart-item-image");
      const decreaseButton = article.querySelector(".quantity-decrease");
      const quantityOutput = article.querySelector(".quantity-value");
      const quantityControl = article.querySelector(".quantity-control");

      article.classList.add(`cart-item-${item.id}`);
      article.dataset.product = item.id;
      image.src = item.image;
      image.alt = `Bottle of ${item.name}`;
      article.querySelector(".cart-item-collection").textContent = item.collection;
      article.querySelector(".cart-item-name").textContent = item.name;
      article.querySelector(".cart-item-price").textContent = money.format(item.price / 100);
      quantityControl.dataset.product = item.id;
      quantityControl.setAttribute("aria-label", `${item.name} quantity`);
      decreaseButton.setAttribute(
        "aria-label",
        item.quantity === 1 ? `Remove ${item.name} from cart` : `Decrease ${item.name} quantity`
      );
      article.querySelector(".quantity-increase").setAttribute("aria-label", `Increase ${item.name} quantity`);
      quantityOutput.value = String(item.quantity);
      quantityOutput.textContent = String(item.quantity);

      if (index === items.length - 1) {
        fragment.querySelector(".cart-items-divider").remove();
      }
      itemsList.append(fragment);
    });

    deliveryOptions.querySelectorAll('input[name="delivery"]').forEach((input) => {
      input.checked = input.value === cart.getDelivery();
    });
    updateSummary(items);
  };

  itemsList.addEventListener("click", (event) => {
    if (!(event.target instanceof Element)) {
      return;
    }

    const button = event.target.closest(".quantity-decrease, .quantity-increase");
    if (!button) {
      return;
    }

    const control = button.closest(".quantity-control");
    const item = cart.getItems().find((cartItem) => cartItem.id === control.dataset.product);
    if (!item) {
      throw new Error(`The cart item ${control.dataset.product} could not be found.`);
    }

    const direction = button.classList.contains("quantity-increase") ? 1 : -1;
    cart.setQuantity(item.id, Math.max(0, item.quantity + direction));
  });

  deliveryOptions.addEventListener("change", (event) => {
    if (event.target instanceof HTMLInputElement && event.target.name === "delivery") {
      cart.setDelivery(event.target.value);
    }
  });

  window.addEventListener("winecartchange", renderCart);
  window.addEventListener("resize", () => updateStageHeight(cart.getItems()));
  renderCart();
})();
