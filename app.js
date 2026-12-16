const GAMES = [
  {
    id: 'wukong',
    title: 'Black Myth: Wukong',
    sortKey: 'black myth wukong',
    rating: '4.8',
    ratingNum: 4.8,
    oldPrice: 699999,
    price: 25000,
    discount: '-96%',
    image: './assets/wukong.svg',
    categories: ['semua', 'baru', 'terlaris', 'offline'],
    genres: ['Action', 'RPG', 'Adventure'],
    onlineBadge: false,
  },
  {
    id: 'fc27',
    title: 'EA SPORTS FC™ 27',
    sortKey: 'ea sports fc 27',
    rating: '4.5',
    ratingNum: 4.5,
    oldPrice: 799000,
    price: 30000,
    discount: '-96%',
    image: './assets/fc27.svg',
    categories: ['semua', 'baru', 'terlaris', 'online', 'offline'],
    genres: ['Sports', 'Simulation'],
    onlineBadge: false,
  },
  {
    id: 'fivem',
    title: 'GTA V + Rockstar Akun (Fivem)',
    sortKey: 'gta v rockstar akun fivem',
    rating: '4.5',
    ratingNum: 4.5,
    oldPrice: 439000,
    price: 50000,
    discount: '-89%',
    image: './assets/fivem.svg',
    categories: ['semua', 'terlaris', 'online'],
    genres: ['Action', 'Adventure', 'Racing'],
    onlineBadge: true,
  },
  {
    id: 'hanako',
    title: "[Chilla's Art] Hanako | 花子さん",
    sortKey: 'hanako chillas art',
    rating: '3.6',
    ratingNum: 3.6,
    oldPrice: 74000,
    price: 7000,
    discount: '-91%',
    image: './assets/hanako.svg',
    categories: ['semua', 'offline'],
    genres: ['Horror', 'Indie'],
    onlineBadge: false,
  },
];

const state = {
  category: 'semua',
  genre: 'Semua',
  sort: 'az',
  query: '',
  wishlist: new Set(),
  cart: [],
  spotlightIndex: 0,
};

const gridEl = document.getElementById('games-grid');
const emptyEl = document.getElementById('empty-state');
const resultCountEl = document.getElementById('result-count');
const quickResetBtn = document.getElementById('quick-reset-btn');
const searchInput = document.getElementById('search-input');
const sortBtn = document.getElementById('sort-btn');
const sortLabel = document.getElementById('sort-label');
const sortMenu = document.getElementById('sort-menu');
const cartBtn = document.getElementById('cart-btn');
const cartBadge = document.getElementById('cart-badge');
const cartDrawer = document.getElementById('cart-drawer');
const cartItemsEl = document.getElementById('cart-items');
const cartTotalEl = document.getElementById('cart-total');
const modalRoot = document.getElementById('modal-root');
const modalTitle = document.getElementById('modal-title');
const modalBody = document.getElementById('modal-body');
const toastEl = document.getElementById('toast');

function formatRupiah(value) {
  return value.toLocaleString('id-ID');
}

function showToast(message) {
  toastEl.textContent = message;
  toastEl.classList.remove('hidden');
  clearTimeout(showToast.timer);
  showToast.timer = setTimeout(() => toastEl.classList.add('hidden'), 2400);
}

function getFilteredGames() {
  const q = state.query.trim().toLowerCase();
  const filtered = GAMES.filter((game) => {
    const matchCategory = state.category === 'semua' || game.categories.includes(state.category);
    const matchGenre = state.genre === 'Semua' || game.genres.includes(state.genre);
    const matchQuery = !q || game.title.toLowerCase().includes(q);
    return matchCategory && matchGenre && matchQuery;
  });

  filtered.sort((a, b) => {
    if (state.sort === 'az') return a.sortKey.localeCompare(b.sortKey);
    if (state.sort === 'za') return b.sortKey.localeCompare(a.sortKey);
    if (state.sort === 'price-asc') return a.price - b.price;
    if (state.sort === 'rating-desc') return b.ratingNum - a.ratingNum;
    return 0;
  });

  return filtered;
}

function renderGames() {
  const games = getFilteredGames();
  gridEl.innerHTML = '';

  const hasFilter = state.category !== 'semua' || state.genre !== 'Semua' || state.query.trim() !== '';
  quickResetBtn.classList.toggle('hidden', !hasFilter);
  resultCountEl.textContent = `Menampilkan ${games.length} game siap main`;

  if (games.length === 0) {
    emptyEl.classList.remove('hidden');
    return;
  }

  emptyEl.classList.add('hidden');

  games.forEach((game, idx) => {
    const isSaved = state.wishlist.has(game.id);
    const card = document.createElement('article');
    card.className = 'game-card';
    card.style.setProperty('--stagger', `${idx * 0.08}s`);
    card.innerHTML = `
      <div class="card-media">
        <img src="${game.image}" alt="${game.title}" />
        ${game.onlineBadge ? '<span class="online-badge">ONLINE</span>' : ''}
        <button class="wishlist-btn ${isSaved ? 'saved' : ''}" type="button" data-wishlist="${game.id}" aria-label="Simpan ke wishlist">
          <svg viewBox="0 0 20 20" fill="${isSaved ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="1.8">
            <path d="M10 17.2C10 17.2 3 12.6 3 7.4C3 5.2 4.7 3.5 6.8 3.5C8.2 3.5 9.4 4.2 10 5.3C10.6 4.2 11.8 3.5 13.2 3.5C15.3 3.5 17 5.2 17 7.4C17 12.6 10 17.2 10 17.2Z" stroke-linejoin="round" />
          </svg>
        </button>
        <span class="discount-ribbon">${game.discount}</span>
      </div>
      <div class="card-body">
        <div>
          <div class="card-tags">
            ${game.genres.slice(0, 2).map((g) => `<span class="mini-tag">${g}</span>`).join('')}
          </div>
          <div class="card-top">
            <h3 class="card-title">${game.title}</h3>
            <span class="card-rating">
              <svg viewBox="0 0 20 20" fill="currentColor">
                <path d="M10 2.5L12.3 7.2L17.5 7.9L13.7 11.6L14.6 16.8L10 14.3L5.4 16.8L6.3 11.6L2.5 7.9L7.7 7.2L10 2.5Z" />
              </svg>
              ${game.rating}
            </span>
          </div>
        </div>
        <div class="card-bottom">
          <div class="price-block">
            <span class="price-old">Rp ${formatRupiah(game.oldPrice)}</span>
            <span class="price-now"><span class="rp">Rp</span>${formatRupiah(game.price)}</span>
          </div>
          <button class="add-cart-btn" type="button" data-add-cart="${game.id}" aria-label="Tambah ${game.title} ke keranjang">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
              <path d="M3 4H5.2L7.4 14.5C7.6 15.4 8.4 16 9.3 16H18.2C19.1 16 19.9 15.4 20.1 14.5L21.5 7.5H6" stroke-linecap="round" stroke-linejoin="round" />
              <circle cx="9.5" cy="19.5" r="1.3" fill="currentColor" stroke="none" />
              <circle cx="18" cy="19.5" r="1.3" fill="currentColor" stroke="none" />
            </svg>
            Beli
          </button>
        </div>
      </div>
    `;

    attachCardTilt(card);
    gridEl.appendChild(card);
    observeCard(card);
  });
}

// 3D Tilt + Cursor Spotlight Effect (hover-capable pointers only)
function attachCardTilt(card) {
  if (!window.matchMedia('(hover: hover)').matches) return;

  card.addEventListener('mousemove', (event) => {
    const rect = card.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;
    const rotateY = ((x / rect.width) - 0.5) * 6;
    const rotateX = ((y / rect.height) - 0.5) * -6;
    card.style.setProperty('--mx', `${x}px`);
    card.style.setProperty('--my', `${y}px`);
    card.style.transform = `perspective(900px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg) translateY(-4px)`;
  });

  card.addEventListener('mouseleave', () => {
    card.style.transform = '';
  });
}

// Scroll-triggered Reveal
const cardObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('in-view');
        cardObserver.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.12 }
);

function observeCard(card) {
  cardObserver.observe(card);
}

// Hero Spotlight Carousel
const spotlightCard = document.getElementById('spotlight-card');
const spotlightImg = document.getElementById('spotlight-img');
const spotlightDiscount = document.getElementById('spotlight-discount');
const spotlightGenre = document.getElementById('spotlight-genre');
const spotlightRating = document.getElementById('spotlight-rating');
const spotlightTitle = document.getElementById('spotlight-title');
const spotlightOld = document.getElementById('spotlight-old');
const spotlightPrice = document.getElementById('spotlight-price');
const spotlightThumbs = document.getElementById('spotlight-dots');

function renderSpotlight(index) {
  state.spotlightIndex = (index + GAMES.length) % GAMES.length;
  const game = GAMES[state.spotlightIndex];

  spotlightCard.classList.add('switching');
  setTimeout(() => {
    spotlightImg.src = game.image;
    spotlightImg.alt = game.title;
    spotlightDiscount.textContent = game.discount;
    spotlightGenre.textContent = game.genres.join(' • ');
    spotlightRating.textContent = game.rating;
    spotlightTitle.textContent = game.title;
    spotlightOld.textContent = `Rp ${formatRupiah(game.oldPrice)}`;
    spotlightPrice.textContent = formatRupiah(game.price);
    spotlightCard.classList.remove('switching');
  }, 150);

  spotlightThumbs.querySelectorAll('.thumb-btn').forEach((btn, i) => {
    btn.classList.toggle('active', i === state.spotlightIndex);
  });
}

function initSpotlight() {
  spotlightThumbs.innerHTML = GAMES.map(
    (g, i) => `
      <button class="thumb-btn ${i === 0 ? 'active' : ''}" type="button" data-spotlight="${i}" aria-label="Lihat ${g.title}">
        <img src="${g.image}" alt="${g.title}" />
      </button>
    `
  ).join('');

  spotlightThumbs.addEventListener('click', (event) => {
    const btn = event.target.closest('[data-spotlight]');
    if (!btn) return;
    renderSpotlight(Number(btn.dataset.spotlight));
    restartSpotlightTimer();
  });

  document.getElementById('spotlight-buy-btn').addEventListener('click', () => {
    const game = GAMES[state.spotlightIndex];
    state.cart.push(game);
    renderCart();
    showToast(`${game.title} masuk ke keranjang`);
  });

  restartSpotlightTimer();
}

let spotlightTimer = null;
function restartSpotlightTimer() {
  clearInterval(spotlightTimer);
  spotlightTimer = setInterval(() => {
    renderSpotlight(state.spotlightIndex + 1);
  }, 4500);
}

// Animated Hero Counters
function animateCounters() {
  document.querySelectorAll('.stat-num').forEach((el) => {
    const target = Number(el.dataset.target);
    const suffix = el.dataset.suffix || '';
    const start = performance.now();
    const duration = 900;

    function tick(now) {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      el.textContent = `${Math.round(target * eased)}${suffix}`;
      if (progress < 1) requestAnimationFrame(tick);
    }

    requestAnimationFrame(tick);
  });
}

function renderCart() {
  cartBadge.textContent = String(state.cart.length);
  cartBadge.classList.toggle('hidden', state.cart.length === 0);
  const bottomBadge = document.getElementById('bottom-cart-badge');
  if (bottomBadge) {
    bottomBadge.textContent = String(state.cart.length);
    bottomBadge.classList.toggle('hidden', state.cart.length === 0);
  }

  if (state.cart.length === 0) {
    cartItemsEl.innerHTML = '<p style="color: var(--text-muted); font-size: 13px;">Keranjang masih kosong. Pilih game favoritmu dulu.</p>';
    cartTotalEl.textContent = 'Rp 0';
    return;
  }

  let total = 0;
  cartItemsEl.innerHTML = '';
  state.cart.forEach((item, index) => {
    total += item.price;
    const row = document.createElement('div');
    row.className = 'cart-item';
    row.innerHTML = `
      <div class="cart-item-info">
        <strong>${item.title}</strong>
        <span>Rp ${formatRupiah(item.price)}</span>
      </div>
      <button class="btn-secondary" type="button" data-remove-cart="${index}" style="height:30px;padding:0 10px;font-size:12px;">Hapus</button>
    `;
    cartItemsEl.appendChild(row);
  });

  cartTotalEl.textContent = `Rp ${formatRupiah(total)}`;
}

function openModal(title, html) {
  modalTitle.textContent = title;
  modalBody.innerHTML = html;
  modalRoot.classList.remove('hidden');
}

function closeModal() {
  modalRoot.classList.add('hidden');
}

function resetAllFilters() {
  state.category = 'semua';
  state.genre = 'Semua';
  state.query = '';
  searchInput.value = '';
  const mobileSearch = document.getElementById('mobile-search-input');
  if (mobileSearch) mobileSearch.value = '';
  document.querySelectorAll('#category-tabs .side-pill').forEach((el) => el.classList.toggle('active', el.dataset.category === 'semua'));
  document.querySelectorAll('#genre-tabs .chip').forEach((el) => el.classList.toggle('active', el.dataset.genre === 'Semua'));
  renderGames();
}

// Category tabs
document.getElementById('category-tabs').addEventListener('click', (event) => {
  const btn = event.target.closest('[data-category]');
  if (!btn) return;
  state.category = btn.dataset.category;
  document.querySelectorAll('#category-tabs .side-pill').forEach((el) => el.classList.toggle('active', el === btn));
  renderGames();
});

// Quick nav Deals link
document.querySelectorAll('[data-quick-cat]').forEach((link) => {
  link.addEventListener('click', () => {
    state.category = link.dataset.quickCat;
    document.querySelectorAll('#category-tabs .side-pill').forEach((el) => el.classList.toggle('active', el.dataset.category === state.category));
    renderGames();
  });
});

// Genre tabs
document.getElementById('genre-tabs').addEventListener('click', (event) => {
  const btn = event.target.closest('[data-genre]');
  if (!btn) return;
  state.genre = btn.dataset.genre;
  document.querySelectorAll('#genre-tabs .chip').forEach((el) => el.classList.toggle('active', el === btn));
  renderGames();
});

// Search (desktop + mobile)
searchInput.addEventListener('input', (event) => {
  state.query = event.target.value;
  const mobileSearch = document.getElementById('mobile-search-input');
  if (mobileSearch && mobileSearch.value !== state.query) {
    mobileSearch.value = state.query;
  }
  renderGames();
});

const mobileSearchInput = document.getElementById('mobile-search-input');
const mobileSearchBar = document.getElementById('mobile-search-bar');
const mobileSearchToggle = document.getElementById('mobile-search-toggle');

if (mobileSearchToggle && mobileSearchBar && mobileSearchInput) {
  mobileSearchToggle.addEventListener('click', () => {
    const isHidden = mobileSearchBar.classList.toggle('hidden');
    if (!isHidden) {
      mobileSearchInput.focus();
    }
  });

  mobileSearchInput.addEventListener('input', (event) => {
    state.query = event.target.value;
    if (searchInput.value !== state.query) {
      searchInput.value = state.query;
    }
    renderGames();
  });
}

document.getElementById('reset-filters-btn').addEventListener('click', resetAllFilters);
quickResetBtn.addEventListener('click', resetAllFilters);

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

// Card actions
gridEl.addEventListener('click', (event) => {
  const wishBtn = event.target.closest('[data-wishlist]');
  if (wishBtn) {
    const id = wishBtn.dataset.wishlist;
    if (state.wishlist.has(id)) {
      state.wishlist.delete(id);
      showToast('Dihapus dari wishlist');
    } else {
      state.wishlist.add(id);
      showToast('Ditambahkan ke wishlist');
    }
    renderGames();
    return;
  }

  const cartAddBtn = event.target.closest('[data-add-cart]');
  if (cartAddBtn) {
    const game = GAMES.find((g) => g.id === cartAddBtn.dataset.addCart);
    if (!game) return;
    state.cart.push(game);
    renderCart();
    showToast(`${game.title} masuk ke keranjang`);
  }
});

// Cart Drawer
cartBtn.addEventListener('click', () => {
  renderCart();
  cartDrawer.classList.remove('hidden');
});

cartDrawer.addEventListener('click', (event) => {
  if (event.target.hasAttribute('data-close-drawer')) {
    cartDrawer.classList.add('hidden');
    return;
  }
  const removeBtn = event.target.closest('[data-remove-cart]');
  if (removeBtn) {
    state.cart.splice(Number(removeBtn.dataset.removeCart), 1);
    renderCart();
  }
});

document.getElementById('checkout-btn').addEventListener('click', () => {
  if (state.cart.length === 0) {
    showToast('Keranjang masih kosong');
    return;
  }
  cartDrawer.classList.add('hidden');
  showToast('Checkout demo laizy siap — silakan masuk terlebih dahulu');
});

function openRequestModal() {
  openModal(
    'Request Game Gratis — laizy',
    `
      <p style="margin:0;color:var(--text-muted);font-size:13px;">Masukkan judul game yang ingin ditambahkan ke katalog <strong>laizy</strong>.</p>
      <label class="field-label">
        Nama Game
        <input id="req-game-name" class="field-input" type="text" placeholder="Contoh: Elden Ring: Nightreign" />
      </label>
      <label class="field-label">
        Platform / Catatan
        <input id="req-game-note" class="field-input" type="text" placeholder="Steam / Epic / Online" />
      </label>
      <button id="submit-req-btn" class="btn-blue full-width" type="button">Kirim Request</button>
    `
  );
  document.getElementById('submit-req-btn').addEventListener('click', () => {
    const name = document.getElementById('req-game-name').value.trim();
    if (!name) {
      showToast('Isi nama game terlebih dahulu');
      return;
    }
    closeModal();
    showToast(`Request "${name}" berhasil dikirim ke laizy!`);
  });
}

document.getElementById('request-game-btn').addEventListener('click', openRequestModal);
document.getElementById('hero-request-btn').addEventListener('click', openRequestModal);
const bottomReqBtn = document.getElementById('bottom-request-btn');
if (bottomReqBtn) bottomReqBtn.addEventListener('click', openRequestModal);

const bottomCartBtn = document.getElementById('bottom-cart-btn');
if (bottomCartBtn) {
  bottomCartBtn.addEventListener('click', () => {
    renderCart();
    cartDrawer.classList.remove('hidden');
  });
}

document.querySelectorAll('[data-bottom-nav]').forEach((item) => {
  item.addEventListener('click', () => {
    document.querySelectorAll('[data-bottom-nav]').forEach((el) => el.classList.toggle('active', el === item));
  });
});

// Login Modal
document.getElementById('login-btn').addEventListener('click', () => {
  openModal(
    'Masuk / Daftar laizy',
    `
      <label class="field-label">
        Email
        <input class="field-input" type="email" placeholder="kamu@email.com" />
      </label>
      <label class="field-label">
        Password
        <input class="field-input" type="password" placeholder="••••••••" />
      </label>
      <button id="submit-login-btn" class="btn-primary full-width" style="margin-top:4px;" type="button">Masuk Sekarang</button>
    `
  );
  document.getElementById('submit-login-btn').addEventListener('click', () => {
    closeModal();
    showToast('Mode demo laizy aktif');
  });
});

// Help Widget & Mobile Help Dock Button
function openHelpModal() {
  openModal(
    'Butuh Bantuan?',
    `
      <p style="margin:0;color:var(--text-muted);font-size:13px;line-height:1.5;">Tim support <strong>laizy</strong> siap membantu transaksi, aktivasi akun, dan request game gratis setiap hari.</p>
      <button id="help-chat-btn" class="btn-primary full-width" type="button">Mulai Live Chat</button>
    `
  );
  document.getElementById('help-chat-btn').addEventListener('click', () => {
    closeModal();
    showToast('Menghubungkan ke CS laizy...');
  });
}

document.getElementById('help-btn').addEventListener('click', openHelpModal);
const bottomHelpBtn = document.getElementById('bottom-help-btn');
if (bottomHelpBtn) bottomHelpBtn.addEventListener('click', openHelpModal);

modalRoot.addEventListener('click', (event) => {
  if (event.target.hasAttribute('data-close-modal')) {
    closeModal();
  }
});

// Constellation particle background
function initConstellation() {
  const canvas = document.getElementById('constellation-bg');
  const ctx = canvas.getContext('2d');
  let width = 0;
  let height = 0;
  let nodes = [];

  function resize() {
    width = canvas.width = window.innerWidth;
    height = canvas.height = window.innerHeight;
    const count = Math.max(30, Math.floor((width * height) / 34000));
    nodes = Array.from({ length: count }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * 0.28,
      vy: (Math.random() - 0.5) * 0.28,
      r: Math.random() * 1.4 + 0.7,
    }));
  }

  function draw() {
    ctx.clearRect(0, 0, width, height);
    const maxDist = 155;

    for (let i = 0; i < nodes.length; i++) {
      const a = nodes[i];
      a.x += a.vx;
      a.y += a.vy;
      if (a.x < 0 || a.x > width) a.vx *= -1;
      if (a.y < 0 || a.y > height) a.vy *= -1;

      for (let j = i + 1; j < nodes.length; j++) {
        const b = nodes[j];
        const dist = Math.hypot(a.x - b.x, a.y - b.y);
        if (dist < maxDist) {
          const alpha = (1 - dist / maxDist) * 0.14;
          ctx.strokeStyle = `rgba(196, 181, 253, ${alpha.toFixed(3)})`;
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.stroke();
        }
      }

      ctx.fillStyle = 'rgba(244, 114, 182, 0.35)';
      ctx.beginPath();
      ctx.arc(a.x, a.y, a.r, 0, Math.PI * 2);
      ctx.fill();
    }

    requestAnimationFrame(draw);
  }

  resize();
  window.addEventListener('resize', resize);
  requestAnimationFrame(draw);
}

renderGames();
initSpotlight();
animateCounters();
initConstellation();
