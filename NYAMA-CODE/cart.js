// Shared cart logic (localStorage) for Boutique + Product pages.
// No backend: demo/localStorage only.

(function () {
  const CART_KEY = 'nyama_cart';

  // PRODUCTS PRICE NAME map is page-specific in the current codebase.
  // We read prices from window.__NYAMA_CART_PRODUCTS when available.
  function getProductsMap() {
    return window.__NYAMA_CART_PRODUCTS || {};
  }

  function loadCart() {
    try {
      return JSON.parse(localStorage.getItem(CART_KEY)) || {};
    } catch {
      return {};
    }
  }

  function saveCart(cart) {
    localStorage.setItem(CART_KEY, JSON.stringify(cart));
  }

  function cartCount() {
    const products = getProductsMap();
    const known = Object.keys(products).length;
    return Object.entries(loadCart())
      .filter(([pid, qty]) => qty > 0 && (!known || products[pid.split('|')[0]]))
      .reduce((sum, [, qty]) => sum + qty, 0);
  }

  function formatEUR(n) {
    return new Intl.NumberFormat('fr-FR', {
      style: 'currency',
      currency: 'EUR',
    }).format(n);
  }

  function addToCart(productId, qty = 1, size = null) {
    if (!productId) return;
    const products = getProductsMap();
    if (Object.keys(products).length && !products[productId]) {
      return;
    }
    const key = size ? `${productId}|${size}` : productId;
    const cart = loadCart();
    cart[key] = (cart[key] || 0) + qty;
    saveCart(cart);
    syncCartUI();
  }

  function setQty(productId, qty) {
    const cart = loadCart();
    if (!qty || qty <= 0) delete cart[productId];
    else cart[productId] = qty;
    saveCart(cart);
    syncCartUI();
  }

  function syncCartUI() {
    const count = cartCount();
    document.querySelectorAll('.cart-trigger').forEach((el) => {
      el.textContent = `Panier (${count})`;
    });
  }

  // Vrai pendant le clic qui vient d'ouvrir le panier : évite que ce même
  // clic, en remontant jusqu'au document, ne le referme aussitôt.
  let justOpened = false;

  function openCartDrawer() {
    const drawer = document.getElementById('cart-drawer');
    if (!drawer) return;
    justOpened = true;
    setTimeout(() => { justOpened = false; }, 0);
    drawer.classList.remove('hidden');
    drawer.setAttribute('aria-hidden', 'false');
    renderCartDrawer();
  }

  function closeCartDrawer() {
    const drawer = document.getElementById('cart-drawer');
    if (!drawer) return;
    drawer.classList.add('hidden');
    drawer.setAttribute('aria-hidden', 'true');
  }

  function renderCartDrawer() {
    const drawer = document.getElementById('cart-drawer');
    if (!drawer) return;

    const cart = loadCart();
    const entries = Object.entries(cart).filter(([, qty]) => qty > 0);
    const products = getProductsMap();

    if (!entries.length) {
      drawer.innerHTML = `
        <div class="cart-drawer-inner">
          <div class="cart-header">
            <h3>Votre panier</h3>
            <button class="cart-close" type="button" aria-label="Fermer" onclick="closeCartDrawer()">✕</button>
          </div>
          <p style="color:rgba(245,234,212,.5);font-size:.85rem">Panier vide.</p>
        </div>`;
      return;
    }

    let total = 0;
    const rows = entries
      .map(([pid, qty]) => {
        const [baseId, size] = pid.split('|');
        const p = products[baseId] || { name: baseId, price: 0 };
        const displayName = size ? `${p.name} — ${size}` : p.name;
        total += Number(p.price) * qty;
        return `
          <div class="cart-row">
            <div class="cart-name">${displayName}</div>
            <div class="cart-qty">
              <button class="cart-qty-btn" type="button" data-action="dec" data-product-id="${pid}">−</button>
              <span class="cart-qty-val">${qty}</span>
              <button class="cart-qty-btn" type="button" data-action="inc" data-product-id="${pid}">+</button>
            </div>
            <div class="cart-line">${formatEUR(Number(p.price) * qty)}</div>
          </div>`;
      })
      .join('');

    drawer.innerHTML = `
      <div class="cart-drawer-inner">
        <div class="cart-header">
          <h3>Votre panier</h3>
          <button class="cart-close" type="button" aria-label="Fermer" onclick="closeCartDrawer()">✕</button>
        </div>
        <div class="cart-rows">${rows}</div>
        <div class="cart-total">Total : <strong>${formatEUR(total)}</strong></div>
        <button class="btn-add-cart" type="button" onclick="payNow()">Passer commande</button>
      </div>`;

    drawer.querySelectorAll('.cart-qty-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const pid = btn.dataset.productId;
        const action = btn.dataset.action;
        const cartNow = loadCart();
        const cur = cartNow[pid] || 0;
        if (action === 'inc') setQty(pid, cur + 1);
        else setQty(pid, cur - 1);
        renderCartDrawer();
      });
    });
  }

  function payNow() {
    const entries = Object.entries(loadCart()).filter(([, qty]) => qty > 0);
    if (!entries.length) {
      alert('Votre panier est vide.');
      return;
    }
    closeCartDrawer();
    window.location.href = 'checkout.html';
  }

  // Prix d'un produit, lu depuis products.js (source unique). null si inconnu.
  function getPrice(productId) {
    const p = getProductsMap()[productId];
    return p ? Number(p.price) : null;
  }

  function formatPrice(productId) {
    const price = getPrice(productId);
    return price === null ? '' : formatEUR(price);
  }

  // Remplit chaque élément [data-price-id="ordures-kimono"] avec le prix de products.js.
  // Le texte présent dans le HTML ne sert que de secours si le JS ne charge pas.
  function renderPrices(root = document) {
    root.querySelectorAll('[data-price-id]').forEach((el) => {
      const txt = formatPrice(el.dataset.priceId);
      if (txt) el.textContent = txt;
    });
  }

  // Expose globally (used by existing inline handlers)
  window.NyamaCart = {
    getPrice,
    formatPrice,
    renderPrices,
    CART_KEY,
    loadCart,
    saveCart,
    cartCount,
    addToCart,
    setQty,
    openCartDrawer,
    closeCartDrawer,
    renderCartDrawer,
    payNow,
    syncCartUI,
    formatEUR,
  };

  // Compatibility with existing onclick="..." usage
  window.addToCart = addToCart;
  window.openCartDrawer = openCartDrawer;
  window.closeCartDrawer = closeCartDrawer;
  window.renderCartDrawer = renderCartDrawer;
  window.payNow = payNow;

  // Initial UI sync + drawer outside-click handling (if drawer exists)
  document.addEventListener('click', (e) => {
    const drawer = document.getElementById('cart-drawer');
    if (!drawer) return;
    if (drawer.classList.contains('hidden')) return;
    if (justOpened) return;
    // Bouton +/− retiré du DOM par le re-rendu du panier : ce n'est pas un clic extérieur
    if (!e.target.isConnected) return;
    if (e.target.closest('.cart-trigger')) return;
    if (!drawer.contains(e.target)) closeCartDrawer();
  });

  document.addEventListener('DOMContentLoaded', () => {
    // Bind cart triggers if present
    document.querySelectorAll('.cart-trigger').forEach((el) => {
      el.addEventListener('click', (e) => {
        e.preventDefault();
        openCartDrawer();
      });
    });
    syncCartUI();
    renderPrices();
  });
})();

