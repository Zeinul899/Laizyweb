const STORE = {
  name: 'FariGM_STORE.ID',
  waNumber: '6288980740695',
  waDisplay: '0889-8074-0695',
};

const GAMES = [
  {
    id: 'ml-001',
    code: '001',
    releaseOrder: 1,
    status: 'ready', // ubah ke 'sold' jika sudah terjual
    title: 'KODE AKUN 001 — AKUN ML',
    sortKey: 'kode akun 001 mobile legends',
    game: 'Mobile Legends',
    login: 'Moonton',
    loginLabel: 'Moonton All Aman',
    badgeText: 'ALL AMAN',
    rating: '246 Skin',
    oldPrice: null,
    price: 175000,
    image: './assets/ml-001.jpg',
    categories: ['semua', 'Mobile Legends'],
    collector: 'Kolektor Ternama III (63305/64600)',
    skins: 'Skin Jibun (246/1164)',
    heroEmblem: 'Hero OTW Max • Emblem OTW Max',
    emote: 'Emote Jibun',
    rank: 'Saat ini ★15 • Tertinggi ★61',
    matches: '5149 Match • 2981 Like',
    description:
      'Akun ML login Moonton All Aman, skin jibun, hero OTW max, emblem OTW max, emote jibun. Stok masih tersedia — spek lengkap langsung PM admin.',
  },
  // Duplikat objek di atas untuk menambah stok akun berikutnya (002, 003, dst.)
];

function loadSavedSet(key) {
  try {
    const raw = localStorage.getItem(key);
    return new Set(raw ? JSON.parse(raw) : []);
  } catch {
    return new Set();
  }
}

function loadSavedCart() {
  try {
    const raw = localStorage.getItem('farigm_cart');
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

const state = {
  category: 'semua',
  status: 'semua',
  login: 'Semua',
  priceRange: 'all',
  sort: 'newest',
  query: '',
  onlyWishlist: false,
  wishlist: loadSavedSet('farigm_wishlist'),
  cart: loadSavedCart(),
};

const gridEl = document.getElementById('games-grid');
const emptyEl = document.getElementById('empty-state');
const resultCountEl = document.getElementById('result-count');
const searchInput = document.getElementById('search-input');
const heroSearchForm = document.getElementById('hero-search-form');
const heroSearchInput = document.getElementById('hero-search-input');
const loginSelect = document.getElementById('login-select');
const priceSelect = document.getElementById('price-select');
const sortBtn = document.getElementById('sort-btn');
const sortLabel = document.getElementById('sort-label');
const sortMenu = document.getElementById('sort-menu');
const wishlistFilterBtn = document.getElementById('wishlist-filter-btn');
const wishlistBadge = document.getElementById('wishlist-badge');
const cartBtn = document.getElementById('cart-btn');
const cartBadge = document.getElementById('cart-badge');
const bottomCartBadge = document.getElementById('bottom-cart-badge');
const cartDrawer = document.getElementById('cart-drawer');
const cartItemsEl = document.getElementById('cart-items');
const cartTotalEl = document.getElementById('cart-total');
const modalRoot = document.getElementById('modal-root');
const modalTitle = document.getElementById('modal-title');
const modalBody = document.getElementById('modal-body');
const toastEl = document.getElementById('toast');
const filterCard = document.getElementById('filter-card');
const mobileFilterToggle = document.getElementById('mobile-filter-toggle');
const mobileFilterIndicator = document.getElementById('mobile-filter-indicator');

function escapeHtml(value) {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function formatRupiah(value) {
  return Number(value).toLocaleString('id-ID');
}

function buildWaUrl(text) {
  return `[https://wa.me/$](https://wa.me/$){STORE.waNumber}?text=${encodeURIComponent(text)}`;
}

function buildAccountWaUrl(item) {
  const msg =
    `Halo Admin ${STORE.name}, saya minat ${item.title} ` +
    `(Game: ${item.game}, Login: ${item.loginLabel}, Harga: Rp ${formatRupiah(item.price)}). ` +
    `Apakah stok masih & boleh minta spek lengkapnya?`;
  return buildWaUrl(msg);
}

function saveState() {
  try {
    localStorage.setItem('farigm_wishlist', JSON.stringify([...state.wishlist]));
    localStorage.setItem('farigm_cart', JSON.stringify(state.cart));
  } catch {
    // abaikan jika storage diblokir
  }
}

function syncBodyLock() {
  const locked = !modalRoot.classList.contains('hidden') || !cartDrawer.classList.contains('hidden');
  document.body.classList.toggle('scroll-lock', locked);
}

function showToast(message) {
  toastEl.textContent = message;
  toastEl.classList.remove('hidden');
  clearTimeout(showToast.timer);
  showToast.timer = setTimeout(() => toastEl.classList.add('hidden'), 2400);
}

function syncQueryInputs(value) {
  state.query = value;
  if (searchInput.value !== value) searchInput.value = value;
  if (heroSearchInput.value !== value) heroSearchInput.value = value;
}

function matchPriceRange(price, range) {
  if (range === 'under-200k') return price < 200000;
  if (range === '200k-500k') return price >= 200000 && price <= 500000;
  if (range === 'over-500k') return price > 500000;
  return true;
}

function hasActiveFilter() {
  return (
    state.category !== 'semua' ||
    state.status !== 'semua' ||
    state.login !== 'Semua' ||
    state.priceRange !== 'all' ||
    state.onlyWishlist ||
    state.query.trim() !== ''
  );
}

function getFilteredGames() {
  const q = state.query.trim().toLowerCase();

  const filtered = GAMES.filter((item) => {
    const matchCategory = state.category === 'semua' || item.categories.includes(state.category);
    const matchStatus = state.status === 'semua' || item.status === state.status;
    const matchLogin = state.login === 'Semua' || item.login === state.login;
    const matchPrice = matchPriceRange(item.price, state.priceRange);
    const matchWishlist = !state.onlyWishlist || state.wishlist.has(item.id);
    const haystack = [
      item.title,
      item.code,
      item.game,
      item.loginLabel,
      item.collector,
      item.skins,
      item.heroEmblem,
      item.emote,
      item.rank,
      item.description,
    ]
      .join(' ')
      .toLowerCase();
    const matchQuery = !q || haystack.includes(q);
    return matchCategory && matchStatus && matchLogin && matchPrice && matchWishlist && matchQuery;
  });

  filtered.sort((a, b) => {
    if (state.sort === 'newest') return b.releaseOrder - a.releaseOrder;
    if (state.sort === 'az') return a.sortKey.localeCompare(b.sortKey);
    if (state.sort === 'za') return b.sortKey.localeCompare(a.sortKey);
    if (state.sort === 'price-asc') return a.price - b.price;
    if (state.sort === 'price-desc') return b.price - a.price;
    return 0;
  });

  return filtered;
}

function updateBadges() {
  const wishCount = state.wishlist.size;
  wishlistBadge.textContent = String(wishCount);
  wishlistBadge.classList.toggle('hidden', wishCount === 0);
  wishlistFilterBtn.classList.toggle('active', state.onlyWishlist);
  wishlistFilterBtn.setAttribute('aria-pressed', String(state.onlyWishlist));

  const cartCount = state.cart.length;
  cartBadge.textContent = String(cartCount);
  cartBadge.classList.toggle('hidden', cartCount === 0);
  if (bottomCartBadge) {
    bottomCartBadge.textContent = String(cartCount);
    bottomCartBadge.classList.toggle('hidden', cartCount === 0);
  }
}

function renderGames() {
  const items = getFilteredGames();
  gridEl.innerHTML = '';

  const label = state.onlyWishlist ? ' Akun di Wishlist' : ' Akun';
  resultCountEl.innerHTML = `Menampilkan <span class="count-num">${items.length}</span>${label}`;
  mobileFilterIndicator.classList.toggle('hidden', !hasActiveFilter());

  if (items.length === 0) {
    emptyEl.classList.remove('hidden');
    return;
  }

  emptyEl.classList.add('hidden');

  items.forEach((item) => {
    const isSaved = state.wishlist.has(item.id);
    const isSold = item.status === 'sold';
    const card = document.createElement('article');
    card.className = `game-card${isSold ? ' is-sold' : ''}`;

    card.innerHTML = `
      <div class="card-media">
        <img class="card-media-bg" src="${escapeHtml(item.image)}" alt="" aria-hidden="true" />
        <img class="card-media-img" src="${escapeHtml(item.image)}" alt="${escapeHtml(item.title)}" loading="lazy" />
        <span class="code-badge">#${escapeHtml(item.code)}</span>
        <span class="status-badge ${isSold ? 'sold' : 'ready'}">${isSold ? 'SOLD' : 'TERSEDIA'}</span>
        ${item.badgeText ? `<span class="discount-badge">${escapeHtml(item.badgeText)}</span>` : ''}
        <button class="wishlist-btn ${isSaved ? 'saved' : ''}" type="button" data-wishlist="${escapeHtml(item.id)}" aria-label="${isSaved ? 'Hapus dari wishlist' : 'Simpan ke wishlist'}">
          <svg viewBox="0 0 20 20" fill="${isSaved ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="1.8">
            <path d="M10 17.2C10 17.2 3 12.6 3 7.4C3 5.2 4.7 3.5 6.8 3.5C8.2 3.5 9.4 4.2 10 5.3C10.6 4.2 11.8 3.5 13.2 3.5C15.3 3.5 17 5.2 17 7.4C17 12.6 10 17.2 10 17.2Z" stroke-linejoin="round" />
          </svg>
        </button>
      </div>
      <div class="card-body">
        <h3 class="card-title">${escapeHtml(item.title)}</h3>
        <div class="card-meta">
          <span>Game: ${escapeHtml(item.game)}</span>
          <span class="card-rating">★ ${escapeHtml(item.rating)}</span>
        </div>

        <hr class="card-divider" />

        <span class="price-label">HARGA</span>
        <div class="price-row">
          <span class="price-now">Rp ${formatRupiah(item.price)}</span>
          ${item.oldPrice ? `<span class="price-old">Rp ${formatRupiah(item.oldPrice)}</span>` : ''}
        </div>

        <div class="card-actions">
          <button class="btn-detail" type="button" data-detail="${escapeHtml(item.id)}">Detail</button>
          <button class="btn-quick-cart" type="button" data-add-cart="${escapeHtml(item.id)}" title="${isSold ? 'Akun sudah terjual' : 'Simpan ke keranjang'}" aria-label="Tambah ${escapeHtml(item.title)} ke keranjang" ${isSold ? 'disabled' : ''}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9">
              <path d="M3 4H5.2L7.4 14.5C7.6 15.4 8.4 16 9.3 16H18.2C19.1 16 19.9 15.4 20.1 14.5L21.5 7.5H6" stroke-linecap="round" stroke-linejoin="round" />
              <circle cx="9.5" cy="19.5" r="1.3" fill="currentColor" stroke="none" />
              <circle cx="18" cy="19.5" r="1.3" fill="currentColor" stroke="none" />
            </svg>
          </button>
        </div>
      </div>
    `;

    gridEl.appendChild(card);
  });
}

function addToCart(accountId) {
  const item = GAMES.find((g) => g.id === accountId);
  if (!item || item.status === 'sold') return;

  if (state.cart.includes(accountId)) {
    showToast(`${item.title} sudah ada di keranjang`);
    return;
  }

  state.cart.push(accountId);
  saveState();
  updateBadges();
  renderCart();
  showToast(`${item.title} masuk ke keranjang`);
}

function renderCart() {
  const validItems = state.cart
    .map((id) => GAMES.find((g) => g.id === id))
    .filter(Boolean);

  if (validItems.length === 0) {
    cartItemsEl.innerHTML =
      '<p style="color:var(--text-muted);font-size:13px;margin:0;">Keranjang masih kosong. Pilih akun favoritmu dulu.</p>';
    cartTotalEl.textContent = 'Rp 0';
    return;
  }

  let total = 0;
  cartItemsEl.innerHTML = '';

  validItems.forEach((item) => {
    total += item.price;
    const row = document.createElement('div');
    row.className = 'cart-item';
    row.innerHTML = `
      <div class="cart-item-info">
        <strong>${escapeHtml(item.title)}</strong>
        <span>Rp ${formatRupiah(item.price)}</span>
      </div>
      <button class="btn-outline" type="button" data-remove-cart="${escapeHtml(item.id)}" style="height:30px;padding:0 10px;font-size:11.5px;">Hapus</button>
    `;
    cartItemsEl.appendChild(row);
  });

  cartTotalEl.textContent = `Rp ${formatRupiah(total)}`;
}

function openModal(title, html) {
  modalTitle.textContent = title;
  modalBody.innerHTML = html;
  modalRoot.classList.remove('hidden');
  syncBodyLock();
}

function closeModal() {
  modalRoot.classList.add('hidden');
  syncBodyLock();
}

function openCartDrawer() {
  renderCart();
  cartDrawer.classList.remove('hidden');
  syncBodyLock();
}

function closeCartDrawer() {
  cartDrawer.classList.add('hidden');
  syncBodyLock();
}

function openDetailModal(accountId) {
  const item = GAMES.find((g) => g.id === accountId);
  if (!item) return;

  const isSaved = state.wishlist.has(item.id);
  const isSold = item.status === 'sold';

  openModal(
    `KODE #${item.code} — ${item.game}`,
    `
      <img class="detail-cover" src="${escapeHtml(item.image)}" alt="${escapeHtml(item.title)}" />
      <div class="detail-badges">
        <span class="detail-chip ${isSold ? 'sold' : 'ready'}">${isSold ? 'SOLD OUT' : 'STOK MASIH ✅'}</span>
        <span class="detail-chip">${escapeHtml(item.loginLabel)}</span>
        <span class="detail-chip">${escapeHtml(item.game)}</span>
      </div>
      <ul class="detail-specs">
        <li><span>Login</span><strong>${escapeHtml(item.loginLabel)}</strong></li>
        <li><span>Koleksi</span><strong>${escapeHtml(item.collector)}</strong></li>
        <li><span>Skin</span><strong>${escapeHtml(item.skins)}</strong></li>
        <li><span>Hero &amp; Emblem</span><strong>${escapeHtml(item.heroEmblem)}</strong></li>
        <li><span>Emote</span><strong>${escapeHtml(item.emote)}</strong></li>
        <li><span>Rank</span><strong>${escapeHtml(item.rank)}</strong></li>
        <li><span>Match / Like</span><strong>${escapeHtml(item.matches)}</strong></li>
        <li><span>Admin WA</span><strong>${escapeHtml(STORE.waDisplay)}</strong></li>
      </ul>
      <p class="detail-desc">${escapeHtml(item.description)}</p>
      <div class="detail-price-box">
        <div>
          <span class="price-label">HARGA AKUN</span>
          <div class="price-row">
            <span class="price-now">Rp ${formatRupiah(item.price)}</span>
          </div>
        </div>
        <button id="detail-wish-btn" class="btn-outline" type="button">${isSaved ? 'Disimpan' : 'Wishlist'}</button>
      </div>
      <div class="detail-actions">
        <button id="detail-cart-btn" class="btn-outline" type="button" ${isSold ? 'disabled' : ''}>
          + Keranjang
        </button>
        ${
          isSold
            ? `<button class="btn-accent full-width" type="button" disabled>Sudah Terjual</button>`
            : `<a class="btn-wa full-width" href="${escapeHtml(buildAccountWaUrl(item))}" target="_blank" rel="noopener noreferrer">Order / PM Admin WA</a>`
        }
      </div>
    `
  );

  document.getElementById('detail-wish-btn').addEventListener('click', (event) => {
    toggleWishlist(item.id);
    event.currentTarget.textContent = state.wishlist.has(item.id) ? 'Disimpan' : 'Wishlist';
  });

  document.getElementById('detail-cart-btn').addEventListener('click', () => {
    addToCart(item.id);
    closeModal();
  });
}

function toggleWishlist(accountId) {
  if (state.wishlist.has(accountId)) {
    state.wishlist.delete(accountId);
    showToast('Dihapus dari wishlist');
  } else {
    state.wishlist.add(accountId);
    showToast('Ditambahkan ke wishlist');
  }
  saveState();
  updateBadges();
  renderGames();
}

function resetAllFilters() {
  state.category = 'semua';
  state.status = 'semua';
  state.login = 'Semua';
  state.priceRange = 'all';
  state.onlyWishlist = false;
  syncQueryInputs('');
  loginSelect.value = 'Semua';
  priceSelect.value = 'all';

  document.querySelectorAll('#category-tabs .cat-btn').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.category === 'semua');
  });
  document.querySelectorAll('#status-tabs .status-btn').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.status === 'semua');
  });

  updateBadges();
  renderGames();
}

function openRequestModal() {
  openModal(
    `Request Akun — ${STORE.name}`,
    `
      <p class="detail-desc">Cari akun dengan spek atau budget tertentu? Tulis di bawah, langsung diteruskan ke WhatsApp admin <strong>${escapeHtml(STORE.waDisplay)}</strong>.</p>
      <label class="field-label">
        Game / Spek yang Dicari
        <input id="req-game-name" class="field-input" type="text" placeholder="Contoh: ML login Moonton, minimal 200 skin" />
      </label>
      <label class="field-label">
        Budget
        <input id="req-game-note" class="field-input" type="text" placeholder="Contoh: Rp 150.000 - Rp 250.000" />
      </label>
      <button id="submit-req-btn" class="btn-wa full-width" type="button">Kirim Request ke WA</button>
    `
  );

  document.getElementById('submit-req-btn').addEventListener('click', () => {
    const spec = document.getElementById('req-game-name').value.trim();
    const budget = document.getElementById('req-game-note').value.trim();
    if (!spec) {
      showToast('Isi game atau spek yang dicari dulu');
      return;
    }
    const text = `Halo Admin ${STORE.name}, saya mau request akun: ${spec}${budget ? ` (Budget: ${budget})` : ''}.`;
    window.open(buildWaUrl(text), '_blank', 'noopener,noreferrer');
    closeModal();
    showToast('Mengarahkan ke WhatsApp Admin...');
  });
}

function openHelpModal() {
  openModal(
    'Hubungi Admin',
    `
      <p class="detail-desc">Untuk tanya spek lengkap, cek stok masih tersedia, atau transaksi langsung silakan chat Admin <strong>${escapeHtml(STORE.name)}</strong>.</p>
      <a class="btn-wa full-width" href="${escapeHtml(buildWaUrl(`Halo Admin ${STORE.name}, saya mau tanya stok akun yang masih ready.`))}" target="_blank" rel="noopener noreferrer">Chat WA ${escapeHtml(STORE.waDisplay)}</a>
    `
  );
}

// Event Listeners
searchInput.addEventListener('input', (event) => {
  syncQueryInputs(event.target.value);
  renderGames();
});

heroSearchInput.addEventListener('input', (event) => {
  syncQueryInputs(event.target.value);
  renderGames();
});

heroSearchForm.addEventListener('submit', (event) => {
  event.preventDefault();
  document.getElementById('katalog').scrollIntoView({ behavior: 'smooth' });
  renderGames();
});

document.getElementById('category-tabs').addEventListener('click', (event) => {
  const btn = event.target.closest('[data-category]');
  if (!btn) return;
  state.category = btn.dataset.category;
  document.querySelectorAll('#category-tabs .cat-btn').forEach((el) => {
    el.classList.toggle('active', el === btn);
  });
  renderGames();
});

document.getElementById('status-tabs').addEventListener('click', (event) => {
  const btn = event.target.closest('[data-status]');
  if (!btn) return;
  state.status = btn.dataset.status;
  document.querySelectorAll('#status-tabs .status-btn').forEach((el) => {
    el.classList.toggle('active', el === btn);
  });
  renderGames();
});

loginSelect.addEventListener('change', (event) => {
  state.login = event.target.value;
  renderGames();
});

priceSelect.addEventListener('change', (event) => {
  state.priceRange = event.target.value;
  renderGames();
});

document.getElementById('reset-filters-btn').addEventListener('click', resetAllFilters);
document.getElementById('empty-reset-btn').addEventListener('click', resetAllFilters);

wishlistFilterBtn.addEventListener('click', () => {
  state.onlyWishlist = !state.onlyWishlist;
  updateBadges();
  renderGames();
  document.getElementById('katalog').scrollIntoView({ behavior: 'smooth' });
});

mobileFilterToggle.addEventListener('click', () => {
  const isOpen = filterCard.classList.toggle('open');
  mobileFilterToggle.setAttribute('aria-expanded', String(isOpen));
});

// Sort dropdown
sortBtn.addEventListener('click', () => {
  const isHidden = sortMenu.classList.toggle('hidden');
  sortBtn.setAttribute('aria-expanded', String(!isHidden));
});

sortMenu.addEventListener('click', (event) => {
  const item = event.target.closest('[data-sort]');
  if (!item) return;
  state.sort = item.dataset.sort;
  sortLabel.textContent = item.textContent;
  sortMenu.querySelectorAll('li').forEach((li) => li.classList.toggle('selected', li === item));
  sortMenu.classList.add('hidden');
  sortBtn.setAttribute('aria-expanded', 'false');
  renderGames();
});

document.addEventListener('click', (event) => {
  if (!event.target.closest('.sort-wrapper')) {
    sortMenu.classList.add('hidden');
    sortBtn.setAttribute('aria-expanded', 'false');
  }
});

// Grid delegation
gridEl.addEventListener('click', (event) => {
  const wishBtn = event.target.closest('[data-wishlist]');
  if (wishBtn) {
    toggleWishlist(wishBtn.dataset.wishlist);
    return;
  }

  const detailBtn = event.target.closest('[data-detail]');
  if (detailBtn) {
    openDetailModal(detailBtn.dataset.detail);
    return;
  }

  const cartAddBtn = event.target.closest('[data-add-cart]');
  if (cartAddBtn) {
    addToCart(cartAddBtn.dataset.addCart);
  }
});

// Cart Drawer
cartBtn.addEventListener('click', openCartDrawer);
document.getElementById('bottom-cart-btn').addEventListener('click', openCartDrawer);

cartDrawer.addEventListener('click', (event) => {
  if (event.target.hasAttribute('data-close-drawer')) {
    closeCartDrawer();
    return;
  }

  const removeBtn = event.target.closest('[data-remove-cart]');
  if (removeBtn) {
    const id = removeBtn.dataset.removeCart;
    state.cart = state.cart.filter((itemId) => itemId !== id);
    saveState();
    updateBadges();
    renderCart();
  }
});

document.getElementById('checkout-btn').addEventListener('click', () => {
  const validItems = state.cart
    .map((id) => GAMES.find((g) => g.id === id))
    .filter(Boolean);

  if (validItems.length === 0) {
    showToast('Keranjang masih kosong');
    return;
  }

  const total = validItems.reduce((sum, item) => sum + item.price, 0);
  const lines = validItems.map((item) => `- ${item.title} (Rp ${formatRupiah(item.price)})`).join('\n');
  const message =
    `Halo Admin ${STORE.name}, saya mau order akun berikut:\n${lines}\n\n` +
    `Total: Rp ${formatRupiah(total)}\nApakah stok masih tersedia?`;

  window.open(buildWaUrl(message), '_blank', 'noopener,noreferrer');
  closeCartDrawer();
});

// Modals & Nav actions
document.getElementById('request-game-btn').addEventListener('click', openRequestModal);
document.getElementById('nav-request-btn').addEventListener('click', openRequestModal);
document.getElementById('bottom-request-btn').addEventListener('click', openRequestModal);

document.getElementById('nav-help-btn').addEventListener('click', openHelpModal);
document.getElementById('bottom-help-btn').addEventListener('click', openHelpModal);

modalRoot.addEventListener('click', (event) => {
  if (event.target.hasAttribute('data-close-modal')) {
    closeModal();
  }
});

document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') {
    if (!modalRoot.classList.contains('hidden')) closeModal();
    if (!cartDrawer.classList.contains('hidden')) closeCartDrawer();
    sortMenu.classList.add('hidden');
    sortBtn.setAttribute('aria-expanded', 'false');
  }
});

document.querySelectorAll('.nav-link[data-nav]').forEach((link) => {
  link.addEventListener('click', () => {
    document.querySelectorAll('.nav-link[data-nav]').forEach((el) => el.classList.toggle('active', el === link));
  });
});

document.querySelectorAll('.bottom-nav-item[data-bottom-nav]').forEach((link) => {
  link.addEventListener('click', () => {
    document.querySelectorAll('.bottom-nav-item[data-bottom-nav]').forEach((el) => el.classList.toggle('active', el === link));
  });
});

// Footer category shortcut
document.querySelectorAll('[data-footer-category]').forEach((link) => {
  link.addEventListener('click', () => {
    const targetCategory = link.dataset.footerCategory;
    state.category = targetCategory;
    state.onlyWishlist = false;
    document.querySelectorAll('#category-tabs .cat-btn').forEach((el) => {
      el.classList.toggle('active', el.dataset.category === targetCategory);
    });
    updateBadges();
    renderGames();
  });
});

// Init
updateBadges();
renderCart();
renderGames();