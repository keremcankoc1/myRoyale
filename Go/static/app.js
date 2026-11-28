let currentTag = "";
let activeTab = "playerStats";
let cachedCards = [];
let cachedRecommendedDecks = [];
let currentArchetypeFilter = "all";
let currentCardFilter = "all";
let currentCardSearch = "";
let currentCardSort = "level";

// Tek tip Lucide-tarzı SVG ikon seti
const SVG_ICONS = {
  shield: `<svg class="ui-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>`,
  mapPin: `<svg class="ui-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>`,
  crown: `<svg class="ui-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 18l1-11 5.5 4.5L12 5l3.5 6.5L21 7l1 11H2z"/><path d="M2 21h20"/></svg>`,
  trophy: `<svg class="ui-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6"/><path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18"/><path d="M4 22h16"/><path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22"/><path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22"/><path d="M18 2H6v7a6 6 0 0 0 12 0V2z"/></svg>`,
  medal: `<svg class="ui-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="14" r="6"/><path d="M8.5 8.5L6 2h12l-2.5 6.5"/></svg>`,
  castle: `<svg class="ui-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 21h18"/><path d="M5 21V7l2-2h10l2 2v14"/><path d="M9 21v-5a3 3 0 0 1 6 0v5"/><path d="M5 7h14"/></svg>`,
  swords: `<svg class="ui-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="14.5 17.5 3 6 3 3 6 3 17.5 14.5"/><line x1="13" y1="19" x2="19" y2="13"/><line x1="16" y1="16" x2="20" y2="20"/><line x1="19" y1="21" x2="21" y2="19"/><polyline points="14.5 6.5 18 3 21 3 21 6 17.5 9.5"/><line x1="5" y1="14" x2="9" y2="18"/><line x1="7" y1="17" x2="4" y2="20"/><line x1="3" y1="19" x2="5" y2="21"/></svg>`,
  percent: `<svg class="ui-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="19" y1="5" x2="5" y2="19"/><circle cx="6.5" cy="6.5" r="2.5"/><circle cx="17.5" cy="17.5" r="2.5"/></svg>`,
  heart: `<svg class="ui-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>`,
  droplet: `<img class="elixir-inline-icon" src="images/elixir-drop.png" alt="İksir" />`,
  refresh: `<svg class="ui-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="23 4 23 10 17 10"/><polyline points="1 20 1 14 7 14"/><path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15"/></svg>`,
  copy: `<svg class="ui-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>`,
  check: `<svg class="ui-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>`,
  zap: `<svg class="ui-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>`,
  flame: `<svg class="ui-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z"/></svg>`,
  target: `<svg class="ui-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/></svg>`,
  crosshair: `<svg class="ui-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="22" y1="12" x2="18" y2="12"/><line x1="6" y1="12" x2="2" y2="12"/><line x1="12" y1="6" x2="12" y2="2"/><line x1="12" y1="22" x2="12" y2="18"/></svg>`,
  split: `<svg class="ui-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="16 3 21 3 21 8"/><line x1="4" y1="20" x2="21" y2="3"/><polyline points="21 16 21 21 16 21"/><line x1="15" y1="15" x2="21" y2="21"/><line x1="4" y1="4" x2="9" y2="9"/></svg>`,
  search: `<svg class="ui-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>`,
  sparkles: `<svg class="ui-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l1.9 5.8h6.1l-4.9 3.6 1.9 5.8L12 14.6 7 18.2l1.9-5.8L4 8.8h6.1L12 3z"/></svg>`,
};

// DOM Elemanları
const topbar = document.getElementById("topbar");
const landingView = document.getElementById("landingView");
const dashboardView = document.getElementById("dashboardView");
const topbarSearch = document.getElementById("topbarSearch");
const landingForm = document.getElementById("landingForm");
const tagInput = document.getElementById("tagInput");
const miniTagInput = document.getElementById("miniTagInput");
const miniSearchBtn = document.getElementById("miniSearchBtn");
const landingError = document.getElementById("landingError");
const dashboardError = document.getElementById("dashboardError");
const loadingOverlay = document.getElementById("loadingOverlay");
const brandHome = document.getElementById("brandHome");
const changePlayerBtn = document.getElementById("changePlayerBtn");
const tagHelpBtn = document.getElementById("tagHelpBtn");
const tagHelpPopover = document.getElementById("tagHelpPopover");
const trySampleBtn = document.getElementById("trySampleBtn");

// Rol Türkçe etiketleri
const ROLE_LABELS = {
  win_condition: "Ana Atak",
  semi_win_con: "Yarı Atak",
  small_spell: "Küçük Büyü",
  big_spell: "Büyük Büyü",
  utility_spell: "Özel Büyü",
  air_defense: "Hava Savunması",
  mini_tank: "Mini Tank",
  heavy_tank: "Ağır Tank",
  tank_killer: "Tank Eritici",
  building: "Bina",
  swarm: "Sürü",
  cycle: "Döngü",
  support: "Destek",
};

function isCardEvo(card) {
  return card.evolutionLevel === 1 || card.evolutionLevel === 3;
}

function isCardHeroOrChamp(card) {
  return card.rarity === "champion" || card.evolutionLevel === 2 || card.evolutionLevel === 3;
}

// visualMode: "evo" | "hero" | "normal"
function getCardImageUrls(card, visualMode) {
  const slug = card.name
    .toLowerCase()
    .replace(/\./g, "")
    .replace(/'/g, "")
    .replace(/\s+/g, "-");

  const cdnNormal = `https://royaleapi.github.io/cr-api-assets/cards/${slug}.png`;
  const cdnEvo = `https://royaleapi.github.io/cr-api-assets/cards/${slug}-ev1.png`;

  const apiNormal = card.iconUrls && card.iconUrls.medium ? card.iconUrls.medium : cdnNormal;
  const apiEvo = card.iconUrls && card.iconUrls.evolutionMedium ? card.iconUrls.evolutionMedium : "";
  const apiHero = card.iconUrls && card.iconUrls.heroMedium ? card.iconUrls.heroMedium : "";

  if (visualMode === "hero") {
    if (apiHero) return { primary: apiHero, fallback: apiNormal };
    return { primary: apiNormal, fallback: cdnNormal };
  }

  if (visualMode === "evo") {
    if (apiEvo) return { primary: apiEvo, fallback: cdnEvo };
    return { primary: cdnEvo, fallback: apiNormal };
  }

  return { primary: apiNormal, fallback: cdnNormal };
}

// Destedeki 8 kartı Clash Royale slot kurallarına göre yerleştirir:
// 1. Slot (index 0): Evrim Slotu
// 2. Slot (index 1): Kahraman / Şampiyon Slotu
// 3. Slot (index 2): Evrim VEYA Kahraman/Şampiyon Slotu
function arrangeDeckForSpecialSlots(cards) {
  if (!cards || cards.length === 0) return [];

  const pool = [...cards].sort(
    (a, b) => (b.CardScore || b.level * 10) - (a.CardScore || a.level * 10)
  );
  const used = new Set();

  let slot0 = null; // 1. Slot: Sadece Evrim
  let slot1 = null; // 2. Slot: Sadece Kahraman / Şampiyon
  let slot2 = null; // 3. Slot: Evrim veya Kahraman / Şampiyon

  // Önce sadece tek özelliği olanları kendi zorunlu slotlarına yerleştir (Bukalemun Level 3 kartları joker olarak sakla)
  for (const c of pool) {
    if (!slot0 && c.evolutionLevel === 1) {
      slot0 = c;
      used.add(c.name);
      break;
    }
  }
  for (const c of pool) {
    if (!used.has(c.name) && !slot1 && (c.evolutionLevel === 2 || c.rarity === "champion")) {
      slot1 = c;
      used.add(c.name);
      break;
    }
  }

  // Eğer slot0 veya slot1 hâlâ boşsa, Level 3 (Hem Evo Hem Hero) kart varsa doldur
  for (const c of pool) {
    if (!used.has(c.name) && !slot0 && isCardEvo(c)) {
      slot0 = c;
      used.add(c.name);
      break;
    }
  }
  for (const c of pool) {
    if (!used.has(c.name) && !slot1 && isCardHeroOrChamp(c)) {
      slot1 = c;
      used.add(c.name);
      break;
    }
  }

  // 3. Slot (index 2): Kalan en güçlü Evrim VEYA Kahraman/Şampiyon
  for (const c of pool) {
    if (!used.has(c.name) && (isCardEvo(c) || isCardHeroOrChamp(c))) {
      slot2 = c;
      used.add(c.name);
      break;
    }
  }

  // Kalan normal kartları (veya slota sığmayan fazla evrimleri) sırayla topla
  const remaining = pool.filter((c) => !used.has(c.name));

  // Boş kalan özel slot varsa remaining'den normal kartla doldur (normal görünümle)
  if (!slot0 && remaining.length > 0) slot0 = remaining.shift();
  if (!slot1 && remaining.length > 0) slot1 = remaining.shift();
  if (!slot2 && remaining.length > 0) slot2 = remaining.shift();

  return [slot0, slot1, slot2, ...remaining].filter(Boolean);
}

function cleanTag(raw) {
  return raw.trim().replace(/^#/, "").toUpperCase();
}

function showError(el, msg) {
  el.textContent = msg;
  el.classList.remove("hidden");
}

function hideErrors() {
  landingError.classList.add("hidden");
  dashboardError.classList.add("hidden");
}

function showLoading(show) {
  loadingOverlay.classList.toggle("hidden", !show);
}

// Ana ekrana dön
function goHome() {
  dashboardView.classList.add("hidden");
  topbar.classList.add("hidden");
  topbarSearch.classList.add("hidden");
  landingView.classList.remove("hidden");
  hideErrors();
  tagInput.focus();
}

brandHome.addEventListener("click", goHome);
changePlayerBtn.addEventListener("click", goHome);
const mobileHomeBtn = document.getElementById("mobileHomeBtn");
if (mobileHomeBtn) {
  mobileHomeBtn.addEventListener("click", goHome);
}

// ==================== AÇIK / KOYU TEMA YÖNETİMİ ====================
function applyTheme(theme) {
  document.documentElement.setAttribute("data-theme", theme);
  localStorage.setItem("myroyale-theme", theme);
}

function toggleTheme() {
  const current = document.documentElement.getAttribute("data-theme") === "dark" ? "dark" : "light";
  applyTheme(current === "dark" ? "light" : "dark");
}

(function initTheme() {
  const saved = localStorage.getItem("myroyale-theme");
  if (saved === "dark" || saved === "light") {
    applyTheme(saved);
  } else {
    applyTheme("light");
  }
})();

const landingThemeToggle = document.getElementById("landingThemeToggle");
const topbarThemeToggle = document.getElementById("topbarThemeToggle");
if (landingThemeToggle) landingThemeToggle.addEventListener("click", toggleTheme);
if (topbarThemeToggle) topbarThemeToggle.addEventListener("click", toggleTheme);

// Kullanıcı #8GJCL2V09 şeklinde # ile yapıştırırsa baştaki # ve boşlukları anında temizle
function sanitizeTagInput(inputEl) {
  const cleaned = inputEl.value.replace(/[#\s]/g, "").toUpperCase();
  if (inputEl.value !== cleaned) {
    inputEl.value = cleaned;
  }
}

tagInput.addEventListener("input", () => sanitizeTagInput(tagInput));
miniTagInput.addEventListener("input", () => sanitizeTagInput(miniTagInput));

// "Oyuncu etiketimi nerede bulurum?" ipucu kutusu
tagHelpBtn.addEventListener("click", () => {
  tagHelpPopover.classList.toggle("hidden");
});

// "Örnek profille dene" tek tık butonu
trySampleBtn.addEventListener("click", async () => {
  tagInput.value = "8GJCL2V09";
  tagHelpPopover.classList.add("hidden");
  await startPlayerSession("8GJCL2V09", true);
});

// Landing form gönderimi
landingForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  const tag = cleanTag(tagInput.value);
  if (!tag) return;
  await startPlayerSession(tag, true);
});

// Üst çubuktaki hızlı arama
miniSearchBtn.addEventListener("click", async () => {
  const tag = cleanTag(miniTagInput.value);
  if (!tag) return;
  await startPlayerSession(tag, false);
});

miniTagInput.addEventListener("keydown", async (e) => {
  if (e.key === "Enter") {
    const tag = cleanTag(miniTagInput.value);
    if (!tag) return;
    await startPlayerSession(tag, false);
  }
});

// Sol menü sekme değişimi
document.querySelectorAll(".nav-item").forEach((btn) => {
  btn.addEventListener("click", () => {
    const tab = btn.dataset.tab;
    if (tab === activeTab) return;
    switchTab(tab);
  });
});

function getFriendlyErrorMessage(status, rawText) {
  if (status === 400) {
    return "Geçersiz oyuncu etiketi. Lütfen # işaretinden sonraki kodu kontrol et.";
  }
  if (status === 404) {
    return "Oyuncu bulunamadı. Etiketi doğru yazdığından emin ol ('O' harfi yerine '0' rakamı kullanılır).";
  }
  if (status === 403) {
    return "Clash Royale API erişimi şu an reddedildi. Lütfen biraz sonra tekrar dene.";
  }
  if (status === 429) {
    return "Çok fazla istek gönderildi. Lütfen birkaç saniye bekleyip tekrar dene.";
  }
  if (status === 503) {
    return "Clash Royale sunucuları şu an bakımda. Bakım bitince tekrar dene.";
  }
  if (status >= 500) {
    return "Sunucuda geçici bir sorun oluştu. Lütfen biraz sonra tekrar dene.";
  }
  return rawText || "Beklenmeyen bir hata oluştu. Lütfen tekrar dene.";
}

function formatCatchError(err) {
  if (err && err.isFriendly) return err.message;
  return "Sunucuya bağlanılamadı. İnternet bağlantını ve sunucunun çalıştığını kontrol et.";
}

async function startPlayerSession(tag, fromLanding) {
  hideErrors();
  currentTag = tag;
  miniTagInput.value = tag;

  if (fromLanding) {
    const btn = document.getElementById("searchBtn");
    btn.disabled = true;
    btn.querySelector("span").textContent = "Yükleniyor...";
  } else {
    showLoading(true);
  }

  try {
    const res = await fetch(`/player/${encodeURIComponent(tag)}/playerStats`);
    if (!res.ok) {
      const errText = await res.text();
      console.error("API Hatası:", res.status, errText);
      const friendlyErr = new Error(getFriendlyErrorMessage(res.status, errText));
      friendlyErr.isFriendly = true;
      throw friendlyErr;
    }
    const stats = await res.json();

    // Sol menüdeki oyuncu kutusunu güncelle
    document.getElementById("sidebarName").textContent = stats.name || tag;
    document.getElementById("sidebarTag").textContent = "#" + (stats.tag || tag);
    document.getElementById("sidebarTower").textContent = stats.kingTowerLevel || "?";

    // Dashboard'u aç ve Profil sekmesini çiz
    landingView.classList.add("hidden");
    topbar.classList.remove("hidden");
    dashboardView.classList.remove("hidden");
    topbarSearch.classList.remove("hidden");

    renderPlayerStats(stats);
    setActiveNav("playerStats");
    showPanel("playerStats");
  } catch (err) {
    const msg = "⚠️ " + formatCatchError(err);
    if (fromLanding) {
      showError(landingError, msg);
    } else {
      showError(dashboardError, msg);
    }
  } finally {
    showLoading(false);
    const btn = document.getElementById("searchBtn");
    btn.disabled = false;
    btn.querySelector("span").textContent = "Analiz Et";
  }
}

function setActiveNav(tab) {
  activeTab = tab;
  document.querySelectorAll(".nav-item").forEach((b) => {
    b.classList.toggle("active", b.dataset.tab === tab);
  });
}

function showPanel(tab) {
  document.querySelectorAll(".tab-panel").forEach((p) => p.classList.add("hidden"));
  document.getElementById(`panel-${tab}`).classList.remove("hidden");
}

async function switchTab(tab) {
  hideErrors();
  setActiveNav(tab);
  showPanel(tab);
  showLoading(true);

  try {
    const res = await fetch(`/player/${encodeURIComponent(currentTag)}/${tab}`);
    if (!res.ok) {
      const errText = await res.text();
      console.error("API Hatası:", res.status, errText);
      const friendlyErr = new Error(getFriendlyErrorMessage(res.status, errText));
      friendlyErr.isFriendly = true;
      throw friendlyErr;
    }
    const data = await res.json();

    if (tab === "playerStats") renderPlayerStats(data);
    if (tab === "deck") renderDeckPanel("panel-deck", "Aktif Savaş Destesi", "1. Slot: Evrim • 2. Slot: Kahraman/Şampiyon • 3. Slot: Esnek • Rol detayını görmek için kartlara dokun veya üzerine gel", data);
    if (tab === "generate-deck") {
      cachedRecommendedDecks = Array.isArray(data) ? data : [data];
      currentArchetypeFilter = "all";
      renderRecommendedDecks(cachedRecommendedDecks, currentArchetypeFilter);
    }
    if (tab === "cards") {
      cachedCards = data || [];
      currentCardFilter = "all";
      currentCardSearch = "";
      currentCardSort = "level";
      renderCardsCollection(cachedCards, currentCardFilter, currentCardSearch, currentCardSort);
    }
  } catch (err) {
    showError(dashboardError, "⚠️ " + formatCatchError(err));
  } finally {
    showLoading(false);
  }
}

// ==================== 1. PROFİL EKRANI ====================
function renderPlayerStats(p) {
  const winRate = p.battleCount > 0 ? ((p.wins / p.battleCount) * 100).toFixed(1) : "0.0";
  const clanName = p.clan && p.clan.name ? p.clan.name : "Klansız";
  const arenaName = p.arena && p.arena.name ? p.arena.name : "-";
  const favCardObj = p.currentFavouriteCard && p.currentFavouriteCard.name ? p.currentFavouriteCard : null;
  const favCardName = favCardObj ? favCardObj.name : "-";
  const favCardImg = favCardObj ? getCardImageUrls(favCardObj, "normal") : null;

  document.getElementById("panel-playerStats").innerHTML = `
    <div class="profile-hero">
      <div>
        <div class="hero-name">${p.name}</div>
        <div class="hero-meta">
          <span class="hero-pill">#${p.tag}</span>
          <span class="hero-pill">${SVG_ICONS.shield} ${clanName}</span>
          <span class="hero-pill">${SVG_ICONS.mapPin} ${arenaName}</span>
          <span class="hero-pill">${SVG_ICONS.crown} Seviye ${p.expLevel}</span>
        </div>
      </div>
      <div class="hero-trophies">
        <div class="hero-trophies-val">${SVG_ICONS.trophy} ${p.trophies.toLocaleString("tr-TR")}</div>
        <div class="hero-trophies-lbl">Güncel Kupa</div>
      </div>
    </div>

    <div class="stats-grid">
      <div class="stat-card gold-accent">
        <div class="stat-label">En Yüksek Kupa</div>
        <div class="stat-value"><span class="stat-icon gold">${SVG_ICONS.medal}</span>${p.bestTrophies.toLocaleString("tr-TR")}</div>
      </div>
      <div class="stat-card blue-accent">
        <div class="stat-label">Kral Kulesi Seviyesi</div>
        <div class="stat-value"><span class="stat-icon blue">${SVG_ICONS.castle}</span>${p.kingTowerLevel}</div>
      </div>
      <div class="stat-card blue-accent">
        <div class="stat-label">Galibiyet / Mağlubiyet</div>
        <div class="stat-value">
          <span class="stat-win">${p.wins.toLocaleString("tr-TR")}</span>
          <span class="stat-sep">/</span>
          <span class="stat-loss">${p.losses.toLocaleString("tr-TR")}</span>
        </div>
      </div>
      <div class="stat-card gold-accent">
        <div class="stat-label">Kazanma Oranı</div>
        <div class="stat-value"><span class="stat-icon gold">${SVG_ICONS.percent}</span>%${winRate}</div>
      </div>
      <div class="stat-card gold-accent">
        <div class="stat-label">Üç Taç Galibiyeti</div>
        <div class="stat-value"><span class="stat-icon gold">${SVG_ICONS.crown}</span>${p.threeCrownWins.toLocaleString("tr-TR")}</div>
      </div>
      <div class="stat-card blue-accent">
        <div class="stat-label">Toplam Bağış</div>
        <div class="stat-value"><span class="stat-icon blue">${SVG_ICONS.heart}</span>${p.totalDonations.toLocaleString("tr-TR")}</div>
      </div>
      <div class="stat-card blue-accent">
        <div class="stat-label">Favori Kart</div>
        <div class="stat-value fav-card-value">
          ${
            favCardImg
              ? `<img class="fav-card-thumb" src="${favCardImg.primary}" alt="${favCardName}" onerror="if(this.src !== '${favCardImg.fallback}') { this.src='${favCardImg.fallback}'; } else { this.style.display='none'; }" />`
              : ""
          }
          <span>${favCardName}</span>
        </div>
      </div>
      <div class="stat-card blue-accent">
        <div class="stat-label">Toplam Savaş</div>
        <div class="stat-value"><span class="stat-icon blue">${SVG_ICONS.swords}</span>${p.battleCount.toLocaleString("tr-TR")}</div>
      </div>
    </div>
  `;
}

// ==================== 2 & 3. DESTE PANELLERİ ====================
function getSlotVisualMode(card, slotIndex, isDeckView) {
  if (!isDeckView) {
    if (isCardHeroOrChamp(card)) return "hero";
    if (isCardEvo(card)) return "evo";
    return "normal";
  }

  if (slotIndex === 0) {
    return isCardEvo(card) ? "evo" : "normal";
  }
  if (slotIndex === 1) {
    return isCardHeroOrChamp(card) ? "hero" : "normal";
  }
  if (slotIndex === 2) {
    if (isCardHeroOrChamp(card)) return "hero";
    if (isCardEvo(card)) return "evo";
    return "normal";
  }
  return "normal";
}

function calculateFourCardCycle(cards) {
  if (!cards || cards.length === 0) return 0;
  return [...cards]
    .map((c) => Number(c.elixirCost || 0))
    .sort((a, b) => a - b)
    .slice(0, 4)
    .reduce((sum, val) => sum + val, 0);
}

function calculateDeckFitPercent(cards) {
  if (!cards || cards.length === 0) return 0;
  const avgScore = cards.reduce((sum, c) => sum + (c.CardScore || c.level * 10), 0) / cards.length;
  return Math.min(100, Math.round((avgScore / 180) * 100));
}

function isMobileDevice() {
  return /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);
}

function buildClashRoyaleDeckLink(deck) {
  const cards = deck.cards || [];
  if (cards.length !== 8 || !cards.every((c) => c.id && c.id > 0)) {
    return "";
  }
  const ids = cards.map((c) => c.id).join(";");
  return `https://link.clashroyale.com/en/?clashroyale://copyDeck?deck=${ids}&tt=159000000&l=Royals`;
}

async function copyTextToClipboard(text) {
  try {
    await navigator.clipboard.writeText(text);
  } catch {
    const ta = document.createElement("textarea");
    ta.value = text;
    document.body.appendChild(ta);
    ta.select();
    document.execCommand("copy");
    document.body.removeChild(ta);
  }
}

let activeModalDeckLink = "";

function openDeckCopyModal(deckName, deepLink) {
  const modal = document.getElementById("deckCopyModal");
  const titleEl = document.getElementById("copyModalTitle");
  const qrImg = document.getElementById("deckQrImg");
  const openLink = document.getElementById("openInGameLink");
  const copyBtn = document.getElementById("copyDeckLinkBtn");

  activeModalDeckLink = deepLink;
  titleEl.textContent = `${deckName} — Oyuna Kopyala`;
  qrImg.src = `https://api.qrserver.com/v1/create-qr-code/?size=220x220&margin=10&data=${encodeURIComponent(deepLink)}`;
  openLink.href = deepLink;
  copyBtn.textContent = "Linki Kopyala";
  copyBtn.classList.remove("copied");
  modal.classList.remove("hidden");
}

// Modal kapatma ve link kopyalama dinleyicileri
const deckCopyModal = document.getElementById("deckCopyModal");
const closeCopyModalBtn = document.getElementById("closeCopyModal");
const copyDeckLinkBtn = document.getElementById("copyDeckLinkBtn");

if (closeCopyModalBtn && deckCopyModal) {
  closeCopyModalBtn.addEventListener("click", () => deckCopyModal.classList.add("hidden"));
  deckCopyModal.addEventListener("click", (e) => {
    if (e.target === deckCopyModal) deckCopyModal.classList.add("hidden");
  });
}

if (copyDeckLinkBtn) {
  copyDeckLinkBtn.addEventListener("click", async () => {
    if (!activeModalDeckLink) return;
    await copyTextToClipboard(activeModalDeckLink);
    copyDeckLinkBtn.textContent = "✓ Link Kopyalandı!";
    copyDeckLinkBtn.classList.add("copied");
    setTimeout(() => {
      copyDeckLinkBtn.textContent = "Linki Kopyala";
      copyDeckLinkBtn.classList.remove("copied");
    }, 1800);
  });
}

async function copyDeckAction(deck, btn) {
  const cards = deck.cards || [];
  if (cards.length === 0) return;

  const deepLink = buildClashRoyaleDeckLink(deck);

  if (deepLink) {
    if (isMobileDevice()) {
      // Mobilde doğrudan Clash Royale uygulamasını aç ve desteyi kopyala!
      window.location.href = deepLink;
      return;
    }

    // PC'de hem linki panoya kopyala hem de telefonla okutulacak QR kod modalını aç
    await copyTextToClipboard(deepLink);
    openDeckCopyModal(deck.deckType || "Aktif Deste", deepLink);
    return;
  }

  // Fallback: Eğer ID cache henüz dolmadıysa kart listesini metin olarak kopyala
  const fallbackText = `${deck.deckType || "Deste"} (${deck.avgElixir ?? 0} İksir): ${cards.map((c) => c.name).join(", ")}`;
  await copyTextToClipboard(fallbackText);

  const originalHTML = btn.innerHTML;
  btn.classList.add("copied");
  btn.innerHTML = `${SVG_ICONS.check}<span>Kopyalandı!</span>`;
  setTimeout(() => {
    btn.classList.remove("copied");
    btn.innerHTML = originalHTML;
  }, 1800);
}

function buildCardHTML(card, opts = {}) {
  const { slotIndex = 0, isDeckView = false, compact = false, showSlotTag = false } = opts;
  const visualMode = getSlotVisualMode(card, slotIndex, isDeckView);
  const imgs = getCardImageUrls(card, visualMode);
  const roleText = ROLE_LABELS[card.role] || card.role || "";

  let badgeHTML = "";
  let extraClass = "";

  if (visualMode === "hero") {
    const label = card.rarity === "champion" ? "ŞAMPİYON" : "HERO";
    badgeHTML = `<div class="card-hero-badge">${label}</div>`;
    extraClass = "is-hero";
  } else if (visualMode === "evo") {
    badgeHTML = `<div class="card-evo-badge">EVO</div>`;
    extraClass = "is-evo";
  }

  const slotTagHTML =
    showSlotTag && slotIndex < 3
      ? `<div class="slot-tag slot-${slotIndex + 1}">S${slotIndex + 1}</div>`
      : "";

  const tooltipText = compact
    ? `${card.name}${roleText ? " • Rol: " + roleText : ""} • Lv. ${card.level}`
    : card.name;

  const dataAttrs = compact
    ? `data-card-name="${card.name}" data-card-role="${roleText || "Genel"}" data-card-level="${card.level}" data-card-elixir="${card.elixirCost}"`
    : "";

  return `
    <div class="cr-card ${extraClass} ${compact ? "is-interactive" : ""}" title="${tooltipText}" ${dataAttrs}>
      ${slotTagHTML}
      <div class="card-elixir">${card.elixirCost}</div>
      ${badgeHTML}
      <div class="card-img-wrap">
        <img
          class="card-img"
          src="${imgs.primary}"
          alt="${card.name}"
          loading="lazy"
          onerror="if(this.src !== '${imgs.fallback}') { this.src='${imgs.fallback}'; } else { this.style.opacity='0.25'; }"
        />
      </div>
      <div class="card-name">${card.name}</div>
      <div class="card-meta-row">
        <span class="level-badge">Lv. ${card.level}</span>
        ${!compact && roleText ? `<span class="role-badge">${roleText}</span>` : ""}
      </div>
    </div>
  `;
}

function bindCardTapTooltips(container) {
  container.querySelectorAll(".archetype-deck-card").forEach((deckCard) => {
    const infoBar = deckCard.querySelector(".deck-role-bar");
    if (!infoBar) return;

    deckCard.querySelectorAll(".cr-card.is-interactive").forEach((cardEl) => {
      cardEl.addEventListener("click", () => {
        const wasSelected = cardEl.classList.contains("is-selected");
        deckCard.querySelectorAll(".cr-card.is-selected").forEach((el) => el.classList.remove("is-selected"));

        if (wasSelected) {
          infoBar.classList.add("hidden");
          return;
        }

        cardEl.classList.add("is-selected");
        const name = cardEl.dataset.cardName || "";
        const role = cardEl.dataset.cardRole || "";
        const level = cardEl.dataset.cardLevel || "";
        const elixir = cardEl.dataset.cardElixir || "";
        infoBar.innerHTML = `<strong>${name}</strong> <span class="role-bar-pill">${role}</span> <span class="role-bar-meta">Lv. ${level} • ${elixir} İksir</span>`;
        infoBar.classList.remove("hidden");
      });
    });
  });
}

function renderDeckPanel(panelId, title, subtitle, deck) {
  const cards = deck.cards || [];
  const avgElixir = deck.avgElixir ?? 0;
  const avgLevel = deck.avgLevel ?? 0;
  const fourCardCycle = calculateFourCardCycle(cards);

  const panel = document.getElementById(panelId);
  panel.innerHTML = `
    <div class="section-header">
      <div>
        <h2 class="section-title">${title}</h2>
        <p class="section-subtitle">${subtitle}</p>
      </div>
    </div>
    <div class="archetype-deck-card active-deck-frame">
      <div class="archetype-deck-header active-deck-header">
        <div class="archetype-deck-title">
          <span class="archetype-icon">${SVG_ICONS.crown}</span>
          <h3>Aktif Deste</h3>
        </div>
        <div class="archetype-stats active-deck-stats">
          <span class="mini-pill elixir" title="Ortalama İksir">${SVG_ICONS.droplet} ${avgElixir}</span>
          <span class="mini-pill cycle" title="4-Kart Döngü Maliyeti">${SVG_ICONS.refresh} ${fourCardCycle}</span>
          <span class="mini-pill level" title="Ortalama Seviye">${SVG_ICONS.crown} ${avgLevel}</span>
          <button type="button" class="btn-copy-sm btn-copy-primary" id="copyActiveDeckBtn" title="Desteyi Oyuna Kopyala">
            ${SVG_ICONS.copy}
            <span>Desteyi Kopyala</span>
          </button>
        </div>
      </div>
      <div class="deck-grid compact">
        ${cards.map((c, idx) => buildCardHTML(c, { slotIndex: idx, isDeckView: true, compact: true, showSlotTag: true })).join("")}
      </div>
      <div class="deck-role-bar hidden"></div>
    </div>
  `;

  const copyBtn = document.getElementById("copyActiveDeckBtn");
  if (copyBtn) {
    copyBtn.addEventListener("click", () => copyDeckAction(deck, copyBtn));
  }
  bindCardTapTooltips(panel);
}

const ARCHETYPE_ICONS = {
  Control: SVG_ICONS.shield,
  Cycle: SVG_ICONS.zap,
  Beatdown: SVG_ICONS.flame,
  Bait: SVG_ICONS.target,
  "Bridge Spam": SVG_ICONS.swords,
  Siege: SVG_ICONS.crosshair,
  "Split-Lane": SVG_ICONS.split,
};

function renderRecommendedDecks(decks, activeArchetype = "all") {
  const panel = document.getElementById("panel-generate-deck");
  const allDecks = decks || [];
  const visibleDecks =
    activeArchetype === "all"
      ? allDecks
      : allDecks.filter((d) => (d.deckType || "") === activeArchetype);

  const filterPillsHTML = [
    `<button class="filter-btn ${activeArchetype === "all" ? "active" : ""}" data-archetype="all">Tümü (${allDecks.length})</button>`,
    ...allDecks.map((d) => {
      const name = d.deckType || "Deste";
      const icon = ARCHETYPE_ICONS[name] || SVG_ICONS.sparkles;
      return `<button class="filter-btn ${activeArchetype === name ? "active" : ""}" data-archetype="${name}">${icon} ${name}</button>`;
    }),
  ].join("");

  const decksHTML = visibleDecks
    .map((deck, i) => {
      const cards = deck.cards || [];
      const deckName = deck.deckType || "Önerilen Deste";
      const icon = ARCHETYPE_ICONS[deckName] || SVG_ICONS.sparkles;
      const avgElixir = deck.avgElixir ?? 0;
      const avgLevel = deck.avgLevel ?? 0;
      const fitPct = calculateDeckFitPercent(cards);

      return `
        <div class="archetype-deck-card ${activeArchetype !== "all" ? "single-focus" : ""}">
          <div class="archetype-deck-header">
            <div class="archetype-deck-title">
              <span class="archetype-icon">${icon}</span>
              <h3>${deckName}</h3>
            </div>
            <div class="archetype-stats">
              <span class="mini-pill elixir" title="Ortalama İksir">${SVG_ICONS.droplet} ${avgElixir}</span>
              <span class="mini-pill level" title="Ortalama Seviye">${SVG_ICONS.crown} ${avgLevel}</span>
              <span class="mini-pill fit" title="Koleksiyon Uyum Skoru">${SVG_ICONS.sparkles} %${fitPct}</span>
              <button type="button" class="btn-copy-sm" data-deck-idx="${i}" title="Desteyi Kopyala">
                ${SVG_ICONS.copy}
                <span>Kopyala</span>
              </button>
            </div>
          </div>
          <div class="deck-grid compact">
            ${cards.map((c, idx) => buildCardHTML(c, { slotIndex: idx, isDeckView: true, compact: true, showSlotTag: false })).join("")}
          </div>
          <div class="deck-role-bar hidden"></div>
        </div>
      `;
    })
    .join("");

  panel.innerHTML = `
    <div class="section-header">
      <div>
        <h2 class="section-title">Önerilen Desteler</h2>
        <p class="section-subtitle">Kart seviyene göre ${allDecks.length} arketip • Rol detayını görmek için kartlara dokun veya üzerine gel</p>
      </div>
    </div>
    <div class="filter-bar archetype-filter-bar">
      ${filterPillsHTML}
    </div>
    <div class="recommended-decks-grid">
      ${decksHTML}
    </div>
  `;

  panel.querySelectorAll("[data-archetype]").forEach((btn) => {
    btn.addEventListener("click", () => {
      currentArchetypeFilter = btn.dataset.archetype;
      renderRecommendedDecks(cachedRecommendedDecks, currentArchetypeFilter);
    });
  });

  panel.querySelectorAll(".btn-copy-sm").forEach((btn) => {
    btn.addEventListener("click", () => {
      const idx = Number(btn.dataset.deckIdx);
      if (visibleDecks[idx]) {
        copyDeckAction(visibleDecks[idx], btn);
      }
    });
  });

  bindCardTapTooltips(panel);
}

// ==================== 4. KART KOLEKSİYONU ====================
function getFilteredAndSortedCards(cards, filter, searchQuery, sortBy) {
  const q = (searchQuery || "").trim().toLowerCase();

  const filtered = cards.filter((c) => {
    if (filter === "evo" && !(c.evolutionLevel > 0 || c.rarity === "champion")) return false;
    if (filter !== "all" && filter !== "evo" && c.role !== filter) return false;
    if (q) {
      const roleLabel = (ROLE_LABELS[c.role] || "").toLowerCase();
      if (!c.name.toLowerCase().includes(q) && !roleLabel.includes(q)) return false;
    }
    return true;
  });

  return [...filtered].sort((a, b) => {
    if (sortBy === "elixir-asc") return a.elixirCost - b.elixirCost || b.level - a.level;
    if (sortBy === "elixir-desc") return b.elixirCost - a.elixirCost || b.level - a.level;
    if (sortBy === "name") return a.name.localeCompare(b.name);
    return b.level - a.level || b.evolutionLevel - a.evolutionLevel || a.elixirCost - b.elixirCost;
  });
}

function renderCardsCollection(cards, filter, searchQuery = "", sortBy = "level") {
  const filters = [
    { key: "all", label: `Tümü (${cards.length})` },
    { key: "evo", label: "Evrim & Kahraman" },
    { key: "win_condition", label: "Ana Atak" },
    { key: "semi_win_con", label: "Yarı Atak" },
    { key: "small_spell", label: "Küçük Büyü" },
    { key: "big_spell", label: "Büyük Büyü" },
    { key: "utility_spell", label: "Özel Büyü" },
    { key: "air_defense", label: "Hava Savunması" },
    { key: "mini_tank", label: "Mini Tank" },
    { key: "heavy_tank", label: "Ağır Tank" },
    { key: "tank_killer", label: "Tank Eritici" },
    { key: "building", label: "Bina" },
    { key: "swarm", label: "Sürü" },
    { key: "cycle", label: "Döngü" },
    { key: "support", label: "Destek" },
  ];

  const resultCards = getFilteredAndSortedCards(cards, filter, searchQuery, sortBy);

  const panel = document.getElementById("panel-cards");
  panel.innerHTML = `
    <div class="section-header">
      <div>
        <h2 class="section-title">Kart Koleksiyonu</h2>
        <p class="section-subtitle">Açık olan tüm Evrim ve Kahraman kartların özel görselleriyle listelenir</p>
      </div>
      <div class="collection-controls">
        <div class="collection-search">
          ${SVG_ICONS.search}
          <input type="text" id="cardSearchInput" placeholder="Kart ara..." value="${searchQuery}" autocomplete="off" />
        </div>
        <select id="cardSortSelect" class="collection-sort" aria-label="Sırala">
          <option value="level" ${sortBy === "level" ? "selected" : ""}>Seviyeye Göre</option>
          <option value="elixir-asc" ${sortBy === "elixir-asc" ? "selected" : ""}>İksir (Artan)</option>
          <option value="elixir-desc" ${sortBy === "elixir-desc" ? "selected" : ""}>İksir (Azalan)</option>
          <option value="name" ${sortBy === "name" ? "selected" : ""}>İsme Göre (A-Z)</option>
        </select>
      </div>
    </div>
    <div class="filter-bar">
      ${filters
        .map(
          (f) => `
        <button class="filter-btn ${filter === f.key ? "active" : ""}" data-filter="${f.key}">
          ${f.label}
        </button>`
        )
        .join("")}
    </div>
    <div class="cards-grid" id="cardsGridContainer">
      ${
        resultCards.length > 0
          ? resultCards.map((c, idx) => buildCardHTML(c, { slotIndex: idx, isDeckView: false, compact: false, showSlotTag: false })).join("")
          : `<div class="empty-cards-msg">Aramana uygun kart bulunamadı.</div>`
      }
    </div>
  `;

  const updateGridOnly = () => {
    const list = getFilteredAndSortedCards(cachedCards, currentCardFilter, currentCardSearch, currentCardSort);
    const grid = document.getElementById("cardsGridContainer");
    if (!grid) return;
    grid.innerHTML =
      list.length > 0
        ? list.map((c, idx) => buildCardHTML(c, { slotIndex: idx, isDeckView: false, compact: false, showSlotTag: false })).join("")
        : `<div class="empty-cards-msg">Aramana uygun kart bulunamadı.</div>`;
  };

  panel.querySelectorAll(".filter-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      currentCardFilter = btn.dataset.filter;
      renderCardsCollection(cachedCards, currentCardFilter, currentCardSearch, currentCardSort);
    });
  });

  const searchInput = document.getElementById("cardSearchInput");
  if (searchInput) {
    searchInput.addEventListener("input", (e) => {
      currentCardSearch = e.target.value;
      updateGridOnly();
    });
  }

  const sortSelect = document.getElementById("cardSortSelect");
  if (sortSelect) {
    sortSelect.addEventListener("change", (e) => {
      currentCardSort = e.target.value;
      updateGridOnly();
    });
  }
}
