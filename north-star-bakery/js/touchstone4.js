/*
 * North Star Bakery — Touchstone 4: Interactivity and Client-Side Data
 * File: js/touchstone4.js
 * Repo: DevonRo/Client-Scenario (https://devonro.github.io/Client-Scenario/)
 */

const STORAGE_KEYS = {
  favorites: 'nsb_favorites_v1',
  category: 'nsb_category_v1',
  customerDraft: 'nsb_customer_draft_v1'
};

const MENU_ITEMS = [
  {
    id: 'sourdough-loaf',
    name: 'Country Sourdough Loaf',
    category: 'breads',
    price: 9.50,
    tag: '24-hr naturally leavened',
    description: 'Crisp blistered crust with an open, tangy crumb milled from heritage wheat.'
  },
  {
    id: 'cardamom-bun',
    name: 'Cardamom Morning Bun',
    category: 'pastries',
    price: 5.25,
    tag: 'Freshly laminated',
    description: 'Flaky butter dough twisted with freshly ground green cardamom and pearl sugar.'
  },
  {
    id: 'almond-croissant',
    name: 'Twice-Baked Almond Croissant',
    category: 'pastries',
    price: 6.00,
    tag: 'House frangipane',
    description: 'Filled with toasted almond cream, topped with sliced almonds and powdered sugar.'
  },
  {
    id: 'oat-box',
    name: 'Weekend Pastry Box (6-Pack)',
    category: 'boxes',
    price: 28.00,
    tag: 'Pre-order favorite',
    description: 'Curated assortment of sourdough rolls, seasonal danishes, and morning buns.'
  },
  {
    id: 'seeded-rye',
    name: 'Seeded Nordic Rye',
    category: 'breads',
    price: 10.00,
    tag: 'High-fiber loaf',
    description: 'Dense, aromatic loaf packed with sunflower, flax, and pumpkin seeds.'
  },
  {
    id: 'espresso-box',
    name: 'Coffee & Pastry Box',
    category: 'boxes',
    price: 34.00,
    tag: 'Serves 4–6',
    description: 'Includes a 96 oz insulated carafe of roast coffee plus four morning pastries.'
  }
];

const CATEGORIES = [
  { id: 'all', label: 'All Items' },
  { id: 'breads', label: 'Breads' },
  { id: 'pastries', label: 'Pastries' },
  { id: 'boxes', label: 'Pre-Order Boxes' }
];

const appState = {
  activeCategory: 'all',
  favorites: []
};

function readStorageJSON(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    return parsed ?? fallback;
  } catch (err) {
    console.warn('Storage read fallback for', key, err);
    return fallback;
  }
}

function writeStorageJSON(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (err) {
    console.warn('Storage write failed for', key, err);
  }
}

function getFilteredItems(category) {
  if (!category || category === 'all') return MENU_ITEMS;
  return MENU_ITEMS.filter((item) => item.category === category);
}

function toggleFavoriteId(favorites, itemId) {
  const exists = favorites.includes(itemId);
  if (exists) {
    return favorites.filter((id) => id !== itemId);
  }
  return [...favorites, itemId];
}

function renderCategoryButtons(container) {
  if (!container) return;
  container.innerHTML = '';

  CATEGORIES.forEach((cat) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'nsb-filter-btn';
    btn.textContent = cat.label;
    btn.dataset.category = cat.id;
    btn.setAttribute('aria-pressed', String(appState.activeCategory === cat.id));
    if (appState.activeCategory === cat.id) {
      btn.classList.add('is-active');
    }
    btn.addEventListener('click', () => {
      appState.activeCategory = cat.id;
      localStorage.setItem(STORAGE_KEYS.category, cat.id);
      renderCategoryButtons(container);
      renderMenuGrid(document.getElementById('nsb-menu-grid'));
    });
    container.appendChild(btn);
  });
}

function renderMenuGrid(gridEl) {
  if (!gridEl) return;
  const items = getFilteredItems(appState.activeCategory);
  gridEl.innerHTML = '';

  items.forEach((item) => {
    const isFav = appState.favorites.includes(item.id);
    const card = document.createElement('article');
    card.className = 'nsb-item-card';

    card.innerHTML = `
      <div class="nsb-item-top">
        <h3>${item.name}</h3>
        <span class="nsb-price">$${item.price.toFixed(2)}</span>
      </div>
      <p class="nsb-tag">${item.tag}</p>
      <p class="nsb-desc">${item.description}</p>
      <button
        type="button"
        class="nsb-fav-btn ${isFav ? 'is-saved' : ''}"
        data-item-id="${item.id}"
        aria-pressed="${String(isFav)}"
      >
        ${isFav ? 'Saved in Wishlist' : 'Save to Wishlist'}
      </button>
    `;

    const favBtn = card.querySelector('.nsb-fav-btn');
    favBtn.addEventListener('click', () => {
      appState.favorites = toggleFavoriteId(appState.favorites, item.id);
      writeStorageJSON(STORAGE_KEYS.favorites, appState.favorites);
      renderMenuGrid(gridEl);
      renderWishlistSummary(document.getElementById('nsb-wishlist-summary'));
    });

    gridEl.appendChild(card);
  });
}

function renderWishlistSummary(summaryEl) {
  if (!summaryEl) return;
  const savedItems = MENU_ITEMS.filter((item) => appState.favorites.includes(item.id));
  if (savedItems.length === 0) {
    summaryEl.textContent = 'Saved Wishlist (0): Select items to remember your pre-order picks.';
    return;
  }
  const names = savedItems.map((item) => item.name).join(', ');
  const total = savedItems.reduce((sum, item) => sum + item.price, 0);
  summaryEl.textContent = `Saved Wishlist (${savedItems.length}): ${names} — Est. $${total.toFixed(2)}`;
}

function setFieldError(inputEl, errorEl, message) {
  if (!inputEl || !errorEl) return;
  if (message) {
    inputEl.setAttribute('aria-invalid', 'true');
    inputEl.classList.add('is-invalid');
    errorEl.textContent = message;
  } else {
    inputEl.setAttribute('aria-invalid', 'false');
    inputEl.classList.remove('is-invalid');
    errorEl.textContent = '';
  }
}

function validateOrderForm(formEl) {
  const nameInput = formEl.querySelector('#customer-name');
  const emailInput = formEl.querySelector('#customer-email');
  const qtyInput = formEl.querySelector('#order-qty');

  const nameError = formEl.querySelector('#name-error');
  const emailError = formEl.querySelector('#email-error');
  const qtyError = formEl.querySelector('#qty-error');

  let isValid = true;

  const nameVal = (nameInput?.value || '').trim();
  if (nameVal.length < 2) {
    setFieldError(nameInput, nameError, 'Please enter your name (at least 2 characters).');
    isValid = false;
  } else {
    setFieldError(nameInput, nameError, '');
  }

  const emailVal = (emailInput?.value || '').trim();
  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailPattern.test(emailVal)) {
    setFieldError(emailInput, emailError, 'Please enter a valid email address (e.g., name@example.com).');
    isValid = false;
  } else {
    setFieldError(emailInput, emailError, '');
  }

  const qtyVal = Number(qtyInput?.value);
  if (!Number.isInteger(qtyVal) || qtyVal < 1 || qtyVal > 24) {
    setFieldError(qtyInput, qtyError, 'Enter a quantity between 1 and 24 items.');
    isValid = false;
  } else {
    setFieldError(qtyInput, qtyError, '');
  }

  return isValid;
}

function initFormValidationAndDraft() {
  const formEl = document.getElementById('nsb-preorder-form');
  if (!formEl) return;

  const statusEl = document.getElementById('nsb-form-status');
  const nameInput = formEl.querySelector('#customer-name');
  const emailInput = formEl.querySelector('#customer-email');
  const qtyInput = formEl.querySelector('#order-qty');

  const savedDraft = readStorageJSON(STORAGE_KEYS.customerDraft, null);
  if (savedDraft) {
    if (nameInput && savedDraft.name) nameInput.value = savedDraft.name;
    if (emailInput && savedDraft.email) emailInput.value = savedDraft.email;
    if (qtyInput && savedDraft.qty) qtyInput.value = savedDraft.qty;
  }

  const saveDraft = () => {
    writeStorageJSON(STORAGE_KEYS.customerDraft, {
      name: (nameInput?.value || '').trim(),
      email: (emailInput?.value || '').trim(),
      qty: qtyInput?.value || '1'
    });
  };

  [nameInput, emailInput, qtyInput].forEach((el) => {
    el?.addEventListener('input', saveDraft);
  });

  formEl.addEventListener('submit', (event) => {
    event.preventDefault();
    const valid = validateOrderForm(formEl);
    if (!valid) {
      if (statusEl) {
        statusEl.textContent = 'Please fix the highlighted fields above before submitting.';
      }
      return;
    }

    saveDraft();
    const favCount = appState.favorites.length;
    if (statusEl) {
      statusEl.textContent = `Pre-order request validated for ${nameInput.value.trim()} (${qtyInput.value} item(s), ${favCount} wishlist item(s) saved).`;
    }
  });
}

function initTouchstone4() {
  const savedCategory = localStorage.getItem(STORAGE_KEYS.category);
  appState.activeCategory = CATEGORIES.some((c) => c.id === savedCategory) ? savedCategory : 'all';
  appState.favorites = readStorageJSON(STORAGE_KEYS.favorites, []);

  renderCategoryButtons(document.getElementById('nsb-category-filters'));
  renderMenuGrid(document.getElementById('nsb-menu-grid'));
  renderWishlistSummary(document.getElementById('nsb-wishlist-summary'));
  initFormValidationAndDraft();
}

document.addEventListener('DOMContentLoaded', initTouchstone4);
