let currentTag = "";
let activeTab = "playerStats";
let cachedCards = [];

// DOM Elemanları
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
  topbarSearch.classList.add("hidden");
  landingView.classList.remove("hidden");
  hideErrors();
  tagInput.focus();
}

brandHome.addEventListener("click", goHome);
changePlayerBtn.addEventListener("click", goHome);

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
      throw new Error(errText || `Oyuncu bulunamadı (${res.status})`);
    }
    const stats = await res.json();

    // Sol menüdeki oyuncu kutusunu güncelle
    document.getElementById("sidebarName").textContent = stats.name || tag;
    document.getElementById("sidebarTag").textContent = "#" + (stats.tag || tag);
    document.getElementById("sidebarTower").textContent = stats.kingTowerLevel || "?";

    // Dashboard'u aç ve Profil sekmesini çiz
    landingView.classList.add("hidden");
    dashboardView.classList.remove("hidden");
    topbarSearch.classList.remove("hidden");

    renderPlayerStats(stats);
    setActiveNav("playerStats");
    showPanel("playerStats");
  } catch (err) {
    if (fromLanding) {
      showError(landingError, "⚠️ " + err.message);
    } else {
      showError(dashboardError, "⚠️ " + err.message);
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
      throw new Error(errText || `Veri alınamadı (${res.status})`);
    }
    const data = await res.json();

    if (tab === "playerStats") renderPlayerStats(data);
    if (tab === "deck") renderDeckPanel("panel-deck", "Aktif Savaş Destesi", "1. Slot: Evrim | 2. Slot: Kahraman/Şampiyon | 3. Slot: Evrim veya Kahraman", data, false);
    if (tab === "generate-deck") renderRecommendedDecks(Array.isArray(data) ? data : [data]);
    if (tab === "cards") {
      cachedCards = data || [];
      renderCardsCollection(cachedCards, "all");
    }
  } catch (err) {
    showError(dashboardError, "⚠️ " + err.message);
  } finally {
    showLoading(false);
  }
}

// ==================== 1. PROFİL EKRANI ====================
function renderPlayerStats(p) {
  const winRate = p.battleCount > 0 ? ((p.wins / p.battleCount) * 100).toFixed(1) : "0.0";
  const clanName = p.clan && p.clan.name ? p.clan.name : "Klansız";
  const arenaName = p.arena && p.arena.name ? p.arena.name : "-";
  const favCard = p.currentFavouriteCard && p.currentFavouriteCard.name ? p.currentFavouriteCard.name : "-";

  document.getElementById("panel-playerStats").innerHTML = `
    <div class="profile-hero">
      <div>
        <div class="hero-name">${p.name}</div>
        <div class="hero-meta">
          <span class="hero-pill">#${p.tag}</span>
          <span class="hero-pill">🛡️ ${clanName}</span>
          <span class="hero-pill">🏟️ ${arenaName}</span>
          <span class="hero-pill">👑 Seviye ${p.expLevel}</span>
        </div>
      </div>
      <div class="hero-trophies">
        <div class="hero-trophies-val">🏆 ${p.trophies.toLocaleString("tr-TR")}</div>
        <div class="hero-trophies-lbl">Güncel Kupa</div>
      </div>
    </div>

    <div class="stats-grid">
      <div class="stat-card gold-accent">
        <div class="stat-label">En Yüksek Kupa</div>
        <div class="stat-value">🥇 ${p.bestTrophies.toLocaleString("tr-TR")}</div>
      </div>
      <div class="stat-card blue-accent">
        <div class="stat-label">Kral Kulesi Seviyesi</div>
        <div class="stat-value">🏰 ${p.kingTowerLevel}</div>
      </div>
      <div class="stat-card blue-accent">
        <div class="stat-label">Galibiyet / Mağlubiyet</div>
        <div class="stat-value">${p.wins.toLocaleString("tr-TR")} / ${p.losses.toLocaleString("tr-TR")}</div>
      </div>
      <div class="stat-card gold-accent">
        <div class="stat-label">Kazanma Oranı</div>
        <div class="stat-value">%${winRate}</div>
      </div>
      <div class="stat-card blue-accent">
        <div class="stat-label">Üç Taç Galibiyeti</div>
        <div class="stat-value">👑 ${p.threeCrownWins.toLocaleString("tr-TR")}</div>
      </div>
      <div class="stat-card gold-accent">
        <div class="stat-label">Toplam Bağış</div>
        <div class="stat-value">🤝 ${p.totalDonations.toLocaleString("tr-TR")}</div>
      </div>
      <div class="stat-card blue-accent">
        <div class="stat-label">Favori Kart</div>
        <div class="stat-value">⭐ ${favCard}</div>
      </div>
      <div class="stat-card gold-accent">
        <div class="stat-label">Toplam Savaş</div>
        <div class="stat-value">⚔️ ${p.battleCount.toLocaleString("tr-TR")}</div>
      </div>
    </div>
  `;
}

// ==================== 2 & 3. DESTE PANELLERİ ====================
// Slot Kuralları (isDeckView === true iken):
// - slotIndex === 0 (1. Slot): SADECE Evrimli ise "evo" görünümü
// - slotIndex === 1 (2. Slot): SADECE Kahraman/Şampiyon ise "hero" görünümü
// - slotIndex === 2 (3. Slot): Evrimli veya Kahraman/Şampiyon ise ilgili özel görünüm
// - slotIndex >= 3 (4-8. Slotlar): Her zaman "normal" görünüm
function getSlotVisualMode(card, slotIndex, isDeckView) {
  if (!isDeckView) {
    // Koleksiyon görünümünde açık olan özel formu göster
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

function buildCardHTML(card, showScore, slotIndex, isDeckView) {
  const visualMode = getSlotVisualMode(card, slotIndex, isDeckView);
  const imgs = getCardImageUrls(card, visualMode);
  const roleText = ROLE_LABELS[card.role] || card.role || "";

  let badgeHTML = "";
  let extraClass = "";

  if (visualMode === "hero") {
    const label = card.rarity === "champion" ? "👑 ŞAMPİYON" : "👑 HERO";
    badgeHTML = `<div class="card-hero-badge">${label}</div>`;
    extraClass = "is-hero";
  } else if (visualMode === "evo") {
    badgeHTML = `<div class="card-evo-badge">⭐ EVO</div>`;
    extraClass = "is-evo";
  }

  return `
    <div class="cr-card ${extraClass}">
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
        ${roleText ? `<span class="role-badge">${roleText}</span>` : ""}
      </div>
      ${showScore && card.CardScore ? `<div class="score-badge">Puan: ${card.CardScore}</div>` : ""}
    </div>
  `;
}

function renderDeckPanel(panelId, title, subtitle, deck, showScore) {
  // Backend'den gelen 8 kartı HİÇ yeniden sıralamadan, birebir geldiği sırada (0..7) çiziyoruz:
  // Üst sıra: 0, 1, 2, 3 | Alt sıra: 4, 5, 6, 7
  const cards = deck.cards || [];
  const avgElixir = Number(deck.avgElixir || 0).toFixed(2);
  const avgLevel = Number(deck.avgLevel || 0).toFixed(2);

  document.getElementById(panelId).innerHTML = `
    <div class="section-header">
      <div>
        <h2 class="section-title">${title}</h2>
        <p class="section-subtitle">${subtitle}</p>
      </div>
      <div class="deck-summary-bar">
        <div class="summary-pill elixir">
          <span>💧 Ortalama İksir</span>
          <strong>${avgElixir}</strong>
        </div>
        <div class="summary-pill level">
          <span>👑 Ortalama Seviye</span>
          <strong>${avgLevel}</strong>
        </div>
      </div>
    </div>
    <div class="deck-grid">
      ${cards.map((c, idx) => buildCardHTML(c, showScore, idx, true)).join("")}
    </div>
  `;
}

const ARCHETYPE_ICONS = {
  Control: "🛡️",
  Cycle: "⚡",
  Beatdown: "🐘",
  Bait: "🪤",
  "Bridge Spam": "⚔️",
  Siege: "🏹",
  "Split-Lane": "🔀",
};

function renderRecommendedDecks(decks) {
  const panel = document.getElementById("panel-generate-deck");
  const deckList = decks || [];

  const decksHTML = deckList
    .map((deck) => {
      const cards = deck.cards || [];
      const deckName = deck.deckType || "Önerilen Deste";
      const icon = ARCHETYPE_ICONS[deckName] || "✨";
      const avgElixir = Number(deck.avgElixir || 0).toFixed(2);
      const avgLevel = Number(deck.avgLevel || 0).toFixed(2);

      return `
        <div class="archetype-deck-card">
          <div class="archetype-deck-header">
            <div class="archetype-deck-title">
              <span class="archetype-icon">${icon}</span>
              <h3>${deckName}</h3>
            </div>
            <div class="archetype-stats">
              <span class="mini-pill elixir">💧 ${avgElixir}</span>
              <span class="mini-pill level">👑 ${avgLevel}</span>
            </div>
          </div>
          <div class="deck-grid compact">
            ${cards.map((c, idx) => buildCardHTML(c, true, idx, true)).join("")}
          </div>
        </div>
      `;
    })
    .join("");

  panel.innerHTML = `
    <div class="section-header">
      <div>
        <h2 class="section-title">Önerilen Desteler</h2>
        <p class="section-subtitle">Kart koleksiyonuna göre ${deckList.length} farklı arketip için özel oluşturuldu • 1. Slot: Evrim | 2. Slot: Kahraman/Şampiyon | 3. Slot: Esnek</p>
      </div>
    </div>
    <div class="recommended-decks-grid">
      ${decksHTML}
    </div>
  `;
}

// ==================== 4. KART KOLEKSİYONU ====================
function renderCardsCollection(cards, filter) {
  const sorted = [...cards].sort((a, b) => b.level - a.level || b.evolutionLevel - a.evolutionLevel);
  const filtered = sorted.filter((c) => {
    if (filter === "all") return true;
    if (filter === "evo") return c.evolutionLevel > 0;
    return c.role === filter;
  });

  const filters = [
    { key: "all", label: `Tümü (${cards.length})` },
    { key: "evo", label: "⭐ Evrim & Kahraman" },
    { key: "win_condition", label: "Ana Atak" },
    { key: "air_defense", label: "Hava Savunması" },
    { key: "small_spell", label: "Küçük Büyü" },
    { key: "big_spell", label: "Büyük Büyü" },
    { key: "building", label: "Bina" },
    { key: "mini_tank", label: "Mini Tank" },
    { key: "heavy_tank", label: "Ağır Tank" },
  ];

  const panel = document.getElementById("panel-cards");
  panel.innerHTML = `
    <div class="section-header">
      <div>
        <h2 class="section-title">Kart Koleksiyonu</h2>
        <p class="section-subtitle">Açık olan tüm Evrim ve Kahraman kartların özel görselleriyle listelenir</p>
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
    <div class="cards-grid">
      ${filtered.map((c, idx) => buildCardHTML(c, false, idx, false)).join("")}
    </div>
  `;

  panel.querySelectorAll(".filter-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      renderCardsCollection(cachedCards, btn.dataset.filter);
    });
  });
}
