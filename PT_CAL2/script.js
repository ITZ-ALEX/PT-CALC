/**
 * Vanguard Esports — Free Fire Tournament Manager, Multi-Match Points Calculator & Graphics
 * Features:
 * - Match management (Match 1, Match 2... with all points initially 0)
 * - Standings by specific match or Overall Standings (all matches combined)
 * - Multi-screenshot carousel with independent zoom & pan memory
 * - Non-overlapping search input with team autocomplete
 * - Clean macOS website UI with raw CSV format strictly in background
 */

// ==========================================================================
// 1. Storage Store (Robust LocalStorage with Stale Cookie Purge)
// ==========================================================================
const CookieStore = {
  COOKIE_KEY: 'vanguard_ff_tournaments_v4',
  LEGACY_KEYS: [
    'vanguard_ff_tournaments_v4',
    'vanguard_ff_tournaments_v3',
    'vanguard_ff_tournaments_v2',
    'vanguard_ff_tournaments'
  ],

  setCookie(name, value, days = 365) {
    try {
      const d = new Date();
      d.setTime(d.getTime() + days * 24 * 60 * 60 * 1000);
      const expires = "expires=" + d.toUTCString();
      document.cookie = name + "=" + encodeURIComponent(value) + ";" + expires + ";path=/;SameSite=Lax";
    } catch (e) {
      console.warn('Cookie write error:', e);
    }
  },

  getCookie(name) {
    try {
      const cname = name + "=";
      const decodedCookie = decodeURIComponent(document.cookie);
      const ca = decodedCookie.split(';');
      for (let i = 0; i < ca.length; i++) {
        let c = ca[i].trim();
        if (c.indexOf(cname) === 0) {
          return c.substring(cname.length, c.length);
        }
      }
    } catch (e) {
      console.warn('Cookie read error:', e);
    }
    return "";
  },

  purgeStaleTournamentCookies() {
    try {
      this.LEGACY_KEYS.forEach(key => {
        document.cookie = key + "=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/; SameSite=Lax;";
        document.cookie = key + "=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;";
      });
    } catch (e) {
      console.warn('Stale cookie purge error:', e);
    }
  },

  saveTournaments(tournaments) {
    if (!Array.isArray(tournaments)) return;
    try {
      const json = JSON.stringify(tournaments);
      localStorage.setItem(this.COOKIE_KEY, json);
      // Purge any stale cookies that caused 4KB truncation on page reload
      this.purgeStaleTournamentCookies();
    } catch (e) {
      console.warn('LocalStorage save error, attempting safe stripped persist:', e);
      try {
        // If quota exceeded due to large uploaded match screenshot data URLs,
        // sanitize screenshot sources while preserving 100% of all scores, ranks,
        // points, matches, and bonuses
        const stripped = tournaments.map(t => ({
          ...t,
          matches: (t.matches || []).map(m => ({
            ...m,
            images: (m.images || []).map(img => ({
              zoom: img.zoom || 1,
              panX: img.panX || 0,
              panY: img.panY || 0
            }))
          }))
        }));
        localStorage.setItem(this.COOKIE_KEY, JSON.stringify(stripped));
        this.purgeStaleTournamentCookies();
      } catch (err2) {
        console.error('Critical storage persist error:', err2);
      }
    }
  },

  loadTournaments() {
    // Purge any stale 4KB cookies first so they never overwrite localStorage
    this.purgeStaleTournamentCookies();
    let raw = "";
    try {
      // 1. Primary storage is strictly localStorage
      raw = localStorage.getItem(this.COOKIE_KEY);
      if (!raw) {
        // Check older localStorage keys
        raw = localStorage.getItem('vanguard_ff_tournaments_v3') || localStorage.getItem('vanguard_ff_tournaments');
      }
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          // Remove default seed tournament if present
          const userTournaments = parsed.filter(t => t.id !== 't_seed_ff_1');
          return userTournaments;
        }
      }
    } catch (e) {
      console.warn('Storage load error:', e);
    }
    return [];
  },

  getSeedTournaments() {
    return [];
  }
};

// ==========================================================================
// Theme Store (Dark / Light Mode with Black Monochrome Theme)
// ==========================================================================
const ThemeStore = {
  THEME_KEY: 'vanguard_theme_mode',

  getTheme() {
    try {
      const saved = localStorage.getItem(this.THEME_KEY);
      if (saved === 'dark' || saved === 'light') return saved;
      const c = CookieStore.getCookie(this.THEME_KEY);
      if (c === 'dark' || c === 'light') return c;
      return 'dark'; // Default to sleek black dark mode
    } catch (e) {
      return 'dark';
    }
  },

  setTheme(theme) {
    try {
      localStorage.setItem(this.THEME_KEY, theme);
      CookieStore.setCookie(this.THEME_KEY, theme, 365);
    } catch (e) { }
    document.documentElement.setAttribute('data-theme', theme);
    updateThemeToggleUI(theme);
  }
};

function toggleTheme() {
  const current = document.documentElement.getAttribute('data-theme') || 'dark';
  const next = current === 'dark' ? 'light' : 'dark';
  ThemeStore.setTheme(next);
}

function updateThemeToggleUI(theme) {
  const btn = document.getElementById('themeToggleBtn');
  const label = document.getElementById('themeLabelText');
  const icon = document.getElementById('themeIcon');
  if (btn) {
    btn.setAttribute('data-current', theme);
    btn.setAttribute('title', `Switch to ${theme === 'dark' ? 'Light' : 'Dark'} Mode`);
  }
  if (label) {
    label.textContent = theme === 'dark' ? 'Dark' : 'Light';
  }
  if (icon) {
    if (theme === 'dark') {
      icon.innerHTML = `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>`;
    } else {
      icon.innerHTML = `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="5"/><line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/><line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/></svg>`;
    }
  }
}

// ==========================================================================
// 2. State Variables
// ==========================================================================
let allTournaments = [];
let activeSearchQuery = '';

// Position point defaults for Free Fire (12 positions: 12, 9, 8, 7, 6, 5, 4, 3, 2, 1, 0, 0)
const DEFAULT_PP_12 = [12, 9, 8, 7, 6, 5, 4, 3, 2, 1, 0, 0];

// Creation wizard state
let currentCreate = {
  isEditing: false,
  editingId: null,
  name: '',
  game: 'freefire',
  killPoint: 1,
  positionPoints: [...DEFAULT_PP_12],
  teams: [],
  currentTeamLogo: ''
};

// Calculation State
let activeTournamentId = null;
let currentMatchId = 1;
let currentMatchImages = []; // Array of { src, zoom, panX, panY }
let currentImageIndex = 0;

let currentMatchScores = []; // Scores for the currently active match
let calcTeamIndex = 0;       // Currently selected team in score entry form
let deleteTargetId = null;

// Points Calculator Draft & History State
let activeDraftKills = '';
let activeDraftRank = '';
let calcEnteredHistory = [];
let calcHistoryCursor = -1;

// Screenshot Drag State
let isDraggingScreenshot = false;
let dragStartX = 0;
let dragStartY = 0;

// Download & Canvas references
let downloadsCap = null;
let lastPngBlob = null;
let lastPngDataUrl = null;
let lastFilename = 'points-table.png';
let currentMode = 'points';
let lastGeneratedFrom = 'calc'; // 'calc' | 'tables' | 'slot'

// Canvas Graphic Settings
const ROW_CENTERS = [627, 688, 750, 811, 873, 934];
const POINTS_ROW_CENTERS = [540.0, 601.5, 662.5, 724.5, 785.5, 847.0, 908.5, 969.5, 1031.5, 1092.5, 1153.5, 1215.5];
const POINTS_COLS = { name: 183, booyah: 646, pp: 764, kills: 863, total: 973 };

// ==========================================================================
// 3. Fonts & Initialization
// ==========================================================================
let fontsReadyPromise = null;
function ensureFonts() {
  if (!fontsReadyPromise) {
    fontsReadyPromise = Promise.all([
      document.fonts.load("500 24px Poppins"),
      document.fonts.load("600 24px Poppins"),
      document.fonts.load("700 24px Poppins"),
      document.fonts.load("800 24px Poppins"),
      document.fonts.load("600 24px Montserrat"),
      document.fonts.load("700 24px Montserrat"),
      document.fonts.load("800 24px Montserrat"),
      document.fonts.load("400 88px Oswald"),
      document.fonts.load("700 132px Oswald"),
      document.fonts.load("800 76px Oswald"),
      document.fonts.load("600 32px Poppins"),
      document.fonts.ready
    ]).catch(() => { });
  }
  return fontsReadyPromise;
}

window.addEventListener('DOMContentLoaded', () => {
  ensureFonts();

  if (window.BRAND_LOGO_SRC) {
    const brandEl = document.getElementById('brandLogoContainer');
    if (brandEl) brandEl.innerHTML = `<img src="${window.BRAND_LOGO_SRC}" alt="Vanguard Logo">`;
  }
  if (window.SLOT_DESIGN_SRC) {
    const slotImg = document.getElementById('slotDesignImg');
    if (slotImg) slotImg.src = window.SLOT_DESIGN_SRC;
  }
  renderStudioTemplateCards();
  renderSlotTemplateCards();

  const currentTheme = ThemeStore.getTheme();
  ThemeStore.setTheme(currentTheme);

  allTournaments = CookieStore.loadTournaments();
  if (Array.isArray(allTournaments)) {
    allTournaments.forEach(t => {
      try {
        recalculateTournamentScores(t);
      } catch (err) {
        console.warn('Score recalculation on load warning:', err);
      }
    });
  }
  renderTournaments();
  setupStudioDragAndDrop();

  document.addEventListener('click', (e) => {
    if (!e.target.closest('.t-name-row')) {
      closeAllDropdowns();
    }
    if (!e.target.closest('.calc-field-search')) {
      hideTeamSuggestions();
    }
  });

  window.addEventListener('mousemove', onDragScreenshot);
  window.addEventListener('mouseup', endDragScreenshot);

  const calcViewport = document.getElementById('calcImageViewport');
  if (calcViewport) {
    calcViewport.addEventListener('wheel', onWheelScreenshot, { passive: false });
    calcViewport.addEventListener('touchstart', onTouchStartScreenshot, { passive: true });
    calcViewport.addEventListener('touchmove', onTouchMoveScreenshot, { passive: false });
    calcViewport.addEventListener('touchend', onTouchEndScreenshot, { passive: true });
  }

  const posInput = document.getElementById('calcPositionInput');
  if (posInput) {
    posInput.addEventListener('input', (e) => handleCalcPositionInput(e.target.value));
  }

  const killsInput = document.getElementById('calcKillsInput');
  if (killsInput) {
    killsInput.addEventListener('input', handleCalcKillsChange);
  }

  (async () => {
    try {
      if (window.claude && typeof window.claude.use === 'function') {
        downloadsCap = await window.claude.use('downloads');
      }
    } catch (e) {
      downloadsCap = null;
    }
  })();
});

// ==========================================================================
// 4. Tournaments Home View & Filtering
// ==========================================================================
function renderTournaments() {
  const grid = document.getElementById('tournamentsGrid');
  if (!grid) return;

  const countBadge = document.getElementById('totalCountBadge');
  const filtered = allTournaments.filter(t => {
    return !activeSearchQuery || t.name.toLowerCase().includes(activeSearchQuery.toLowerCase());
  });

  if (countBadge) {
    countBadge.textContent = `${allTournaments.length} Tournament${allTournaments.length === 1 ? '' : 's'}`;
  }

  if (filtered.length === 0) {
    grid.innerHTML = `
      <div class="empty-state">
        <div class="empty-icon-box">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6"/>
            <path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18"/>
            <path d="M4 22h16"/>
            <path d="M10 14.66V17c0 .55-.45 1-1 1H7"/>
            <path d="M14 14.66V17c0 .55.45 1 1 1h2"/>
            <path d="M18 2H6v7a6 6 0 0 0 12 0V2z"/>
          </svg>
        </div>
        <h3>No Tournaments Found</h3>
        <p>${activeSearchQuery ? 'No tournaments match your search.' : 'You haven\'t created any Free Fire tournaments yet. Click the + button at bottom right to get started.'}</p>
        <button class="btn" onclick="openCreateModal()">+ Create Free Fire Tournament</button>
      </div>
    `;
    return;
  }

  grid.innerHTML = filtered.map(t => {
    const firstPP = (t.positionPoints && t.positionPoints[0] !== undefined) ? t.positionPoints[0] : 12;
    const teamCount = (t.teams && t.teams.length) || 0;
    const matchesCount = (t.matches && t.matches.length) || 1;

    return `
      <div class="mac-t-card clickable" id="card_${t.id}" onclick="openTournamentQuickActions('${t.id}')">
        <div class="mac-t-header">
          <div class="traffic-dots">
            <span class="dot red"></span>
            <span class="dot yellow"></span>
            <span class="dot green"></span>
          </div>
          <span class="game-badge">Free Fire</span>
        </div>

        <div class="mac-t-body">
          <div class="t-name-row">
            <div class="t-name-wrap">
              <span class="t-name">${escapeHtml(t.name)}</span>
            </div>
            <div style="display:flex;align-items:center;gap:4px;">
              <button class="t-edit-pen" title="Edit Teams & Rules" onclick="event.stopPropagation(); openEditModal('${t.id}')">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
              </button>
              <button class="t-menu-trigger" title="Tournament Menu" onclick="toggleTournamentMenu('${t.id}', event)">⋯</button>
            </div>

            <!-- Context Menu -->
            <div class="t-dropdown-menu" id="menu_${t.id}">
              <button class="t-dropdown-item" onclick="event.stopPropagation(); openCalculateModal('${t.id}')">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="4" y="2" width="16" height="20" rx="2"/><line x1="8" y1="6" x2="16" y2="6"/><line x1="16" y1="14" x2="16" y2="18"/><path d="M16 10h.01"/><path d="M12 10h.01"/><path d="M8 10h.01"/><path d="M12 14h.01"/><path d="M8 14h.01"/><path d="M12 18h.01"/><path d="M8 18h.01"/></svg>
                Calculate Points
              </button>
              <button class="t-dropdown-item" onclick="event.stopPropagation(); openPointsStudioModal('${t.id}')">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 20V10"/><path d="M18 20V4"/><path d="M6 20v-4"/></svg>
                Points Table
              </button>
              <button class="t-dropdown-item" onclick="event.stopPropagation(); openBonusPenaltyModal('${t.id}')">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="8" y1="12" x2="16" y2="12"/><line x1="12" y1="8" x2="12" y2="16"/></svg>
                Bonus/Penalty
              </button>
              <button class="t-dropdown-item" onclick="event.stopPropagation(); openSlotListModal('${t.id}')">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 11l3 3L22 4"/><path d="M21 12v7a2 2 0 01-2 2H5a2 2 0 01-2-2V5a2 2 0 012-2h11"/></svg>
                Slot List
              </button>
              <button class="t-dropdown-item" onclick="event.stopPropagation(); openCertificatesModal('${t.id}')">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="8" r="6"/><path d="M15.477 12.89 17 22l-5-3-5 3 1.523-9.11"/></svg>
                Certificates
              </button>
              <button class="t-dropdown-item" onclick="event.stopPropagation(); openEditModal('${t.id}')">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 20h9"/><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"/></svg>
                Edit Tournament
              </button>
              <div class="dropdown-divider"></div>
              <button class="t-dropdown-item danger" onclick="event.stopPropagation(); promptDeleteTournament('${t.id}')">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>
                Delete Tournament
              </button>
            </div>
          </div>

          <div class="t-meta-chips">
            <span class="meta-chip">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/></svg>
              ${teamCount} / 12 Teams
            </span>
            <span class="meta-chip">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="22" y1="12" x2="18" y2="12"/><line x1="6" y1="12" x2="2" y2="12"/><line x1="12" y1="6" x2="12" y2="2"/><line x1="12" y1="22" x2="12" y2="18"/></svg>
              ${t.killPoint} pt / kill
            </span>
            <span class="meta-chip">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>
              1st: ${firstPP} pts
            </span>
            <span class="meta-chip">
              ${matchesCount} Match${matchesCount === 1 ? '' : 'es'}
            </span>
          </div>

          <div class="t-actions-bar">
            <button class="t-act-btn" onclick="event.stopPropagation(); openCalculateModal('${t.id}')">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="4" y="2" width="16" height="20" rx="2"/><line x1="8" y1="6" x2="16" y2="6"/><line x1="16" y1="14" x2="16" y2="18"/><path d="M16 10h.01"/><path d="M12 10h.01"/><path d="M8 10h.01"/><path d="M12 14h.01"/><path d="M8 14h.01"/><line x1="12" y1="18" x2="12" y2="18"/><line x1="8" y1="18" x2="8" y2="18"/></svg>
              Calculate
            </button>
            <button class="t-act-btn" onclick="event.stopPropagation(); openPointsStudioModal('${t.id}')">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 20V10"/><path d="M18 20V4"/><path d="M6 20v-4"/></svg>
              Points Table
            </button>
            <button class="t-act-btn btn-bonus-penalty" onclick="event.stopPropagation(); openBonusPenaltyModal('${t.id}')" title="Bonus and penalty points">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="8" y1="12" x2="16" y2="12"/><line x1="12" y1="8" x2="12" y2="16"/></svg>
              Bonus/Penalty
            </button>
            <button class="t-act-btn" onclick="event.stopPropagation(); openSlotListModal('${t.id}')">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 11l3 3L22 4"/><path d="M21 12v7a2 2 0 01-2 2H5a2 2 0 01-2-2V5a2 2 0 012-2h11"/></svg>
              Slot List
            </button>
            <button class="t-act-btn" onclick="event.stopPropagation(); openCertificatesModal('${t.id}')" title="Generate Top 3 Winner Certificates">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="8" r="6"/><path d="M15.477 12.89 17 22l-5-3-5 3 1.523-9.11"/></svg>
              Certificates
            </button>
            <button class="t-act-btn btn-delete" title="Delete" onclick="event.stopPropagation(); promptDeleteTournament('${t.id}')">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>
              <span>Delete</span>
            </button>
          </div>
        </div>
      </div>
    `;
  }).join('');
}

function filterTournaments() {
  const input = document.getElementById('searchInput');
  activeSearchQuery = input ? input.value.trim() : '';
  renderTournaments();
}

function toggleTournamentMenu(id, e) {
  if (e) e.stopPropagation();
  const menu = document.getElementById(`menu_${id}`);
  const card = document.getElementById(`card_${id}`);
  const isVisible = menu && menu.classList.contains('show');
  closeAllDropdowns();
  if (menu && !isVisible) {
    menu.classList.add('show');
    if (card) card.classList.add('menu-open');
  }
}

function closeAllDropdowns() {
  document.querySelectorAll('.t-dropdown-menu').forEach(m => m.classList.remove('show'));
  document.querySelectorAll('.mac-t-card').forEach(c => c.classList.remove('menu-open'));
}

function closeAllModals() {
  closeAllDropdowns();
  commitCurrentMatchScores();
  const modalIds = [
    'overlayCreate', 'overlayCalculate', 'overlayTables',
    'overlayBonusPenalty', 'overlayBPEntryModal', 'overlaySlotList',
    'overlayCertificates', 'overlayCertResult',
    'overlayDelete', 'overlayResult', 'overlayTournamentQuickActions',
    'overlayPointsStudio'
  ];
  modalIds.forEach(id => {
    const el = document.getElementById(id);
    if (el) el.classList.remove('show');
  });
}

function openTournamentQuickActions(tournamentId) {
  closeAllModals();
  const t = allTournaments.find(item => item.id === tournamentId);
  if (!t) return;
  activeTournamentId = tournamentId;

  const titleEl = document.getElementById('tqaTournamentTitle');
  const nameEl = document.getElementById('tqaTournamentName');
  const subEl = document.getElementById('tqaTournamentSub');
  const badgeEl = document.getElementById('tqaGameBadge');

  if (titleEl) titleEl.textContent = t.name;
  if (nameEl) nameEl.textContent = t.name;
  if (badgeEl) badgeEl.textContent = (t.game || 'FREE FIRE').toUpperCase();

  const teamCount = (t.teams && t.teams.length) || 0;
  const matchesCount = (t.matches && t.matches.length) || 1;
  if (subEl) subEl.textContent = `${teamCount} Teams registered • ${matchesCount} Match(es) • ${t.killPoint || 1} pt/kill`;

  const overlay = document.getElementById('overlayTournamentQuickActions');
  if (overlay) overlay.classList.add('show');
}

function tqaAction(actionType) {
  if (!activeTournamentId) return;
  const id = activeTournamentId;
  closeAllModals();
  switch (actionType) {
    case 'tables':
      openPointsStudioModal(id);
      break;
    case 'calculate':
      openCalculateModal(id);
      break;
    case 'bonus':
      openBonusPenaltyModal(id);
      break;
    case 'slot':
      openSlotListModal(id);
      break;
    case 'certificates':
      openCertificatesModal(id);
      break;
    case 'edit':
      openEditModal(id);
      break;
    case 'delete':
      promptDeleteTournament(id);
      break;
  }
}

// ==========================================================================
// 5. Create Tournament Wizard
// ==========================================================================
function openCreateModal() {
  closeAllModals();
  currentCreate = {
    isEditing: false,
    editingId: null,
    name: '',
    game: 'freefire',
    killPoint: 1,
    positionPoints: [...DEFAULT_PP_12],
    teams: [],
    currentTeamLogo: ''
  };

  document.getElementById('createModalTitle').textContent = 'Create Tournament';
  document.getElementById('createName').value = '';
  document.getElementById('createStep1Error').style.display = 'none';

  updateKillPoint(1);
  renderPositionPointSliders();
  resetBulkImportPanel();
  goToStep1();

  const overlay = document.getElementById('overlayCreate');
  if (overlay) overlay.classList.add('show');
}

function stepKillPoint(delta) {
  const current = currentCreate.killPoint || 1;
  const next = Math.max(1, Math.min(10, current + delta));
  updateKillPoint(next);
}

function updateKillPoint(val) {
  let num = parseInt(val, 10);
  if (isNaN(num) || num < 1) num = 1; // Cannot be 0!
  if (num > 10) num = 10;
  currentCreate.killPoint = num;

  const slider = document.getElementById('killPointSlider');
  if (slider) slider.value = num;

  const input = document.getElementById('killPointInput');
  if (input && document.activeElement !== input) input.value = num;

  const badge = document.getElementById('killPointBadge');
  if (badge) badge.textContent = `${num} pt${num === 1 ? '' : 's'}`;

  const tag = document.getElementById('killPointValTag');
  if (tag) tag.textContent = num;
}

function stepPositionPoint(index, delta) {
  const current = currentCreate.positionPoints[index] !== undefined ? currentCreate.positionPoints[index] : 0;
  const next = Math.max(0, Math.min(50, current + delta));
  handlePositionPointChange(index, next);
}

function handlePositionPointChange(index, val) {
  let num = parseInt(val, 10);
  if (isNaN(num) || num < 0) num = 0;
  if (num > 50) num = 50;
  currentCreate.positionPoints[index] = num;

  const badge = document.getElementById(`pp_val_${index}`);
  if (badge) badge.textContent = `${num} pts`;

  const input = document.getElementById(`pp_input_${index}`);
  if (input && document.activeElement !== input) input.value = num;
}

function handlePositionPointBlur(index, val) {
  let num = parseInt(val, 10);
  if (isNaN(num) || num < 0) num = 0;
  if (num > 50) num = 50;
  currentCreate.positionPoints[index] = num;

  const input = document.getElementById(`pp_input_${index}`);
  if (input) input.value = num;

  const badge = document.getElementById(`pp_val_${index}`);
  if (badge) badge.textContent = `${num} pts`;
}

function renderPositionPointsAdjuster() {
  const container = document.getElementById('positionPointsList');
  if (!container) return;

  const pts = currentCreate.positionPoints;
  const ordinal = (n) => {
    const s = ['th', 'st', 'nd', 'rd'];
    const v = n % 100;
    return n + (s[(v - 20) % 10] || s[v] || s[0]);
  };

  container.innerHTML = pts.map((val, idx) => {
    const rank = idx + 1;
    const isTop1 = rank === 1;
    const isTop2 = rank === 2;
    const isTop3 = rank === 3;
    const rankTagClass = isTop1 ? 'rank-gold' : (isTop2 ? 'rank-silver' : (isTop3 ? 'rank-bronze' : ''));
    const rankLabel = isTop1 ? '#1 Booyah' : `#${rank} (${ordinal(rank)})`;

    return `
      <div class="pp-card ${rankTagClass}">
        <div class="pp-card-info">
          <span class="pp-card-rank">${rankLabel}</span>
          <span class="pp-card-val" id="pp_val_${idx}">${val} pts</span>
        </div>
        <div class="pp-stepper">
          <button type="button" class="pp-step-btn" onclick="stepPositionPoint(${idx}, -1)" title="Decrease points">&minus;</button>
          <input type="number" class="pp-num-input" id="pp_input_${idx}" min="0" max="50" value="${val}"
            oninput="handlePositionPointChange(${idx}, this.value)"
            onchange="handlePositionPointBlur(${idx}, this.value)">
          <button type="button" class="pp-step-btn" onclick="stepPositionPoint(${idx}, 1)" title="Increase points">+</button>
        </div>
      </div>
    `;
  }).join('');
}

// Alias for backwards compatibility
function renderPositionPointSliders() {
  renderPositionPointsAdjuster();
}

function resetPositionPoints() {
  currentCreate.positionPoints = [...DEFAULT_PP_12];
  updateKillPoint(1);
  renderPositionPointsAdjuster();
}

function goToStep1() {
  document.getElementById('createStep1').style.display = 'block';
  document.getElementById('createStep2').style.display = 'none';
}

function goToStep2() {
  const name = document.getElementById('createName').value.trim();
  if (!name) {
    document.getElementById('createStep1Error').style.display = 'block';
    return;
  }
  document.getElementById('createStep1Error').style.display = 'none';
  currentCreate.name = name;

  document.getElementById('createStep1').style.display = 'none';
  document.getElementById('createStep2').style.display = 'block';

  switchTeamCard('add');
  updateSlotDropdownOptions();
  renderEnteredTeamsList();
}

function switchTeamCard(card) {
  const isAdd = card === 'add';
  const isImport = card === 'import';
  const isEntered = card === 'entered';

  const tabAdd = document.getElementById('tabAddCard');
  const tabImport = document.getElementById('tabImportCard');
  const tabEntered = document.getElementById('tabEnteredCard');

  if (tabAdd) tabAdd.classList.toggle('active', isAdd);
  if (tabImport) tabImport.classList.toggle('active', isImport);
  if (tabEntered) tabEntered.classList.toggle('active', isEntered);

  const viewAdd = document.getElementById('cardAddView');
  const viewImport = document.getElementById('cardImportView');
  const viewEntered = document.getElementById('cardEnteredView');

  if (viewAdd) viewAdd.style.display = isAdd ? 'block' : 'none';
  if (viewImport) viewImport.style.display = isImport ? 'block' : 'none';
  if (viewEntered) viewEntered.style.display = isEntered ? 'block' : 'none';

  if (isEntered) {
    renderEnteredTeamsList();
  } else if (isImport) {
    updateBulkImportHint();
  }
}

const DEFAULT_BULK_IMPORT_FORMAT = Array.from({ length: 12 }, (_, i) => {
  const pad = i + 1 < 10 ? `0${i + 1}` : `${i + 1}`;
  return `Slot ${pad}  ->  Team ${i + 1}`;
}).join('\n');

function resetBulkImportPanel() {
  const textarea = document.getElementById('bulkImportTextarea');
  if (textarea) textarea.value = '';
  const errorEl = document.getElementById('bulkImportError');
  if (errorEl) errorEl.style.display = 'none';
  updateBulkImportHint();
}

function parseBulkTeamLines(rawText, existingTakenSlots = new Set()) {
  const lines = String(rawText || '').split(/\r?\n/);
  const parsedEntries = [];

  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line) continue;

    const slotPrefixMatch = line.match(/^slot\s*0*(\d+)\s*(?:->|→|=>|:|-|–|—)?\s*(.*)$/i);
    if (slotPrefixMatch) {
      const slotNum = parseInt(slotPrefixMatch[1], 10);
      const teamName = slotPrefixMatch[2].trim();
      if (!teamName) continue;
      parsedEntries.push({ slot: slotNum, name: teamName });
      continue;
    }

    const numPrefixMatch = line.match(/^0*(\d{1,2})\s*(?:->|→|=>|:|-|–|—|\.|\))\s*(.+)$/);
    if (numPrefixMatch) {
      const slotNum = parseInt(numPrefixMatch[1], 10);
      const teamName = numPrefixMatch[2].trim();
      if (!teamName) continue;
      parsedEntries.push({ slot: slotNum, name: teamName });
      continue;
    }

    parsedEntries.push({ slot: null, name: line });
  }

  const maxSlots = 12;
  const importedTeams = [];
  const usedSlots = new Set();
  let ignoredCount = 0;

  for (const entry of parsedEntries) {
    if (entry.slot !== null) {
      if (entry.slot >= 1 && entry.slot <= maxSlots) {
        if (usedSlots.has(entry.slot)) {
          const existing = importedTeams.find(t => t.slot === entry.slot);
          if (existing) existing.name = entry.name;
        } else if (importedTeams.length < maxSlots) {
          usedSlots.add(entry.slot);
          importedTeams.push({ slot: entry.slot, name: entry.name });
        } else {
          ignoredCount++;
        }
      } else {
        ignoredCount++;
      }
    }
  }

  for (const entry of parsedEntries) {
    if (entry.slot !== null) continue;
    if (importedTeams.length >= maxSlots) {
      ignoredCount++;
      continue;
    }
    let freeSlot = null;
    for (let s = 1; s <= maxSlots; s++) {
      if (!usedSlots.has(s) && !existingTakenSlots.has(s)) {
        freeSlot = s;
        break;
      }
    }
    if (freeSlot !== null) {
      usedSlots.add(freeSlot);
      importedTeams.push({ slot: freeSlot, name: entry.name });
    } else {
      ignoredCount++;
    }
  }

  importedTeams.sort((a, b) => a.slot - b.slot);
  return { teams: importedTeams, ignoredCount, totalValid: parsedEntries.length };
}

function updateBulkImportHint() {
  const textarea = document.getElementById('bulkImportTextarea');
  const hintEl = document.getElementById('bulkImportHint');
  const errorEl = document.getElementById('bulkImportError');
  if (!textarea || !hintEl) return;

  if (errorEl && errorEl.style.display === 'block' && textarea.value.trim()) {
    errorEl.style.display = 'none';
  }

  const raw = textarea.value;
  if (!raw.trim()) {
    hintEl.textContent = 'Format: Slot 01  ->  Team 1 (up to Slot 12).';
    return;
  }

  const existingSlots = new Set(currentCreate.teams.map(t => t.slot));
  const { teams, ignoredCount } = parseBulkTeamLines(raw, existingSlots);

  if (teams.length === 0) {
    hintEl.textContent = ignoredCount > 0
      ? 'Only slots 01–12 are supported (max 12 teams).'
      : 'No valid team names detected yet.';
  } else if (ignoredCount > 0) {
    hintEl.textContent = `Ready to import ${teams.length} team${teams.length === 1 ? '' : 's'} (${ignoredCount} beyond slot/limit 12 will be ignored).`;
  } else {
    hintEl.textContent = `Detected ${teams.length} team${teams.length === 1 ? '' : 's'} ready to import.`;
  }
}

function copyBulkImportFormat() {
  const btn = document.getElementById('btnCopyBulkFormat');
  const showCopied = () => {
    if (!btn) return;
    const origText = btn.dataset.origText || btn.textContent.trim();
    btn.dataset.origText = origText;
    btn.textContent = 'Copied!';
    clearTimeout(btn._copyTimer);
    btn._copyTimer = setTimeout(() => {
      btn.textContent = origText;
    }, 1800);
  };

  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(DEFAULT_BULK_IMPORT_FORMAT).then(showCopied).catch(() => {
      fallbackCopyText(DEFAULT_BULK_IMPORT_FORMAT);
      showCopied();
    });
  } else {
    fallbackCopyText(DEFAULT_BULK_IMPORT_FORMAT);
    showCopied();
  }
}

function fallbackCopyText(text) {
  const temp = document.createElement('textarea');
  temp.value = text;
  temp.setAttribute('readonly', '');
  temp.style.position = 'fixed';
  temp.style.opacity = '0';
  document.body.appendChild(temp);
  temp.select();
  try {
    document.execCommand('copy');
  } catch (err) {
    // Ignore clipboard fallback errors
  }
  document.body.removeChild(temp);
}

function fillDefaultBulkFormat() {
  const textarea = document.getElementById('bulkImportTextarea');
  if (!textarea) return;
  textarea.value = DEFAULT_BULK_IMPORT_FORMAT;
  const errorEl = document.getElementById('bulkImportError');
  if (errorEl) errorEl.style.display = 'none';
  updateBulkImportHint();
  textarea.focus();
}

function clearBulkImport() {
  resetBulkImportPanel();
  const textarea = document.getElementById('bulkImportTextarea');
  if (textarea) textarea.focus();
}

function handleBulkImportTeams() {
  const textarea = document.getElementById('bulkImportTextarea');
  const errorEl = document.getElementById('bulkImportError');
  if (!textarea) return;

  const rawText = textarea.value;
  if (!rawText.trim()) {
    if (errorEl) {
      errorEl.textContent = 'Please paste team names or click "Use Default" before importing.';
      errorEl.style.display = 'block';
    }
    return;
  }

  const existingSlots = new Set(currentCreate.teams.map(t => t.slot));
  const { teams, ignoredCount } = parseBulkTeamLines(rawText, existingSlots);

  if (teams.length === 0) {
    if (errorEl) {
      errorEl.textContent = 'No valid team names found. Use format: Slot 01  ->  Team 1';
      errorEl.style.display = 'block';
    }
    return;
  }

  if (errorEl) errorEl.style.display = 'none';

  let extraIgnored = ignoredCount;
  for (const item of teams) {
    const existing = currentCreate.teams.find(t => t.slot === item.slot);
    if (existing) {
      existing.name = item.name;
    } else if (currentCreate.teams.length < 12) {
      currentCreate.teams.push({
        slot: item.slot,
        name: item.name,
        logo: '',
        players: []
      });
    } else {
      extraIgnored++;
    }
  }

  currentCreate.teams.sort((a, b) => a.slot - b.slot);
  updateSlotDropdownOptions();
  switchTeamCard('entered');

  const summary = document.getElementById('enteredTeamsSummary');
  if (summary && extraIgnored > 0) {
    summary.textContent = `${currentCreate.teams.length} of 12 teams added. (Extra teams beyond 12 were ignored.)`;
  }
}

function handleLogoUpload(e) {
  const file = e.target.files && e.target.files[0];
  if (!file) return;

  const reader = new FileReader();
  reader.onload = (event) => {
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = 80;
      canvas.height = 80;
      const ctx = canvas.getContext('2d');
      ctx.drawImage(img, 0, 0, 80, 80);
      const dataUrl = canvas.toDataURL('image/png', 0.85);

      currentCreate.currentTeamLogo = dataUrl;
      const previewBox = document.getElementById('logoPreviewBox');
      previewBox.innerHTML = `<img src="${dataUrl}" alt="Team Logo">`;
      previewBox.classList.add('has-logo');
      document.getElementById('btnRemoveLogo').style.display = 'inline-flex';
    };
    img.src = event.target.result;
  };
  reader.readAsDataURL(file);
}

function removeLogo() {
  currentCreate.currentTeamLogo = '';
  const previewBox = document.getElementById('logoPreviewBox');
  previewBox.innerHTML = `
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="color:var(--gray-light);"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><path d="M21 15l-5-5L5 21"/></svg>
  `;
  previewBox.classList.remove('has-logo');
  document.getElementById('btnRemoveLogo').style.display = 'none';
  document.getElementById('teamLogoFile').value = '';
}

function togglePlayersAccordion() {
  document.getElementById('playersAccordion').classList.toggle('open');
}

function updateSlotDropdownOptions() {
  const select = document.getElementById('teamSlotSelect');
  if (!select) return;

  const maxSlots = 12;
  const takenSlots = new Set(currentCreate.teams.map(t => t.slot));

  let html = '';
  let nextAvail = null;

  for (let s = 1; s <= maxSlots; s++) {
    const isTaken = takenSlots.has(s);
    if (!isTaken && nextAvail === null) nextAvail = s;
    const pad = s < 10 ? `0${s}` : `${s}`;
    html += `<option value="${s}" ${isTaken ? 'disabled style="color:#aaa;"' : ''}>Slot ${pad} ${isTaken ? '(Taken)' : ''}</option>`;
  }

  select.innerHTML = html;
  if (nextAvail !== null) {
    select.value = nextAvail;
  }
}

function handleAddTeam() {
  const nameInput = document.getElementById('teamNameInput');
  const teamName = nameInput.value.trim();
  const errorEl = document.getElementById('addTeamError');

  if (!teamName) {
    errorEl.textContent = 'Please enter a team name.';
    errorEl.style.display = 'block';
    return;
  }

  if (currentCreate.teams.length >= 12) {
    errorEl.textContent = 'Maximum limit of 12 teams reached for Free Fire.';
    errorEl.style.display = 'block';
    return;
  }

  const slotSelect = document.getElementById('teamSlotSelect');
  const slot = parseInt(slotSelect.value, 10);

  if (currentCreate.teams.some(t => t.slot === slot)) {
    errorEl.textContent = `Slot ${slot} is already assigned. Please choose another slot.`;
    errorEl.style.display = 'block';
    return;
  }

  errorEl.style.display = 'none';

  const players = [];
  for (let i = 1; i <= 7; i++) {
    const pVal = document.getElementById(`pInput${i}`).value.trim();
    if (pVal) players.push(pVal);
  }

  currentCreate.teams.push({
    slot: slot,
    name: teamName,
    logo: currentCreate.currentTeamLogo || '',
    players: players
  });

  currentCreate.teams.sort((a, b) => a.slot - b.slot);

  nameInput.value = '';
  removeLogo();
  for (let i = 1; i <= 7; i++) {
    document.getElementById(`pInput${i}`).value = '';
  }

  updateSlotDropdownOptions();
  renderEnteredTeamsList();
  nameInput.focus();
}

function renderEnteredTeamsList() {
  const container = document.getElementById('enteredTeamsList');
  const badge = document.getElementById('enteredBadge');
  const summary = document.getElementById('enteredTeamsSummary');
  const count = currentCreate.teams.length;

  if (badge) badge.textContent = count;
  if (summary) {
    summary.textContent = `${count} of 12 teams added. (Min: 1 team required)`;
  }

  if (!container) return;

  if (count === 0) {
    container.innerHTML = `
      <div style="text-align:center;padding:30px 10px;color:var(--gray);">
        <p style="font-size:13.5px;">No teams added yet.</p>
        <button type="button" class="btn btn-sm btn-secondary" style="margin-top:10px;" onclick="switchTeamCard('add')">+ Add Team Now</button>
      </div>
    `;
    return;
  }

  container.innerHTML = currentCreate.teams.map(t => {
    const slotPad = t.slot < 10 ? `0${t.slot}` : `${t.slot}`;
    const playersTxt = t.players && t.players.length > 0
      ? `Players: ${t.players.join(', ')}`
      : 'No players specified';
    const logoImg = t.logo
      ? `<img src="${t.logo}" class="team-thumb" alt="Logo">`
      : `<div class="team-thumb" style="display:flex;align-items:center;justify-content:center;font-size:10px;font-weight:700;color:var(--gray);">#${slotPad}</div>`;

    return `
      <div class="entered-team-row">
        <div class="team-row-left">
          <span class="slot-tag">Slot ${slotPad}</span>
          ${logoImg}
          <div class="team-name-info">
            <span class="team-info-name">${escapeHtml(t.name)}</span>
            <span class="team-info-players">${escapeHtml(playersTxt)}</span>
          </div>
        </div>
        <div class="team-row-actions">
          <button type="button" class="icon-btn danger" title="Remove Team" onclick="removeEnteredTeam(${t.slot})">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>
          </button>
        </div>
      </div>
    `;
  }).join('');
}

function removeEnteredTeam(slot) {
  currentCreate.teams = currentCreate.teams.filter(t => t.slot !== slot);
  updateSlotDropdownOptions();
  renderEnteredTeamsList();
}

function handleFinishCreateTournament() {
  if (currentCreate.teams.length < 1) {
    alert('Please add at least 1 team to create the tournament.');
    switchTeamCard('add');
    return;
  }

  if (currentCreate.isEditing && currentCreate.editingId) {
    const idx = allTournaments.findIndex(t => t.id === currentCreate.editingId);
    if (idx !== -1) {
      allTournaments[idx].name = currentCreate.name;
      allTournaments[idx].killPoint = currentCreate.killPoint;
      allTournaments[idx].positionPoints = [...currentCreate.positionPoints];
      allTournaments[idx].teams = [...currentCreate.teams];
    }
  } else {
    // Initial match with ALL POINTS ZERO as requested
    const initialScores = currentCreate.teams.map(team => ({
      slot: team.slot,
      name: team.name,
      rank: null,
      kills: 0,
      booyah: 0,
      pp: 0,
      total: 0
    }));

    const newTournament = {
      id: 't_' + Date.now(),
      name: currentCreate.name,
      game: 'freefire',
      killPoint: currentCreate.killPoint,
      positionPoints: [...currentCreate.positionPoints],
      createdAt: new Date().toISOString().split('T')[0],
      teams: [...currentCreate.teams],
      matches: [
        {
          id: 1,
          name: 'Match 1',
          images: [],
          scores: initialScores
        }
      ]
    };
    allTournaments.unshift(newTournament);
  }

  CookieStore.saveTournaments(allTournaments);
  closeAllModals();
  renderTournaments();
}

function openEditModal(tournamentId) {
  closeAllModals();
  const t = allTournaments.find(item => item.id === tournamentId);
  if (!t) return;

  currentCreate = {
    isEditing: true,
    editingId: t.id,
    name: t.name,
    game: 'freefire',
    killPoint: t.killPoint,
    positionPoints: [...t.positionPoints],
    teams: JSON.parse(JSON.stringify(t.teams || [])),
    currentTeamLogo: ''
  };

  document.getElementById('createModalTitle').textContent = `Edit Tournament: ${t.name}`;
  document.getElementById('createName').value = t.name;
  updateKillPoint(t.killPoint);
  renderPositionPointSliders();
  resetBulkImportPanel();

  goToStep1();

  const overlay = document.getElementById('overlayCreate');
  if (overlay) overlay.classList.add('show');
}

// ==========================================================================
function isMatchFullyEntered(match, t) {
  if (!match || !match.scores || match.scores.length === 0) return false;
  const teamCount = (t && t.teams) ? t.teams.length : 0;
  const targetCount = teamCount > 0 ? teamCount : match.scores.length;
  if (targetCount === 0) return false;
  const rankedTeams = match.scores.filter(s => s.rank !== null && s.rank !== undefined && Number(s.rank) > 0);
  return rankedTeams.length >= targetCount;
}

// ==========================================================================
// 6. Match Management & Points Calculation (Cohesive Mac UI)
// ==========================================================================
function openCalculateModal(tournamentId) {
  closeAllModals();
  const t = allTournaments.find(item => item.id === tournamentId);
  if (!t) return;

  activeTournamentId = tournamentId;
  recalculateTournamentScores(t);

  // Ensure tournament has matches structure
  if (!t.matches || t.matches.length === 0) {
    t.matches = [
      {
        id: 1,
        name: 'Match 1',
        images: [],
        scores: (t.calcScores && t.calcScores.length > 0)
          ? JSON.parse(JSON.stringify(t.calcScores))
          : (t.teams || []).map(team => ({
            slot: team.slot,
            name: team.name,
            rank: null,
            kills: 0,
            booyah: 0,
            pp: 0,
            total: 0
          }))
      }
    ];
    CookieStore.saveTournaments(allTournaments);
    currentMatchId = 1;
  } else {
    // Keep currentMatchId if it exists in t.matches, otherwise default to first match
    const matchExists = t.matches.some(m => m.id === currentMatchId);
    if (!matchExists) {
      currentMatchId = t.matches[0].id;
    }
  }

  document.getElementById('calcModalTitle').textContent = `Points Calculation — ${t.name}`;

  renderMatchSelectorPills();
  loadMatchData(currentMatchId);

  switchCalcTab('add');

  const overlay = document.getElementById('overlayCalculate');
  if (overlay) overlay.classList.add('show');
}

function renderMatchSelectorPills() {
  const t = allTournaments.find(item => item.id === activeTournamentId);
  if (!t) return;

  const container = document.getElementById('calcMatchPills');
  if (!container) return;

  container.innerHTML = (t.matches || []).map(m => `
    <button type="button" class="match-pill-btn ${m.id === currentMatchId ? 'active' : ''}"
      onclick="selectMatch(${m.id})">
      ${escapeHtml(m.name || 'Match ' + m.id)}
    </button>
  `).join('');

  const curMatch = (t.matches || []).find(m => m.id === currentMatchId);
  const curLabel = document.getElementById('curMatchLabel');
  if (curLabel) curLabel.textContent = curMatch ? curMatch.name : 'Match 1';
}

function selectMatch(matchId) {
  // Save current match scores first
  commitCurrentMatchScores();

  currentMatchId = matchId;
  renderMatchSelectorPills();
  loadMatchData(matchId);
}

function addNewMatchToTournament() {
  const t = allTournaments.find(item => item.id === activeTournamentId);
  if (!t) return;

  commitCurrentMatchScores();

  const nextNum = (t.matches ? t.matches.length : 0) + 1;
  const newMatch = {
    id: nextNum,
    name: `Match ${nextNum}`,
    images: [],
    // All points zero at initial as requested
    scores: (t.teams || []).map(team => ({
      slot: team.slot,
      name: team.name,
      rank: null,
      kills: 0,
      booyah: 0,
      pp: 0,
      total: 0
    }))
  };

  t.matches.push(newMatch);
  CookieStore.saveTournaments(allTournaments);

  currentMatchId = nextNum;
  renderMatchSelectorPills();
  loadMatchData(currentMatchId);
}

function loadMatchData(matchId) {
  const t = allTournaments.find(item => item.id === activeTournamentId);
  if (!t) return;

  const match = t.matches.find(m => m.id === matchId);
  if (!match) return;

  // Load screenshots for this match
  currentMatchImages = (match.images && Array.isArray(match.images)) ? match.images : [];
  currentImageIndex = 0;
  renderScreenshotCarousel();

  // Load scores for this match
  const teamsMap = new Map();
  (t.teams || []).forEach(tm => teamsMap.set(tm.name.toUpperCase(), tm));

  const existingMap = new Map();
  (match.scores || []).forEach(s => existingMap.set(s.name.toUpperCase(), s));

  currentMatchScores = (t.teams || []).map((team, idx) => {
    const existing = existingMap.get(team.name.toUpperCase());
    if (existing) {
      const hasRank = existing.rank !== null && existing.rank !== undefined && existing.rank !== '';
      const isCommitted = existing.isCommitted !== undefined ? existing.isCommitted : hasRank;
      return { ...existing, slot: team.slot, name: team.name, players: team.players || [], isCommitted };
    }
    return {
      slot: team.slot,
      name: team.name,
      rank: null,
      kills: 0,
      booyah: 0,
      pp: 0,
      total: 0,
      players: team.players || [],
      isCommitted: false
    };
  });

  // Reconstruct entered history from any already-committed teams
  calcEnteredHistory = [];
  const committedTeams = currentMatchScores
    .map((s, idx) => ({ ...s, origIdx: idx }))
    .filter(s => s.isCommitted && s.rank !== null && s.rank !== undefined)
    .sort((a, b) => a.rank - b.rank);
  committedTeams.forEach(t => calcEnteredHistory.push(t.origIdx));
  calcHistoryCursor = -1;

  // Find first unscored team
  let firstUnscoredIdx = currentMatchScores.findIndex(s => !s.isCommitted);
  if (firstUnscoredIdx === -1) {
    firstUnscoredIdx = 0;
  }
  calcTeamIndex = firstUnscoredIdx;

  // Initial position starts at 1 (or first available untaken position)
  const initialPos = getFirstAvailablePosition();
  activeDraftRank = String(initialPos);
  activeDraftKills = '';

  loadTeamIntoCalcForm(calcTeamIndex);
  renderCalcEnteredTable();
  updateCalcPrevButtonState();
}

function commitCurrentMatchScores() {
  const t = allTournaments.find(item => item.id === activeTournamentId);
  if (!t || !t.matches) return;

  // Safety guard: Never overwrite match.scores if currentMatchScores is empty or uninitialized
  if (!Array.isArray(currentMatchScores) || currentMatchScores.length === 0) {
    return;
  }

  const match = t.matches.find(m => m.id === currentMatchId);
  if (match) {
    match.scores = JSON.parse(JSON.stringify(currentMatchScores));
    if (Array.isArray(currentMatchImages) && currentMatchImages.length > 0) {
      match.images = JSON.parse(JSON.stringify(currentMatchImages));
    }
  }
  recalculateTournamentScores(t);
  CookieStore.saveTournaments(allTournaments);
}

function switchCalcTab(tab) {
  const isAdd = tab === 'add';
  document.getElementById('calcTabAdd').classList.toggle('active', isAdd);
  document.getElementById('calcTabEntered').classList.toggle('active', !isAdd);

  document.getElementById('calcViewAdd').style.display = isAdd ? 'block' : 'none';
  document.getElementById('calcViewEntered').style.display = !isAdd ? 'block' : 'none';

  if (!isAdd) {
    renderCalcEnteredTable();
  }
}

// ==========================================================================
// 7. Multi-Image Screenshot Carousel with Independent Zoom Memory
// ==========================================================================
function handleScreenshotUpload(e) {
  const files = e.target.files;
  if (!files || files.length === 0) return;

  const fileList = Array.from(files);

  // 1. Instantly display screenshots with zero latency via browser GPU-backed Object URLs
  fileList.forEach(file => {
    const instantUrl = URL.createObjectURL(file);
    currentMatchImages.push({
      src: instantUrl,
      zoom: 1,
      panX: 0,
      panY: 0
    });
  });

  // Switch immediately to the newly uploaded screenshot (0ms perception lag)
  currentImageIndex = currentMatchImages.length - 1;
  renderScreenshotCarousel();
  commitCurrentMatchScores();

  // 2. In background, create an optimized compressed data URL for persistence without blocking the UI
  fileList.forEach((file, idx) => {
    const targetIdx = currentMatchImages.length - fileList.length + idx;
    compressImageForStorage(file, (compressedDataUrl) => {
      if (currentMatchImages[targetIdx]) {
        currentMatchImages[targetIdx].src = compressedDataUrl;
        commitCurrentMatchScores();
      }
    });
  });

  e.target.value = '';
}

function compressImageForStorage(file, callback) {
  const img = new Image();
  const objUrl = URL.createObjectURL(file);
  img.onload = () => {
    URL.revokeObjectURL(objUrl);
    const canvas = document.createElement('canvas');
    let width = img.width;
    let height = img.height;
    const maxDim = 1280;
    if (width > maxDim || height > maxDim) {
      if (width > height) {
        height = Math.round((height * maxDim) / width);
        width = maxDim;
      } else {
        width = Math.round((width * maxDim) / height);
        height = maxDim;
      }
    }
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    ctx.drawImage(img, 0, 0, width, height);
    const dataUrl = canvas.toDataURL('image/jpeg', 0.82);
    callback(dataUrl);
  };
  img.onerror = () => {
    URL.revokeObjectURL(objUrl);
  };
  img.src = objUrl;
}

function navigateImage(delta) {
  if (currentMatchImages.length === 0) return;

  // Save current image zoom/pan before switching
  if (currentMatchImages[currentImageIndex]) {
    currentMatchImages[currentImageIndex].zoom = screenshotZoom;
    currentMatchImages[currentImageIndex].panX = screenshotPanX;
    currentMatchImages[currentImageIndex].panY = screenshotPanY;
  }

  currentImageIndex += delta;
  if (currentImageIndex < 0) currentImageIndex = currentMatchImages.length - 1;
  if (currentImageIndex >= currentMatchImages.length) currentImageIndex = 0;

  // Crucial: The below team score form does NOT change at all!
  renderScreenshotCarousel();
}

function toggleScreenshotSection() {
  const section = document.getElementById('calcScreenshotSection');
  if (!section) return;
  section.classList.toggle('open');
  const isOpen = section.classList.contains('open');
  const hint = document.getElementById('screenshotToggleHint');
  if (hint) hint.textContent = isOpen ? 'Collapse' : 'Expand';
}

function renderScreenshotCarousel() {
  const total = currentMatchImages.length;
  const counterText = document.getElementById('imgCounterText');
  const dropBadge = document.getElementById('screenshotHeaderBadge');
  const prevBtn = document.getElementById('btnPrevImage');
  const nextBtn = document.getElementById('btnNextImage');
  const deleteBtn = document.getElementById('btnDeleteImage');

  const imgEl = document.getElementById('calcScreenshotImg');
  const placeholder = document.getElementById('calcImagePlaceholder');

  if (total === 0) {
    if (counterText) counterText.textContent = 'None';
    if (dropBadge) dropBadge.textContent = 'None';
    if (prevBtn) prevBtn.disabled = true;
    if (nextBtn) nextBtn.disabled = true;
    if (deleteBtn) deleteBtn.style.display = 'none';

    if (imgEl) imgEl.style.display = 'none';
    if (placeholder) placeholder.style.display = 'block';
    return;
  }

  if (currentImageIndex >= total) currentImageIndex = total - 1;
  if (currentImageIndex < 0) currentImageIndex = 0;

  const currentStatusTxt = `${currentImageIndex + 1} / ${total}`;
  if (counterText) counterText.textContent = currentStatusTxt;
  if (dropBadge) dropBadge.textContent = `${currentImageIndex + 1}/${total}`;
  if (prevBtn) prevBtn.disabled = total <= 1;
  if (nextBtn) nextBtn.disabled = total <= 1;
  if (deleteBtn) deleteBtn.style.display = 'inline-flex';

  const curItem = currentMatchImages[currentImageIndex];
  if (imgEl && curItem) {
    imgEl.src = curItem.src;
    imgEl.style.display = 'block';
    if (placeholder) placeholder.style.display = 'none';

    // Restore this image's zoom and pan
    screenshotZoom = curItem.zoom || 1;
    screenshotPanX = curItem.panX || 0;
    screenshotPanY = curItem.panY || 0;
    applyScreenshotTransform();
  }
}

function deleteCurrentScreenshot() {
  if (currentMatchImages.length === 0) return;
  currentMatchImages.splice(currentImageIndex, 1);
  if (currentImageIndex >= currentMatchImages.length) {
    currentImageIndex = Math.max(0, currentMatchImages.length - 1);
  }
  renderScreenshotCarousel();
  commitCurrentMatchScores();
}

function zoomScreenshot(delta) {
  screenshotZoom = Math.max(0.5, Math.min(4.0, screenshotZoom + delta));
  if (currentMatchImages[currentImageIndex]) {
    currentMatchImages[currentImageIndex].zoom = screenshotZoom;
  }
  applyScreenshotTransform();
}

function resetZoomScreenshot() {
  screenshotZoom = 1;
  screenshotPanX = 0;
  screenshotPanY = 0;
  if (currentMatchImages[currentImageIndex]) {
    currentMatchImages[currentImageIndex].zoom = 1;
    currentMatchImages[currentImageIndex].panX = 0;
    currentMatchImages[currentImageIndex].panY = 0;
  }
  applyScreenshotTransform();
}

function applyScreenshotTransform() {
  const imgEl = document.getElementById('calcScreenshotImg');
  if (imgEl) {
    imgEl.style.transform = `translate(${screenshotPanX}px, ${screenshotPanY}px) scale(${screenshotZoom})`;
  }
}

function onWheelScreenshot(e) {
  const imgEl = document.getElementById('calcScreenshotImg');
  if (!imgEl || imgEl.style.display === 'none') return;
  e.preventDefault();
  e.stopPropagation();

  if (e.ctrlKey) {
    const zoomDelta = e.deltaY < 0 ? 0.2 : -0.2;
    zoomScreenshot(zoomDelta);
  } else {
    // Scrolling mouse wheel or trackpad swipe moves the screenshot!
    screenshotPanX -= e.deltaX;
    screenshotPanY -= e.deltaY;
    if (currentMatchImages[currentImageIndex]) {
      currentMatchImages[currentImageIndex].panX = screenshotPanX;
      currentMatchImages[currentImageIndex].panY = screenshotPanY;
    }
    applyScreenshotTransform();
  }
}

function startDragScreenshot(e) {
  const imgEl = document.getElementById('calcScreenshotImg');
  if (!imgEl || imgEl.style.display === 'none') return;

  isDraggingScreenshot = true;
  dragStartX = e.clientX - screenshotPanX;
  dragStartY = e.clientY - screenshotPanY;
  e.preventDefault();
}

function onDragScreenshot(e) {
  if (!isDraggingScreenshot) return;
  screenshotPanX = e.clientX - dragStartX;
  screenshotPanY = e.clientY - dragStartY;
  if (currentMatchImages[currentImageIndex]) {
    currentMatchImages[currentImageIndex].panX = screenshotPanX;
    currentMatchImages[currentImageIndex].panY = screenshotPanY;
  }
  applyScreenshotTransform();
}

function endDragScreenshot() {
  isDraggingScreenshot = false;
}

function onTouchStartScreenshot(e) {
  const imgEl = document.getElementById('calcScreenshotImg');
  if (!imgEl || imgEl.style.display === 'none') return;
  if (e.touches.length === 1) {
    isDraggingScreenshot = true;
    dragStartX = e.touches[0].clientX - screenshotPanX;
    dragStartY = e.touches[0].clientY - screenshotPanY;
  }
}

function onTouchMoveScreenshot(e) {
  if (!isDraggingScreenshot || e.touches.length !== 1) return;
  e.preventDefault();
  screenshotPanX = e.touches[0].clientX - dragStartX;
  screenshotPanY = e.touches[0].clientY - dragStartY;
  if (currentMatchImages[currentImageIndex]) {
    currentMatchImages[currentImageIndex].panX = screenshotPanX;
    currentMatchImages[currentImageIndex].panY = screenshotPanY;
  }
  applyScreenshotTransform();
}

function onTouchEndScreenshot() {
  isDraggingScreenshot = false;
}

// ==========================================================================
// 8. Team Score Entry & Autocomplete (Zero Search Bar Overlap)
// ==========================================================================
// Helper to map positions taken by other teams in current match
// Helper to map positions taken by other committed teams in current match
function getTakenPositionsMap(excludeTeamName = '') {
  const cleanExclude = (excludeTeamName || '').trim().toUpperCase();
  const takenMap = new Map();
  currentMatchScores.forEach(s => {
    // Only committed teams hold a taken position!
    if (s.isCommitted && s.rank && s.name && s.name.trim().toUpperCase() !== cleanExclude) {
      takenMap.set(Number(s.rank), s.name.trim());
    }
  });
  return takenMap;
}

// Find first available finish position (starts at 1, avoids any already taken position)
function getFirstAvailablePosition(excludeTeamName = '') {
  const takenMap = getTakenPositionsMap(excludeTeamName);
  for (let r = 1; r <= 12; r++) {
    if (!takenMap.has(r)) {
      return r;
    }
  }
  return 12;
}

function updateCalcPositionUI(selectedRank) {
  const posInput = document.getElementById('calcPositionInput');
  const ptsBadge = document.getElementById('calcPositionPtsBadge');
  const conflictHint = document.getElementById('calcPosConflictHint');
  const quickBar = document.getElementById('calcPosQuickBar');

  const t = allTournaments.find(item => item.id === activeTournamentId);
  const currentTeam = currentMatchScores[calcTeamIndex];
  const curTeamName = currentTeam ? currentTeam.name.trim() : (document.getElementById('calcTeamSearchInput')?.value.trim() || '');

  const ppList = (t && t.positionPoints && t.positionPoints.length) ? t.positionPoints : DEFAULT_PP_12;
  const takenMap = getTakenPositionsMap(curTeamName);

  const rankNum = parseInt(selectedRank, 10);
  const isValidNum = !isNaN(rankNum) && rankNum >= 1 && rankNum <= 12;

  if (posInput && document.activeElement !== posInput) {
    posInput.value = isValidNum ? rankNum : '';
  }

  // Check if position is already taken by another COMMITTED team
  if (isValidNum && takenMap.has(rankNum)) {
    const otherTeam = takenMap.get(rankNum);
    if (posInput) posInput.classList.add('input-error');
    if (ptsBadge) {
      ptsBadge.textContent = 'Already Taken';
      ptsBadge.className = 'field-badge badge-error';
    }
    if (conflictHint) {
      conflictHint.style.display = 'flex';
      conflictHint.innerHTML = `
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>
        <span>Position <strong>#${rankNum}</strong> is already taken by <strong>${escapeHtml(otherTeam)}</strong>. Next team cannot take a position already taken.</span>
      `;
    }
  } else {
    if (posInput) posInput.classList.remove('input-error');
    if (conflictHint) conflictHint.style.display = 'none';

    if (isValidNum) {
      const pts = (ppList[rankNum - 1] !== undefined) ? ppList[rankNum - 1] : 0;
      if (ptsBadge) {
        ptsBadge.textContent = `${pts} pts`;
        ptsBadge.className = 'field-badge';
      }
    } else {
      if (ptsBadge) {
        ptsBadge.textContent = '0 pts';
        ptsBadge.className = 'field-badge';
      }
    }
  }

  // Render quick position pill buttons (1 to 12)
  if (quickBar) {
    let pillsHtml = '';
    for (let r = 1; r <= 12; r++) {
      const pts = (ppList[r - 1] !== undefined) ? ppList[r - 1] : 0;
      const isTaken = takenMap.has(r);
      const isCurrent = isValidNum && rankNum === r;
      const otherTeam = takenMap.get(r);

      if (isTaken) {
        pillsHtml += `
          <button type="button" class="pos-pill taken" disabled title="Position #${r} is already taken by ${escapeHtml(otherTeam)}">
            <span class="pill-rank">#${r}</span>
            <span class="pill-sub">Taken</span>
          </button>
        `;
      } else {
        pillsHtml += `
          <button type="button" class="pos-pill ${isCurrent ? 'active' : ''}" onclick="selectQuickPosition(${r})" title="Select Position #${r} (${pts} pts)">
            <span class="pill-rank">#${r}</span>
            <span class="pill-sub">${pts}pt</span>
          </button>
        `;
      }
    }
    quickBar.innerHTML = pillsHtml;
  }
}

// Alias for backwards compatibility
function updateCalcPositionOptions(selectedRank) {
  updateCalcPositionUI(selectedRank);
}

function selectQuickPosition(rank) {
  const posInput = document.getElementById('calcPositionInput');
  if (posInput) posInput.value = rank;
  const currentTeam = currentMatchScores[calcTeamIndex];
  if (!currentTeam || !currentTeam.isCommitted) {
    activeDraftRank = String(rank);
  }
  handleCalcPositionInput(rank);
}

// Points Calculator Prev Button State Updater
function updateCalcPrevButtonState() {
  const prevBtn = document.getElementById('btnCalcPrev');
  if (!prevBtn) return;
  if (calcHistoryCursor === -1) {
    prevBtn.disabled = calcEnteredHistory.length === 0;
  } else {
    prevBtn.disabled = calcHistoryCursor <= 0;
  }
}

function updateCalcClearButtonState() {
  const clearBtn = document.getElementById('btnCalcClearTeam');
  if (!clearBtn) return;
  const currentTeam = currentMatchScores[calcTeamIndex];
  const hasSavedScore = Boolean(
    currentTeam && (
      currentTeam.isCommitted ||
      (currentTeam.rank !== null && currentTeam.rank !== undefined) ||
      Number(currentTeam.kills) > 0
    )
  );
  clearBtn.style.display = hasSavedScore ? 'inline-flex' : 'none';
}

function handleCalcPositionInput(val) {
  const currentTeam = currentMatchScores[calcTeamIndex];
  if (!currentTeam || !currentTeam.isCommitted) {
    activeDraftRank = (val !== null && val !== undefined && val !== '') ? String(val) : '';
  }

  const curTeamName = currentTeam ? currentTeam.name.trim() : (document.getElementById('calcTeamSearchInput')?.value.trim() || '');

  const posVal = parseInt(val, 10);
  const takenMap = getTakenPositionsMap(curTeamName);

  if (isNaN(posVal) || posVal < 1) {
    updateCalcPositionUI('');
    return;
  }

  // Cap max at 12
  if (posVal > 12) {
    const posInput = document.getElementById('calcPositionInput');
    if (posInput) posInput.value = 12;
    handleCalcPositionInput(12);
    return;
  }

  // Live update UI: badge, conflict warning, quick pill active state.
  // CRITICAL: DO NOT commit or lock down position in currentMatchScores until user clicks 'Next Team'!
  updateCalcPositionUI(posVal);
}

function handleCalcPositionChange(e) {
  handleCalcPositionInput(e.target.value);
}

function handleCalcKillsChange(e) {
  const currentTeam = currentMatchScores[calcTeamIndex];
  const val = e && e.target ? e.target.value : (document.getElementById('calcKillsInput')?.value || '');
  if (!currentTeam || !currentTeam.isCommitted) {
    activeDraftKills = val;
  }
}

// Direct Slot Number & Team Dropdown Selectors
function populateCalcTeamDropdown() {
  const select = document.getElementById('calcTeamSelect');
  const countBadge = document.getElementById('calcTeamCountBadge');
  if (!select) return;

  if (countBadge) {
    const scoredCount = currentMatchScores.filter(s => s.isCommitted).length;
    countBadge.textContent = `${scoredCount}/${currentMatchScores.length} Scored`;
  }

  const optionsHtml = currentMatchScores.map((s, idx) => {
    const slotStr = s.slot !== undefined ? (s.slot < 10 ? '0' + s.slot : s.slot) : (idx + 1 < 10 ? '0' + (idx + 1) : (idx + 1));
    const isCurrent = idx === calcTeamIndex;
    const isTaken = s.isCommitted && !isCurrent;
    let statusLabel = '';
    if (s.isCommitted && s.rank !== null && s.rank !== undefined) {
      statusLabel = ` (Pos #${s.rank} · ${s.total || 0} pts - Taken)`;
    } else if (s.isCommitted && s.kills > 0) {
      statusLabel = ` (${s.kills} kills - Taken)`;
    }
    return `<option value="${idx}" ${isTaken ? 'disabled class="opt-taken"' : ''}>Slot ${slotStr} — ${escapeHtml(s.name)}${statusLabel}</option>`;
  }).join('');

  select.innerHTML = optionsHtml;
  select.value = String(calcTeamIndex);
}

function renderQuickSlotsBar() {
  const container = document.getElementById('calcQuickSlotsBar');
  if (!container) return;

  if (currentMatchScores.length === 0) {
    container.innerHTML = '<span style="font-size:11.5px;color:var(--gray);">No registered teams</span>';
    return;
  }

  container.innerHTML = currentMatchScores.map((s, idx) => {
    const isActive = idx === calcTeamIndex;
    const isScored = s.isCommitted && s.rank !== null && s.rank !== undefined;
    const isTaken = isScored && !isActive;
    const slotNum = s.slot !== undefined ? s.slot : (idx + 1);
    const shortName = s.name.length > 8 ? s.name.substring(0, 7) + '…' : s.name;
    const ptsText = isScored ? `#${s.rank}` : '';

    return `
      <button type="button" 
        class="quick-slot-pill ${isActive ? 'active' : ''} ${isScored ? 'scored' : ''} ${isTaken ? 'taken' : ''}" 
        ${isTaken ? 'disabled' : ''}
        onclick="selectTeamBySlotIndex(${idx})"
        title="Slot ${slotNum}: ${escapeHtml(s.name)}${isScored ? ` — Pos #${s.rank} (Already Scored)` : ' — Click to select'}">
        <span class="slot-pill-num">Slot ${slotNum}</span>
        <span class="slot-pill-name">${escapeHtml(shortName)}</span>
        ${isScored ? `<span class="slot-pill-rank">${ptsText}${isTaken ? ' Taken' : ''}</span>` : ''}
      </button>
    `;
  }).join('');
}

function handleSlotDirectInput(val) {
  if (!val) return;
  const slotNum = parseInt(val, 10);
  if (isNaN(slotNum)) return;

  // Look up registered team by slot number directly
  const targetIdx = currentMatchScores.findIndex(s => Number(s.slot) === slotNum);
  const badge = document.getElementById('calcSlotBadge');

  if (targetIdx !== -1) {
    if (currentMatchScores[targetIdx].isCommitted && targetIdx !== calcTeamIndex) {
      if (badge) {
        badge.textContent = `Slot ${slotNum} (Already Scored)`;
        badge.className = 'field-badge badge-error';
      }
      return;
    }
    loadTeamIntoCalcForm(targetIdx);
    if (badge) {
      badge.textContent = `Slot ${slotNum}`;
      badge.className = 'field-badge';
    }
  } else {
    if (badge) {
      badge.textContent = `Slot ${slotNum} Not Found`;
      badge.className = 'field-badge badge-error';
    }
  }
}

function handleTeamSelectDropdown(val) {
  const idx = parseInt(val, 10);
  if (!isNaN(idx) && idx >= 0 && idx < currentMatchScores.length) {
    if (currentMatchScores[idx].isCommitted && idx !== calcTeamIndex) {
      // Disallow selecting committed slot
      return;
    }
    loadTeamIntoCalcForm(idx);
  }
}

function selectTeamBySlotIndex(idx) {
  if (idx >= 0 && idx < currentMatchScores.length) {
    loadTeamIntoCalcForm(idx);
  }
}

function updateActiveTeamBanner() {
  const banner = document.getElementById('calcActiveTeamBanner');
  if (!banner) return;
  const item = currentMatchScores[calcTeamIndex];
  if (!item) {
    banner.innerHTML = '';
    return;
  }
  const slotNum = item.slot !== undefined ? item.slot : (calcTeamIndex + 1);
  const isScored = item.isCommitted && item.rank !== null && item.rank !== undefined;

  const t = allTournaments.find(x => x.id === activeTournamentId);
  const regTeam = (t && t.teams) ? t.teams.find(tm => tm.name.toUpperCase() === item.name.toUpperCase()) : null;
  const logo = (regTeam && regTeam.logo) ? regTeam.logo : '';

  let statusBadge = '';
  if (isScored) {
    statusBadge = `<span class="team-banner-badge scored">Pos #${item.rank} · ${item.kills || 0} Kills · ${item.total || 0} pts</span>`;
  }

  banner.innerHTML = `
    <div class="team-banner-left">
      <div class="team-banner-avatar ${logo ? 'has-img' : ''}">
        ${logo ? `<img src="${logo}" alt="${escapeHtml(item.name)}">` : `<span>${slotNum}</span>`}
      </div>
      <div class="team-banner-info">
        <div class="team-banner-slot">Slot ${slotNum < 10 ? '0' + slotNum : slotNum}</div>
        <div class="team-banner-name">${escapeHtml(item.name)}</div>
      </div>
    </div>
    <div class="team-banner-right">
      ${statusBadge}
    </div>
  `;
}

function loadTeamIntoCalcForm(index) {
  if (index < 0) index = 0;
  if (index >= currentMatchScores.length) index = currentMatchScores.length - 1;
  calcTeamIndex = index;

  const item = currentMatchScores[calcTeamIndex];
  if (!item) return;

  // Sync slot badge
  const slotInput = document.getElementById('calcSlotInput');
  const slotBadge = document.getElementById('calcSlotBadge');
  const actualSlot = item.slot !== undefined ? item.slot : (calcTeamIndex + 1);
  if (slotInput && document.activeElement !== slotInput) {
    slotInput.value = actualSlot;
  }
  if (slotBadge) {
    slotBadge.textContent = `Slot ${actualSlot}`;
    slotBadge.className = 'field-badge';
  }

  // Update active team banner (replaces dropdown)
  updateActiveTeamBanner();

  // Sync team select dropdown if present
  const teamSelect = document.getElementById('calcTeamSelect');
  if (teamSelect) {
    teamSelect.value = String(calcTeamIndex);
  }

  // Sync hidden search input for backwards compatibility
  const searchInput = document.getElementById('calcTeamSearchInput');
  if (searchInput) {
    searchInput.value = item.name;
    searchInput.classList.remove('input-error');
  }

  // CRITICAL: When switching slots, do NOT wipe entered kills! Preserve draft!
  const killsInput = document.getElementById('calcKillsInput');
  if (killsInput) {
    if (item.isCommitted) {
      killsInput.value = (item.baseKills !== undefined && item.baseKills !== null) ? item.baseKills : ((item.kills !== undefined && item.kills !== null) ? item.kills : '');
    } else {
      killsInput.value = activeDraftKills;
    }
  }

  // Position field:
  let rankToShow = '';
  if (item.isCommitted) {
    rankToShow = (item.rank !== null && item.rank !== undefined) ? item.rank : '';
  } else {
    if (!activeDraftRank) {
      activeDraftRank = String(getFirstAvailablePosition());
    }
    rankToShow = activeDraftRank;
  }
  updateCalcPositionUI(rankToShow);

  // Sync Quick Slots Bar and Prev / Clear Button State
  populateCalcTeamDropdown();
  renderQuickSlotsBar();
  updateCalcPrevButtonState();
  updateCalcClearButtonState();

  // Registered Players from tournament setup
  const headerTitle = document.getElementById('calcPlayersHeaderTitle');
  const chipsList = document.getElementById('calcPlayerChipsList');
  const players = item.players || [];

  if (headerTitle) {
    headerTitle.textContent = players.length > 0 ? `Registered Players (${players.length})` : 'Registered Players';
  }

  if (chipsList) {
    if (players.length > 0) {
      chipsList.innerHTML = players.map(p => `
        <span class="player-stat-chip">
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
          ${escapeHtml(p)}
        </span>
      `).join('');
    } else {
      chipsList.innerHTML = '<span style="font-size:12px;color:var(--gray);">No players were added for this team during tournament setup.</span>';
    }
  }
}

function handleTeamSearchInput(query) {
  const box = document.getElementById('calcSuggestionsBox');
  if (!box) return;

  const clean = (query || '').trim().toLowerCase();

  // If query is empty, show all registered teams in current match
  let matches = [];
  if (!clean) {
    matches = currentMatchScores;
  } else {
    // Search by team name or by slot number (e.g. "3", "03", "slot 3")
    matches = currentMatchScores.filter(t => {
      const nameMatch = t.name && t.name.toLowerCase().includes(clean);
      const slotNum = String(t.slot || '');
      const slotMatch = slotNum === clean || `0${slotNum}` === clean || `slot ${slotNum}`.includes(clean);
      return nameMatch || slotMatch;
    });
  }

  // If no registered team matches the typed query, display stylized "No results found" container
  if (matches.length === 0) {
    box.innerHTML = `
      <div class="calc-no-results">
        <div class="no-results-icon">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/><line x1="8" y1="11" x2="14" y2="11"/>
          </svg>
        </div>
        <div class="no-results-title">No registered team found</div>
        <div class="no-results-sub">No registered team matches "<strong>${escapeHtml(query)}</strong>". Please select from registered teams below or use Slot #.</div>
        <div class="no-results-actions">
          <button type="button" class="btn btn-xs" onmousedown="resetCalcSearchAndShowAll()">View All Registered Teams</button>
        </div>
      </div>
    `;
    box.style.display = 'block';
    return;
  }

  box.innerHTML = matches.map(m => {
    const isScored = m.rank !== null && m.rank !== undefined;
    const statusText = isScored ? `Pos #${m.rank} (${m.total || 0} pts)` : (m.players && m.players.length ? `${m.players.length} players` : 'Not scored');
    const slotStr = m.slot < 10 ? '0' + m.slot : m.slot;
    return `
      <div class="calc-suggestion-item" onmousedown="selectSuggestedTeam('${escapeHtml(m.name)}')">
        <div class="sugg-left">
          <span class="sugg-slot-badge">Slot ${slotStr}</span>
          <span class="sugg-team-name">${escapeHtml(m.name)}</span>
        </div>
        <span class="sugg-meta ${isScored ? 'sugg-meta-scored' : ''}">${statusText}</span>
      </div>
    `;
  }).join('');

  box.style.display = 'block';
}

function resetCalcSearchAndShowAll() {
  const searchInput = document.getElementById('calcTeamSearchInput');
  if (searchInput) {
    searchInput.value = '';
    searchInput.focus();
  }
  handleTeamSearchInput('');
}

function showTeamSuggestions() {
  const input = document.getElementById('calcTeamSearchInput');
  handleTeamSearchInput(input ? input.value : '');
}

function hideTeamSuggestions() {
  setTimeout(() => {
    const box = document.getElementById('calcSuggestionsBox');
    if (box) box.style.display = 'none';
  }, 220);
}

function selectSuggestedTeam(teamName) {
  const idx = currentMatchScores.findIndex(t => t.name.toUpperCase() === teamName.toUpperCase());
  if (idx !== -1) {
    loadTeamIntoCalcForm(idx);
  } else {
    const searchInput = document.getElementById('calcTeamSearchInput');
    if (searchInput) searchInput.value = teamName;
    const nextAvail = getFirstAvailablePosition(teamName);
    updateCalcPositionUI(nextAvail);
  }
  const box = document.getElementById('calcSuggestionsBox');
  if (box) box.style.display = 'none';
}

function toggleCalcPlayersBox() {
  const box = document.getElementById('calcPlayersBox');
  if (box) box.classList.toggle('open');
}

function handleCalcNextTeam() {
  const currentTeam = currentMatchScores[calcTeamIndex];
  if (!currentTeam) return;
  const teamName = currentTeam.name;

  const posInput = document.getElementById('calcPositionInput');
  const rankVal = parseInt(posInput ? posInput.value : '', 10);

  if (isNaN(rankVal) || rankVal < 1 || rankVal > 12) {
    alert(`Please enter a finish position (1-12) for ${teamName}.`);
    if (posInput) posInput.focus();
    return;
  }

  // Validation: ensure position is NOT already taken by another team in this match
  const takenMap = getTakenPositionsMap(teamName);
  if (takenMap.has(rankVal)) {
    const conflictName = takenMap.get(rankVal);
    alert(`Position #${rankVal} is already chosen by "${conflictName}" in this match. Next team cannot take a position that has already been taken.`);
    updateCalcPositionUI(rankVal);
    if (posInput) posInput.focus();
    return;
  }

  const killsVal = Math.max(0, parseInt(document.getElementById('calcKillsInput').value, 10) || 0);
  const t = allTournaments.find(item => item.id === activeTournamentId);
  const killMult = t ? t.killPoint : 1;
  const ppList = (t && t.positionPoints && t.positionPoints.length) ? t.positionPoints : DEFAULT_PP_12;
  const pp = (ppList[rankVal - 1] !== undefined) ? ppList[rankVal - 1] : 0;

  const total = pp + (killsVal * killMult);
  const booyah = (rankVal === 1) ? 1 : 0;

  currentTeam.rank = rankVal;
  currentTeam.basePP = pp;
  currentTeam.baseKills = killsVal;
  currentTeam.kills = killsVal;
  currentTeam.pp = pp;
  currentTeam.total = total;
  currentTeam.booyah = booyah;
  currentTeam.isCommitted = true;

  // Add this team to entered history if not already present
  if (!calcEnteredHistory.includes(calcTeamIndex)) {
    calcEnteredHistory.push(calcTeamIndex);
  }

  commitCurrentMatchScores();
  renderCalcEnteredTable();

  // If user was reviewing history and clicks next:
  if (calcHistoryCursor !== -1 && calcHistoryCursor < calcEnteredHistory.length - 1) {
    calcHistoryCursor++;
    loadTeamIntoCalcForm(calcEnteredHistory[calcHistoryCursor]);
    updateCalcPrevButtonState();
    return;
  }

  // Live entry mode: reset cursor
  calcHistoryCursor = -1;

  // Auto-increase position for next team:
  // "also for initial position the default value should be position 1 and should increase once the user clicks add team"
  const nextPos = getFirstAvailablePosition();
  activeDraftRank = String(nextPos);
  activeDraftKills = '';

  // Advance to next unscored team
  let nextUnscoredIdx = -1;
  for (let i = 1; i < currentMatchScores.length; i++) {
    const testIdx = (calcTeamIndex + i) % currentMatchScores.length;
    if (!currentMatchScores[testIdx].isCommitted || currentMatchScores[testIdx].rank === null || currentMatchScores[testIdx].rank === undefined) {
      nextUnscoredIdx = testIdx;
      break;
    }
  }

  if (nextUnscoredIdx !== -1) {
    loadTeamIntoCalcForm(nextUnscoredIdx);
  } else {
    const anyUnscored = currentMatchScores.findIndex(s => !s.isCommitted);
    if (anyUnscored !== -1) {
      loadTeamIntoCalcForm(anyUnscored);
    } else {
      // All teams scored -> switch to review tab
      switchCalcTab('entered');
    }
  }

  populateCalcTeamDropdown();
  renderQuickSlotsBar();
  updateCalcPrevButtonState();
}

function handleCalcPrevTeam() {
  if (calcEnteredHistory.length === 0) return;

  if (calcHistoryCursor === -1) {
    // Jump from live entry back to the last entered team
    calcHistoryCursor = calcEnteredHistory.length - 1;
  } else if (calcHistoryCursor > 0) {
    // Move backward in entered history
    calcHistoryCursor--;
  } else {
    return; // Already at the first entered team
  }

  const targetIdx = calcEnteredHistory[calcHistoryCursor];
  if (targetIdx !== undefined && targetIdx >= 0 && targetIdx < currentMatchScores.length) {
    loadTeamIntoCalcForm(targetIdx);
  }
  updateCalcPrevButtonState();
}

function clearCalcScoreAtIndex(idx) {
  const team = currentMatchScores[idx];
  if (!team) return;
  team.rank = null;
  team.basePP = 0;
  team.baseKills = 0;
  team.kills = 0;
  team.pp = 0;
  team.total = 0;
  team.booyah = 0;
  team.isCommitted = false;

  const histIdx = calcEnteredHistory.indexOf(idx);
  if (histIdx !== -1) {
    calcEnteredHistory.splice(histIdx, 1);
    if (calcHistoryCursor !== -1) {
      if (calcEnteredHistory.length === 0) {
        calcHistoryCursor = -1;
      } else if (calcHistoryCursor >= calcEnteredHistory.length) {
        calcHistoryCursor = calcEnteredHistory.length - 1;
      }
    }
  }
}

function handleCalcClearTeamScore() {
  const currentTeam = currentMatchScores[calcTeamIndex];
  if (!currentTeam) return;

  clearCalcScoreAtIndex(calcTeamIndex);
  activeDraftKills = '';
  activeDraftRank = '';

  const killsInput = document.getElementById('calcKillsInput');
  if (killsInput) killsInput.value = '';
  const posInput = document.getElementById('calcPositionInput');
  if (posInput) posInput.value = '';

  commitCurrentMatchScores();
  renderCalcEnteredTable();
  updateActiveTeamBanner();
  updateCalcPositionUI('');
  populateCalcTeamDropdown();
  renderQuickSlotsBar();
  updateCalcPrevButtonState();
  updateCalcClearButtonState();
}

function navigateCalcTeam(delta) {
  if (delta < 0) {
    handleCalcPrevTeam();
  } else {
    handleCalcNextTeam();
  }
}

function promptAddNewTeamInCalc() {
  const newName = prompt('Enter team name to add to this tournament:');
  if (!newName || !newName.trim()) return;

  const trimmed = newName.trim();
  const nextSlot = currentMatchScores.length + 1;
  const newTeam = { slot: nextSlot, name: trimmed, players: [], rank: null, kills: 0, pp: 0, total: 0, booyah: 0 };
  currentMatchScores.push(newTeam);

  calcTeamIndex = currentMatchScores.length - 1;
  loadTeamIntoCalcForm(calcTeamIndex);
}

// Auto-Rank teams by points descending
function autoRankCalcTeams() {
  const t = allTournaments.find(item => item.id === activeTournamentId);
  if (!t) return;

  // Sort descending by total points, tie breakers: kills, booyah
  currentMatchScores.sort((a, b) => {
    if (b.total !== a.total) return b.total - a.total;
    if (b.kills !== a.kills) return b.kills - a.kills;
    return b.booyah - a.booyah;
  });

  // Re-assign ranks 1..12 and recalculate PP
  currentMatchScores.forEach((item, idx) => {
    item.rank = idx + 1;
    const pp = t.positionPoints[idx] !== undefined ? t.positionPoints[idx] : 0;
    item.pp = pp;
    item.total = pp + (item.kills || 0) * t.killPoint;
    item.booyah = idx === 0 ? 1 : 0;
  });

  commitCurrentMatchScores();
  renderCalcEnteredTable();
  loadTeamIntoCalcForm(calcTeamIndex);
}

function renderCalcEnteredTable() {
  const tbody = document.getElementById('calcEnteredTableBody');
  const countBadge = document.getElementById('calcEnteredCount');

  // Count teams that have non-zero or assigned rank
  const scoredCount = currentMatchScores.filter(s => s.rank !== null || s.kills > 0).length;
  if (countBadge) countBadge.textContent = scoredCount;

  if (!tbody) return;

  const sorted = [...currentMatchScores].sort((a, b) => {
    if ((b.total || 0) !== (a.total || 0)) return (b.total || 0) - (a.total || 0);
    return (b.kills || 0) - (a.kills || 0);
  });

  tbody.innerHTML = sorted.map((item, idx) => {
    const pad2 = (n) => String(n).padStart(2, '0');
    const posTxt = item.rank ? `#${item.rank}` : '-';
    return `
      <tr>
        <td style="text-align:center;font-weight:700;color:var(--gray);">${idx + 1}</td>
        <td style="font-weight:700;color:var(--ink);">${escapeHtml(item.name)}</td>
        <td style="text-align:center;font-weight:600;">${posTxt}</td>
        <td style="text-align:center;">${pad2(item.kills || 0)}</td>
        <td style="text-align:center;">${pad2(item.pp || 0)}</td>
        <td style="text-align:center;font-weight:800;color:var(--purple);">${pad2(item.total || 0)}</td>
        <td style="text-align:center;">
          <div style="display:inline-flex;align-items:center;gap:6px;">
            <button type="button" style="background:transparent;border:none;color:var(--gray);cursor:pointer;" title="Edit Score" onclick="jumpToEditScore('${escapeHtml(item.name)}')">✏️</button>
            ${(item.isCommitted || item.rank !== null || Number(item.kills) > 0) ? `<button type="button" style="background:transparent;border:none;color:#ef4444;cursor:pointer;" title="Remove Taken Position &amp; Kills" onclick="clearEnteredTeamScore('${escapeHtml(item.name)}')">🗑️</button>` : ''}
          </div>
        </td>
      </tr>
    `;
  }).join('');
}

function clearEnteredTeamScore(teamName) {
  const idx = currentMatchScores.findIndex(s => s.name.toUpperCase() === teamName.toUpperCase());
  if (idx === -1) return;
  clearCalcScoreAtIndex(idx);
  commitCurrentMatchScores();
  renderCalcEnteredTable();
  if (idx === calcTeamIndex) {
    activeDraftKills = '';
    activeDraftRank = '';
    const killsInput = document.getElementById('calcKillsInput');
    if (killsInput) killsInput.value = '';
    const posInput = document.getElementById('calcPositionInput');
    if (posInput) posInput.value = '';
    updateActiveTeamBanner();
    updateCalcPositionUI('');
  } else {
    updateCalcPositionUI(document.getElementById('calcPositionInput')?.value || '');
  }
  populateCalcTeamDropdown();
  renderQuickSlotsBar();
  updateCalcPrevButtonState();
  updateCalcClearButtonState();
}

function jumpToEditScore(teamName) {
  const idx = currentMatchScores.findIndex(s => s.name.toUpperCase() === teamName.toUpperCase());
  if (idx !== -1) {
    loadTeamIntoCalcForm(idx);
    switchCalcTab('add');
  }
}

function saveCalculatedPoints(showAlert = false) {
  commitCurrentMatchScores();
  CookieStore.saveTournaments(allTournaments);
  if (showAlert) {
    alert('Match scores saved successfully!');
  }
}

// ==========================================================================
// 9. Format Generator in Backside (Never shown as raw text to user)
// ==========================================================================
function getFormattedPointsForMatch(scores) {
  const pad2 = (n) => String(n).padStart(2, '0');
  const sorted = [...scores].sort((a, b) => (b.total || 0) - (a.total || 0));
  return sorted.map(t => `${t.name},${pad2(t.booyah || 0)},${pad2(t.pp || 0)},${pad2(t.kills || 0)},${pad2(t.total || 0)}`).join('\n');
}

function getOverallAggregatedTeams(t) {
  if (t) recalculateTournamentScores(t);
  const teamTotals = new Map();

  (t.teams || []).forEach(team => {
    teamTotals.set(team.name.toUpperCase(), {
      name: team.name,
      booyah: 0,
      pp: 0,
      kills: 0,
      total: 0
    });
  });

  (t.matches || []).forEach(match => {
    (match.scores || []).forEach(score => {
      const key = score.name.toUpperCase();
      let record = teamTotals.get(key);
      if (!record) {
        record = { name: score.name, booyah: 0, pp: 0, kills: 0, total: 0 };
        teamTotals.set(key, record);
      }
      record.booyah += (score.booyah || 0);
      record.pp += (score.pp || 0);
      record.kills += (score.kills || 0);
      record.total += (score.total || 0);
    });
  });

  const list = Array.from(teamTotals.values());
  list.sort((a, b) => {
    if (b.total !== a.total) return b.total - a.total;
    if (b.kills !== a.kills) return b.kills - a.kills;
    return b.booyah - a.booyah;
  });
  return list;
}

// Open points table studio for the currently active match from the Calc modal
function submitToPointsTableGenerator() {
  saveCalculatedPoints(false);
  openPointsStudioForCurrentMatch();
}

// ==========================================================================
// 10. Standings & Tables Modal (Match-Specific vs Overall Standings)
// ==========================================================================
function openTablesModal(tournamentId) {
  closeAllModals();
  const t = allTournaments.find(item => item.id === tournamentId);
  if (!t) return;

  activeTournamentId = tournamentId;
  recalculateTournamentScores(t);

  const titleEl = document.getElementById('tablesModalTitle');
  if (titleEl) titleEl.textContent = `Standings — ${t.name}`;
  const headEl = document.getElementById('tablesHeading');
  if (headEl) headEl.textContent = `${t.name} Standings`;
  const subEl = document.getElementById('tablesSub');
  if (subEl) subEl.textContent = `Cumulative scores across all ${t.matches ? t.matches.length : 1} match(es)`;

  // Populate Filter Dropdown (Overall Standings, Match 1, Match 2...)
  const select = document.getElementById('tablesMatchFilter');
  if (select) {
    let html = `<option value="overall" selected>🏆 Overall Standings (All Matches Combined)</option>`;
    (t.matches || []).forEach(m => {
      html += `<option value="match_${m.id}">🎯 ${escapeHtml(m.name || 'Match ' + m.id)}</option>`;
    });
    select.innerHTML = html;
  }

  renderStandingsTable('overall');

  const overlay = document.getElementById('overlayTables');
  if (overlay) overlay.classList.add('show');
}

function handleTablesFilterChange(val) {
  renderStandingsTable(val);
}

function renderStandingsTable(filterValue) {
  const t = allTournaments.find(item => item.id === activeTournamentId);
  if (!t) return;

  const tbody = document.getElementById('standingsTableBody');
  const subLabel = document.getElementById('tablesSub');
  if (!tbody) return;

  let displayTeams = [];

  if (filterValue === 'overall') {
    if (subLabel) subLabel.textContent = `Cumulative scores across all ${t.matches ? t.matches.length : 1} match(es)`;
    displayTeams = getOverallAggregatedTeams(t);
  } else if (filterValue && filterValue.startsWith('match_')) {
    const matchId = parseInt(filterValue.replace('match_', ''), 10);
    const m = (t.matches || []).find(match => match.id === matchId);
    if (subLabel) subLabel.textContent = `Scores and placement points for ${m ? m.name : 'Match'}`;
    displayTeams = m ? [...(m.scores || [])].sort((a, b) => (b.total || 0) - (a.total || 0)) : [];
  } else {
    displayTeams = getOverallAggregatedTeams(t);
  }

  const pad2 = (n) => String(n).padStart(2, '0');

  if (displayTeams.length === 0) {
    tbody.innerHTML = `<tr><td colspan="6" style="text-align:center;padding:24px;color:var(--gray);">No team scores recorded yet. Click "Calculate" to enter scores.</td></tr>`;
    return;
  }

  tbody.innerHTML = displayTeams.map((team, idx) => `
    <tr>
      <td style="text-align:center;font-weight:800;color:var(--purple);">${idx + 1}</td>
      <td style="font-weight:700;">${escapeHtml(team.name)}</td>
      <td style="text-align:center;">${pad2(team.booyah || 0)}</td>
      <td style="text-align:center;">${pad2(team.pp || 0)}</td>
      <td style="text-align:center;">${pad2(team.kills || 0)}</td>
      <td style="text-align:center;font-weight:800;color:var(--purple);">${pad2(team.total || 0)}</td>
    </tr>
  `).join('');
}

function generateFilteredPointsTableGraphic() {
  openPointsStudioModal(activeTournamentId);
}

function openCalculateForCurrent() {
  if (activeTournamentId) {
    openCalculateModal(activeTournamentId);
  }
}

function openTablesForCurrent() {
  const calcOverlay = document.getElementById('overlayCalculate');
  if (calcOverlay && calcOverlay.classList.contains('show')) {
    saveCalculatedPoints(false);
  }
  const targetId = activeTournamentId || (allTournaments && allTournaments.length > 0 ? allTournaments[0].id : null);
  if (targetId) {
    openPointsStudioModal(targetId);
  }
}

// ==========================================================================
// 10B. Bonus & Penalty Points Subsystem
// ==========================================================================
let activeBPTargetCategory = 'pp'; // 'pp' (Placement Point) or 'kills' (Kills)
let activeBPTeamIndex = 0;
let activeBPEntryType = 'bonus'; // 'bonus' or 'penalty'

function hasAtLeastOneScoredMatch(t) {
  if (!t || !t.matches || t.matches.length === 0) return false;
  return t.matches.some(m =>
    m.scores && m.scores.some(s => (s.rank !== null && s.rank !== undefined && s.rank !== '') || (s.kills && s.kills > 0) || s.isCommitted)
  );
}

function recalculateTournamentScores(t) {
  if (!t || !t.matches) return;
  if (!t.bonusPenalties) t.bonusPenalties = [];

  const killPt = t.killPoint || 1;
  const ppList = (t.positionPoints && t.positionPoints.length) ? t.positionPoints : DEFAULT_PP_12;

  t.matches.forEach(m => {
    if (!m.scores) return;
    m.scores.forEach(s => {
      const adjustments = (t.bonusPenalties || []).filter(bp =>
        Number(bp.matchId) === Number(m.id) && bp.teamName.trim().toUpperCase() === s.name.trim().toUpperCase()
      );

      let ppBonus = 0, ppPenalty = 0;
      let killsBonus = 0, killsPenalty = 0;

      adjustments.forEach(a => {
        const pts = Number(a.points) || 0;
        if (a.target === 'pp') {
          if (a.type === 'bonus') ppBonus += pts;
          else if (a.type === 'penalty') ppPenalty += pts;
        } else if (a.target === 'kills') {
          if (a.type === 'bonus') killsBonus += pts;
          else if (a.type === 'penalty') killsPenalty += pts;
        }
      });

      // 1. Placement Points: ALWAYS dynamically derived from finish rank if present
      let basePP = 0;
      if (s.rank !== null && s.rank !== undefined && s.rank !== '') {
        const r = Number(s.rank);
        if (r >= 1 && r <= ppList.length) {
          basePP = ppList[r - 1] || 0;
        }
      }
      s.basePP = basePP;

      // 2. Base Kills: preserve user entered kills
      let baseKills = 0;
      if (adjustments.length > 0 && s.baseKills !== undefined && s.baseKills !== null) {
        baseKills = Number(s.baseKills) || 0;
      } else {
        baseKills = (s.kills !== undefined && s.kills !== null && s.kills !== '') ? Number(s.kills) : (Number(s.baseKills) || 0);
        s.baseKills = baseKills;
      }

      s.ppBonus = ppBonus;
      s.ppPenalty = ppPenalty;
      s.killsBonus = killsBonus;
      s.killsPenalty = killsPenalty;

      s.pp = (s.rank !== null && s.rank !== undefined && s.rank !== '') ? Math.max(0, basePP + ppBonus - ppPenalty) : (ppBonus > ppPenalty ? (ppBonus - ppPenalty) : 0);
      s.kills = Math.max(0, baseKills + killsBonus - killsPenalty);
      s.booyah = (Number(s.rank) === 1) ? 1 : 0;
      s.total = s.pp + (s.kills * killPt);
    });
  });
}

function openBonusPenaltyModal(tournamentId) {
  closeAllModals();
  const t = allTournaments.find(item => item.id === tournamentId);
  if (!t) return;
  activeTournamentId = tournamentId;

  // Bonus & Penalty is completely optional — never block the user
  if (!t.matches || t.matches.length === 0) {
    t.matches = [
      {
        id: 1,
        name: 'Match 1',
        images: [],
        scores: (t.teams || []).map(team => ({
          slot: team.slot,
          name: team.name,
          rank: null,
          kills: 0,
          booyah: 0,
          pp: 0,
          total: 0
        }))
      }
    ];
  }

  if (!t.bonusPenalties) t.bonusPenalties = [];
  recalculateTournamentScores(t);

  activeBPTeamIndex = 0;
  activeBPTargetCategory = 'pp';

  const titleEl = document.getElementById('bpModalTitle');
  if (titleEl) titleEl.textContent = `Bonus & Penalty Points — ${t.name}`;

  renderBPTeamsList();
  renderBPTeamDetails();
  closeAddBPEntryPopup();

  const overlay = document.getElementById('overlayBonusPenalty');
  if (overlay) overlay.classList.add('show');
}

function renderBPTeamsList() {
  const t = allTournaments.find(item => item.id === activeTournamentId);
  if (!t) return;

  const container = document.getElementById('bpTeamPillsBar');
  if (!container) return;

  const teams = t.teams || [];
  if (teams.length === 0) {
    container.innerHTML = '<span style="font-size:12px;color:var(--gray);">No registered teams</span>';
    return;
  }

  if (activeBPTeamIndex >= teams.length) activeBPTeamIndex = 0;

  const badge = document.getElementById('bpTeamBadge');
  const activeTeam = teams[activeBPTeamIndex];
  if (badge && activeTeam) {
    const slot = activeTeam.slot !== undefined ? activeTeam.slot : (activeBPTeamIndex + 1);
    badge.textContent = `Slot ${slot}`;
  }

  container.innerHTML = teams.map((tm, idx) => {
    const isActive = idx === activeBPTeamIndex;
    const slot = tm.slot !== undefined ? tm.slot : (idx + 1);

    const teamAdj = (t.bonusPenalties || []).filter(bp => bp.teamName.trim().toUpperCase() === tm.name.trim().toUpperCase());
    let netPts = 0;
    teamAdj.forEach(a => {
      const p = Number(a.points) || 0;
      if (a.type === 'bonus') netPts += p;
      else netPts -= p;
    });

    let adjBadge = '';
    if (netPts > 0) {
      adjBadge = `<span class="pill-adj pos">+${netPts} pts</span>`;
    } else if (netPts < 0) {
      adjBadge = `<span class="pill-adj neg">${netPts} pts</span>`;
    } else {
      adjBadge = `<span class="pill-adj" style="color:var(--gray);">0 pts</span>`;
    }

    return `
      <button type="button" class="bp-team-pill-btn ${isActive ? 'active' : ''}" onclick="selectBPTeam(${idx})">
        <span class="pill-slot">Slot ${slot < 10 ? '0' + slot : slot}</span>
        <span class="pill-name" title="${escapeHtml(tm.name)}">${escapeHtml(tm.name)}</span>
        ${adjBadge}
      </button>
    `;
  }).join('');
}

function selectBPTeam(idx) {
  activeBPTeamIndex = idx;
  renderBPTeamsList();
  renderBPTeamDetails();
  closeAddBPEntryPopup();
}

function renderBPTeamDetails() {
  const t = allTournaments.find(item => item.id === activeTournamentId);
  if (!t) return;

  const teams = t.teams || [];
  const currentTeam = teams[activeBPTeamIndex];
  if (!currentTeam) return;

  const slot = currentTeam.slot !== undefined ? currentTeam.slot : (activeBPTeamIndex + 1);
  const logo = currentTeam.logo || '';

  // Avatar
  const avatarBox = document.getElementById('bpTeamAvatar');
  if (avatarBox) {
    if (logo) {
      avatarBox.className = 'bp-avatar-box has-img';
      avatarBox.innerHTML = `<img src="${logo}" alt="${escapeHtml(currentTeam.name)}">`;
    } else {
      avatarBox.className = 'bp-avatar-box';
      avatarBox.innerHTML = `<span>${slot}</span>`;
    }
  }

  // Titles
  const titleEl = document.getElementById('bpTeamTitle');
  const subEl = document.getElementById('bpTeamSubtitle');
  if (titleEl) titleEl.textContent = currentTeam.name;
  if (subEl) subEl.textContent = `Slot ${slot < 10 ? '0' + slot : slot}`;

  // Net Adjustments
  const teamAdj = (t.bonusPenalties || []).filter(bp => bp.teamName.trim().toUpperCase() === currentTeam.name.trim().toUpperCase());
  let netPts = 0;
  teamAdj.forEach(a => {
    const p = Number(a.points) || 0;
    if (a.type === 'bonus') netPts += p;
    else netPts -= p;
  });

  const netValEl = document.getElementById('bpNetAdjustVal');
  if (netValEl) {
    if (netPts > 0) {
      netValEl.textContent = `+${netPts} pts`;
      netValEl.className = 'bp-net-val pos';
    } else if (netPts < 0) {
      netValEl.textContent = `${netPts} pts`;
      netValEl.className = 'bp-net-val neg';
    } else {
      netValEl.textContent = `0 pts`;
      netValEl.className = 'bp-net-val zero';
    }
  }

  // Cumulative Stats across all matches
  let totalPP = 0;
  let totalKills = 0;
  let totalPoints = 0;
  let matchesPlayed = 0;
  let totalWins = 0;

  (t.matches || []).forEach(m => {
    const score = (m.scores || []).find(s => s.name.trim().toUpperCase() === currentTeam.name.trim().toUpperCase());
    if (score && (score.rank !== null || score.kills > 0 || score.isCommitted)) {
      matchesPlayed++;
      totalPP += (score.pp || 0);
      totalKills += (score.kills || 0);
      totalPoints += (score.total || 0);
      if (score.booyah || score.rank === 1) totalWins++;
    }
  });

  const statPP = document.getElementById('bpStatPP');
  const statKP = document.getElementById('bpStatKP');
  const statTP = document.getElementById('bpStatTP');
  const statMP = document.getElementById('bpStatMP');
  const statWIN = document.getElementById('bpStatWIN');
  const statSlot = document.getElementById('bpStatSlot');

  if (statPP) statPP.textContent = totalPP;
  if (statKP) statKP.textContent = totalKills;
  if (statTP) statTP.textContent = totalPoints;
  if (statMP) statMP.textContent = matchesPlayed;
  if (statWIN) statWIN.textContent = totalWins;
  if (statSlot) statSlot.textContent = slot;

  renderBPAdjustmentsList();
  renderBPMatchCards();
}

function renderBPAdjustmentsList() {
  const t = allTournaments.find(item => item.id === activeTournamentId);
  if (!t) return;

  const currentTeam = (t.teams || [])[activeBPTeamIndex];
  if (!currentTeam) return;

  const container = document.getElementById('bpAdjustmentsList');
  if (!container) return;

  const teamAdj = (t.bonusPenalties || []).filter(bp => bp.teamName.trim().toUpperCase() === currentTeam.name.trim().toUpperCase());

  if (teamAdj.length === 0) {
    container.innerHTML = '<span class="bp-empty-adjustments">No bonus or penalty points applied to this team yet. Click "Add bonus points" or "Add penalty points" above.</span>';
    return;
  }

  const pad2 = (n) => String(n).padStart(2, '0');

  container.innerHTML = teamAdj.map(item => {
    const isBonus = item.type === 'bonus';
    const sign = isBonus ? '+' : '-';
    const catLabel = item.target === 'pp' ? 'Placement Point' : 'Kills';

    return `
      <div class="bp-badge-card ${isBonus ? 'bonus' : 'penalty'}">
        <div class="bp-badge-top-row">
          <div class="bp-badge-points-wrap">
            <span class="bp-badge-val">${sign}${item.points}</span>
            <span class="bp-badge-match-pill">M ${pad2(item.matchId)}</span>
            <span class="bp-badge-cat-tag">[${catLabel}]</span>
          </div>
          <button type="button" class="bp-badge-del-btn" onclick="deleteBPEntry('${item.id}')" title="Delete this entry">✕</button>
        </div>
        <div class="bp-badge-reason">${escapeHtml(item.reason || 'No reason specified')}</div>
      </div>
    `;
  }).join('');
}

function openAddBPEntryPopup(type) {
  const t = allTournaments.find(item => item.id === activeTournamentId);
  if (!t) return;

  const currentTeam = (t.teams || [])[activeBPTeamIndex];
  if (!currentTeam) return;

  activeBPEntryType = type; // 'bonus' or 'penalty'
  const isBonus = type === 'bonus';
  const slot = currentTeam.slot !== undefined ? currentTeam.slot : (activeBPTeamIndex + 1);

  // Set Modal Title and Action Labels
  const titleEl = document.getElementById('bpPopupModalTitle');
  if (titleEl) {
    titleEl.textContent = isBonus ? 'Add Bonus Points' : 'Add Penalty Points';
  }

  // Update popup team banner
  const nameEl = document.getElementById('bpPopupTeamName');
  const slotEl = document.getElementById('bpPopupTeamSlot');
  const avatarBox = document.getElementById('bpPopupTeamAvatar');
  const typePill = document.getElementById('bpPopupTypePill');

  if (nameEl) nameEl.textContent = currentTeam.name;
  if (slotEl) slotEl.textContent = `Slot ${slot < 10 ? '0' + slot : slot}`;

  if (avatarBox) {
    if (currentTeam.logo) {
      avatarBox.className = 'bp-popup-avatar-box has-img';
      avatarBox.innerHTML = `<img src="${currentTeam.logo}" alt="${escapeHtml(currentTeam.name)}">`;
    } else {
      avatarBox.className = 'bp-popup-avatar-box';
      avatarBox.innerHTML = `<span>${slot}</span>`;
    }
  }

  if (typePill) {
    typePill.textContent = isBonus ? '+ BONUS' : '– PENALTY';
    typePill.className = `bp-popup-type-pill ${isBonus ? 'bonus' : 'penalty'}`;
  }

  const submitBtn = document.getElementById('bpPopupSubmitBtn');
  if (submitBtn) {
    submitBtn.textContent = isBonus ? 'Confirm Bonus Points' : 'Confirm Penalty Points';
    submitBtn.className = `btn ${isBonus ? 'btn-popup-bonus-submit' : 'btn-popup-penalty-submit'}`;
  }

  // Populate matches dropdown
  const matchSelect = document.getElementById('bpInputMatch');
  if (matchSelect) {
    if (!t.matches || t.matches.length === 0) {
      t.matches = [{ id: 1, name: 'Match 1', images: [], scores: [] }];
    }
    matchSelect.innerHTML = t.matches.map(m => {
      return `<option value="${m.id}">${escapeHtml(m.name || 'Match ' + m.id)}</option>`;
    }).join('');
  }

  // Default category
  setBPPopupCategory('pp');

  // Reset inputs
  const ptsInput = document.getElementById('bpInputPoints');
  const reasonInput = document.getElementById('bpInputReason');
  if (ptsInput) ptsInput.value = '5';
  if (reasonInput) reasonInput.value = '';

  const overlay = document.getElementById('overlayBPEntryModal');
  if (overlay) overlay.classList.add('show');

  if (ptsInput) {
    setTimeout(() => ptsInput.focus(), 80);
  }
}

function closeAddBPEntryPopup() {
  const overlay = document.getElementById('overlayBPEntryModal');
  if (overlay) overlay.classList.remove('show');
}

function setBPPopupCategory(cat) {
  const hiddenInput = document.getElementById('bpInputCategory');
  if (hiddenInput) hiddenInput.value = cat;

  const ppBtn = document.getElementById('bpPopupCatPP');
  const killsBtn = document.getElementById('bpPopupCatKills');
  if (ppBtn) ppBtn.classList.toggle('active', cat === 'pp');
  if (killsBtn) killsBtn.classList.toggle('active', cat === 'kills');
}

function submitBPEntry() {
  const t = allTournaments.find(item => item.id === activeTournamentId);
  if (!t) return;

  const currentTeam = (t.teams || [])[activeBPTeamIndex];
  if (!currentTeam) return;

  const ptsInput = document.getElementById('bpInputPoints');
  const matchSelect = document.getElementById('bpInputMatch');
  const catInput = document.getElementById('bpInputCategory');
  const reasonInput = document.getElementById('bpInputReason');

  const pts = parseInt(ptsInput?.value, 10);
  if (isNaN(pts) || pts <= 0) {
    alert('Please enter a valid positive points amount.');
    if (ptsInput) ptsInput.focus();
    return;
  }

  const matchId = parseInt(matchSelect?.value, 10);
  if (isNaN(matchId)) {
    alert('Please select a valid match.');
    return;
  }

  const category = catInput?.value || 'pp';
  const reason = (reasonInput?.value || '').trim();
  if (!reason) {
    alert('Please enter a reason for this bonus/penalty adjustment.');
    if (reasonInput) reasonInput.focus();
    return;
  }

  if (!t.bonusPenalties) t.bonusPenalties = [];

  const newEntry = {
    id: 'bp_' + Date.now() + '_' + Math.random().toString(36).substr(2, 5),
    teamName: currentTeam.name,
    matchId: matchId,
    type: activeBPEntryType, // 'bonus' or 'penalty'
    target: category, // 'pp' or 'kills'
    points: pts,
    reason: reason,
    createdAt: new Date().toISOString()
  };

  t.bonusPenalties.push(newEntry);
  recalculateTournamentScores(t);
  CookieStore.saveTournaments(allTournaments);

  closeAddBPEntryPopup();
  renderBPTeamsList();
  renderBPTeamDetails();
}

function deleteBPEntry(entryId) {
  const t = allTournaments.find(item => item.id === activeTournamentId);
  if (!t || !t.bonusPenalties) return;

  t.bonusPenalties = t.bonusPenalties.filter(bp => bp.id !== entryId);
  recalculateTournamentScores(t);
  CookieStore.saveTournaments(allTournaments);

  renderBPTeamsList();
  renderBPTeamDetails();
}

function renderBPMatchCards() {
  const t = allTournaments.find(item => item.id === activeTournamentId);
  if (!t) return;

  const currentTeam = (t.teams || [])[activeBPTeamIndex];
  if (!currentTeam) return;

  const grid = document.getElementById('bpMatchesGrid');
  if (!grid) return;

  const matches = t.matches || [];
  if (matches.length === 0) {
    grid.innerHTML = '<span style="font-size:12px;color:var(--gray);">No matches found</span>';
    return;
  }

  const pad2 = (n) => String(n).padStart(2, '0');

  grid.innerHTML = matches.map(m => {
    const score = (m.scores || []).find(s => s.name.trim().toUpperCase() === currentTeam.name.trim().toUpperCase());
    const rankTxt = (score && score.rank !== null && score.rank !== undefined) ? `#${pad2(score.rank)}` : '-';
    const killsTxt = (score && score.kills !== undefined) ? pad2(score.kills) : '00';
    const ppTxt = (score && score.pp !== undefined) ? pad2(score.pp) : '00';
    const totalTxt = (score && score.total !== undefined) ? pad2(score.total) : '00';

    // Check adjustments for this team in this specific match
    const matchAdj = (t.bonusPenalties || []).filter(bp =>
      Number(bp.matchId) === Number(m.id) && bp.teamName.trim().toUpperCase() === currentTeam.name.trim().toUpperCase()
    );

    let adjPillsHtml = '';
    if (matchAdj.length > 0) {
      adjPillsHtml = `
        <div class="bp-match-adj-pills">
          ${matchAdj.map(a => {
            const isB = a.type === 'bonus';
            const cat = a.target === 'pp' ? 'PP' : 'KP';
            return `<span class="bp-mini-chip ${isB ? 'bonus' : 'penalty'}">${isB ? '+' : '-'}${a.points} ${cat} (${escapeHtml(a.reason || '')})</span>`;
          }).join('')}
        </div>
      `;
    }

    return `
      <div class="bp-match-card">
        <div class="bp-match-card-top">
          <span class="bp-match-title">${escapeHtml(m.name || 'Match ' + m.id)}</span>
          <span class="bp-match-total">${totalTxt} pts</span>
        </div>
        <div class="bp-match-stats-row">
          <div class="bp-match-stat-box">
            <span class="stat-mini-label">#Rank</span>
            <span class="stat-mini-val">${rankTxt}</span>
            <span class="stat-mini-sub">Points ${ppTxt}</span>
          </div>
          <div class="bp-match-stat-box">
            <span class="stat-mini-label">Kills</span>
            <span class="stat-mini-val">${killsTxt}</span>
            <span class="stat-mini-sub">Points ${killsTxt}</span>
          </div>
        </div>
        ${adjPillsHtml}
      </div>
    `;
  }).join('');
}

// ==========================================================================
// 11. Slot List Studio (2-Stage: Select Design -> Customize & Export PNG)
// ==========================================================================
let slotSelectedTemplate = 'imperial';

function getSlotDesigns() {
  return Array.isArray(window.SLOT_LIST_DESIGNS) ? window.SLOT_LIST_DESIGNS : [];
}

function getSelectedSlotDesign() {
  const designs = getSlotDesigns();
  return designs.find(d => d.id === slotSelectedTemplate) || designs[0] || null;
}

function renderSlotTemplateCards() {
  const designs = getSlotDesigns();
  if (designs.length > 0 && !designs.some(d => d.id === slotSelectedTemplate)) {
    slotSelectedTemplate = designs[0].id;
  }
  renderDesignCardsGrid({
    gridId: 'slotTemplatesGrid',
    designs,
    selectedId: slotSelectedTemplate,
    selectFnName: 'selectSlotTemplate',
    defaultBadge: '12 Slots'
  });
}

function goToSlotStudioStage(stageNum) {
  const stage1 = document.getElementById('slotStage1');
  const stage2 = document.getElementById('slotStage2');
  if (stage1) stage1.style.display = stageNum === 1 ? 'block' : 'none';
  if (stage2) stage2.style.display = stageNum === 1 ? 'none' : 'block';
  const modalBody = document.querySelector('#overlaySlotList .win-body');
  if (modalBody) modalBody.scrollTop = 0;
}

function selectSlotTemplate(templateId) {
  slotSelectedTemplate = templateId;
  syncSelectedCardsInGrid('slotTemplatesGrid', slotSelectedTemplate);
  renderSlotLogoPreviews();
  renderStudioSocialState('slot', getSelectedSlotDesign());
  goToSlotStudioStage(2);
}

function openSlotListModal(tournamentId) {
  closeAllModals();
  const t = allTournaments.find(item => item.id === tournamentId);
  if (!t) return;

  activeTournamentId = tournamentId;

  const titleEl = document.getElementById('slotListModalTitle');
  if (titleEl) titleEl.textContent = `Slot List Studio: ${t.name}`;
  const headEl = document.getElementById('slotListHeading');
  if (headEl) headEl.textContent = `${t.name} — Stage Headings & Slot Roster`;

  renderSlotTemplateCards();
  goToSlotStudioStage(1);
  syncSelectedCardsInGrid('slotTemplatesGrid', slotSelectedTemplate);

  if (t.logo && !studioTournLogo) {
    studioTournLogo = t.logo;
  }
  renderSlotLogoPreviews();
  loadSavedSocialsIntoInputs('slotSocialInstagram', 'slotSocialYoutube', 'slotSocialDiscord');
  renderStudioSocialState('slot', getSelectedSlotDesign());

  const container = document.getElementById('slotRosterList');
  const teams = [...(t.teams || [])].sort((a, b) => a.slot - b.slot);

  if (teams.length === 0) {
    container.innerHTML = '<p style="text-align:center;padding:20px;color:var(--gray);">No teams added to this tournament.</p>';
  } else {
    container.innerHTML = teams.map(team => {
      const slotPad = team.slot < 10 ? `0${team.slot}` : `${team.slot}`;
      const playersTxt = team.players && team.players.length > 0
        ? `Players: ${team.players.join(', ')}`
        : 'No players assigned';
      const logoImg = team.logo
        ? `<img src="${team.logo}" class="team-thumb" alt="Logo">`
        : `<div class="team-thumb" style="display:flex;align-items:center;justify-content:center;font-size:11px;font-weight:700;color:var(--gray);">#${slotPad}</div>`;

      return `
        <div class="entered-team-row">
          <div class="team-row-left">
            <span class="slot-tag">Slot ${slotPad}</span>
            ${logoImg}
            <div class="team-name-info">
              <span class="team-info-name">${escapeHtml(team.name)}</span>
              <span class="team-info-players">${escapeHtml(playersTxt)}</span>
            </div>
          </div>
        </div>
      `;
    }).join('');
  }

  const overlay = document.getElementById('overlaySlotList');
  if (overlay) overlay.classList.add('show');
}

async function generateSlotListGraphic() {
  const t = allTournaments.find(item => item.id === activeTournamentId);
  if (!t) return;

  const teamsMap = {};
  (t.teams || []).forEach(team => {
    if (team.slot >= 1 && team.slot <= 12) {
      teamsMap[team.slot] = team.name;
    }
  });

  const stageInput = document.getElementById('slotStageInput');
  const dayInput = document.getElementById('slotDayInput');
  const stage = (stageInput && stageInput.value.trim()) ? stageInput.value.trim().toUpperCase() : 'GRAND FINALS';
  const day = (dayInput && dayInput.value.trim()) ? dayInput.value.trim().toUpperCase() : '';

  lastGeneratedFrom = 'slot';
  currentMode = 'slot';

  await ensureFonts();
  await renderSlotStudioGraphic(stage, day, teamsMap);
}

// ==========================================================================
// 12. Delete Tournament Modal
// ==========================================================================
function promptDeleteTournament(tournamentId) {
  closeAllModals();
  const t = allTournaments.find(item => item.id === tournamentId);
  if (!t) return;

  deleteTargetId = tournamentId;
  const nameEl = document.getElementById('deleteTournamentName');
  if (nameEl) nameEl.textContent = `"${t.name}"`;

  const overlay = document.getElementById('overlayDelete');
  if (overlay) overlay.classList.add('show');
}

function confirmDeleteTournament() {
  if (!deleteTargetId) return;

  allTournaments = allTournaments.filter(t => t.id !== deleteTargetId);
  CookieStore.saveTournaments(allTournaments);

  deleteTargetId = null;
  closeAllModals();
  renderTournaments();
}

// ==========================================================================
// 13. Graphics Engine (Canvas Renderers for Points & Slot Lists)
// ==========================================================================
function loadImg(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}

function measureSpacedText(ctx, text, spacing) {
  if (!spacing || text.length <= 1) return ctx.measureText(text).width;
  let total = 0;
  for (let i = 0; i < text.length; i++) {
    total += ctx.measureText(text[i]).width + (i < text.length - 1 ? spacing : 0);
  }
  return total;
}

function fitText(ctx, text, x, y, maxWidth, baseSize, weight, family, letterSpacing = 0) {
  let size = baseSize;
  const spacing = Number(letterSpacing) || 0;
  ctx.font = `${weight} ${size}px '${family}', sans-serif`;
  while (measureSpacedText(ctx, text, spacing) > maxWidth && size > 10) {
    size -= 1;
    ctx.font = `${weight} ${size}px '${family}', sans-serif`;
  }
  if (!spacing || text.length <= 1) {
    ctx.fillText(text, x, y);
    return;
  }
  const totalWidth = measureSpacedText(ctx, text, spacing);
  const align = ctx.textAlign || 'left';
  let currX = x;
  if (align === 'center') currX = x - totalWidth / 2;
  else if (align === 'right') currX = x - totalWidth;

  const prevAlign = ctx.textAlign;
  ctx.textAlign = 'left';
  for (let i = 0; i < text.length; i++) {
    ctx.fillText(text[i], currX, y);
    currX += ctx.measureText(text[i]).width + spacing;
  }
  ctx.textAlign = prevAlign;
}

function parsePointsTeams(raw) {
  const lines = raw.split('\n');
  const teams = [];
  lines.forEach(line => {
    line = line.trim();
    if (!line) return;
    const parts = line.split(',').map(p => p.trim());
    if (parts.length < 2) return;
    const name = parts[0];
    if (!name) return;
    const nums = parts.slice(1).filter(p => p.length > 0);
    if (nums.length === 0) return;
    teams.push({
      name,
      booyah: nums[0] || '',
      pp: nums[1] || '',
      kills: nums[2] || '',
      total: nums[3] || ''
    });
  });
  return teams.slice(0, 12);
}

// ==========================================================================
// 13B. Points Table Graphic Studio & Renderer (Data-Driven via designs.js)
// ==========================================================================
let studioLeftLogo = null;
let studioRightLogo = null;
let studioTournLogo = null;
let studioLogoScales = { left: 100, right: 100, crest: 100 };
let studioSelectedTemplate = 'vanguard';
let unlockedHiddenDesignIds = new Set();

function getPointsDesigns() {
  return Array.isArray(window.POINTS_TABLE_DESIGNS) ? window.POINTS_TABLE_DESIGNS : [];
}

function getHiddenPointsDesigns() {
  return Array.isArray(window.HIDDEN_POINTS_TABLE_DESIGNS) ? window.HIDDEN_POINTS_TABLE_DESIGNS : [];
}

function getUnlockedHiddenPointsDesigns() {
  return getHiddenPointsDesigns().filter(d => unlockedHiddenDesignIds.has(d.id));
}

function getSelectedPointsDesign() {
  const designs = [...getPointsDesigns(), ...getUnlockedHiddenPointsDesigns()];
  return designs.find(d => d.id === studioSelectedTemplate) || getPointsDesigns()[0] || null;
}

function resolveAssetUrl(path) {
  if (!path) return null;
  if (typeof window.resolveDesignAsset === 'function') {
    return window.resolveDesignAsset(path);
  }
  return path;
}

function syncSelectedCardsInGrid(gridId, selectedId) {
  const grid = document.getElementById(gridId);
  if (!grid) return;
  grid.querySelectorAll('.ps-template-card[data-template-id]').forEach(card => {
    card.classList.toggle('active', card.getAttribute('data-template-id') === selectedId);
  });
}

function syncSelectedTemplateCards() {
  syncSelectedCardsInGrid('psTemplatesGrid', studioSelectedTemplate);
  syncSelectedCardsInGrid('psHiddenTemplatesGrid', studioSelectedTemplate);
}

function renderDesignCardsGrid({ gridId, designs, selectedId, selectFnName, defaultBadge }) {
  const grid = document.getElementById(gridId);
  if (!grid) return;
  if (!Array.isArray(designs) || designs.length === 0) {
    grid.innerHTML = '<p style="text-align:center;padding:20px;color:var(--gray);">No designs configured yet.</p>';
    return;
  }

  grid.innerHTML = designs.map(d => {
    const w = d.width || 819;
    const h = d.height || 1024;
    const previewSrc = resolveAssetUrl(d.previewImage) || '';
    const resLabel = d.resolutionLabel || `${w} × ${h} HD`;
    const badge = d.badge || defaultBadge;
    const isActive = d.id === selectedId ? ' active' : '';
    const safeId = escapeHtml(d.id);

    return `
      <div class="ps-template-card${isActive}" data-template-id="${safeId}" onclick="${selectFnName}('${safeId}')">
        <div class="ps-template-img-wrap" style="aspect-ratio:${w} / ${h};">
          <img src="${escapeHtml(previewSrc)}" alt="${escapeHtml(d.name)} Preview">
          <span class="ps-spec-pill">${escapeHtml(resLabel)}</span>
        </div>
        <div class="ps-template-info">
          <div class="ps-template-title-row">
            <span class="ps-template-name">${escapeHtml(d.name)}</span>
            <span class="ps-template-mode-badge">${escapeHtml(badge)}</span>
          </div>
          <button type="button" class="btn btn-primary ps-btn-choose" onclick="event.stopPropagation(); ${selectFnName}('${safeId}')">
            Select Design &rarr;
          </button>
        </div>
      </div>
    `;
  }).join('');
}

function renderStudioTemplateCards() {
  const designs = getPointsDesigns();
  const allAvail = [...designs, ...getUnlockedHiddenPointsDesigns()];
  if (designs.length > 0 && !allAvail.some(d => d.id === studioSelectedTemplate)) {
    studioSelectedTemplate = designs[0].id;
  }
  renderDesignCardsGrid({
    gridId: 'psTemplatesGrid',
    designs,
    selectedId: studioSelectedTemplate,
    selectFnName: 'selectPointsTemplate',
    defaultBadge: '12 Teams'
  });

  const grid = document.getElementById('psTemplatesGrid');
  if (grid) {
    grid.insertAdjacentHTML('beforeend', `
      <div class="ps-template-card ps-custom-pt-card" onclick="openCustomPTView()">
        <div class="ps-template-img-wrap ps-custom-pt-visual">
          <span class="ps-spec-pill">CUSTOM / CODE</span>
          <div class="ps-custom-pt-icon">
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <rect x="3" y="11" width="18" height="11" rx="2" ry="2"/>
              <path d="M7 11V7a5 5 0 0 1 10 0v4"/>
            </svg>
          </div>
          <div class="ps-custom-pt-headline">Custom PT</div>
          <div class="ps-custom-pt-sub">Request a custom design or enter your access code</div>
        </div>
        <div class="ps-template-info">
          <div class="ps-template-title-row">
            <span class="ps-template-name">Custom PT</span>
            <span class="ps-template-mode-badge">Private / VIP</span>
          </div>
          <button type="button" class="btn btn-primary ps-btn-choose" onclick="event.stopPropagation(); openCustomPTView()">
            Open Custom PT &rarr;
          </button>
        </div>
      </div>
    `);
  }
}

function renderUnlockedHiddenTemplates() {
  const wrap = document.getElementById('psHiddenDesignsWrap');
  const unlocked = getUnlockedHiddenPointsDesigns();
  if (!wrap) return;
  if (unlocked.length === 0) {
    wrap.style.display = 'none';
    return;
  }
  wrap.style.display = 'block';
  renderDesignCardsGrid({
    gridId: 'psHiddenTemplatesGrid',
    designs: unlocked,
    selectedId: studioSelectedTemplate,
    selectFnName: 'selectPointsTemplate',
    defaultBadge: 'Hidden • 12 Teams'
  });
}

function openCustomPTView() {
  const stage1 = document.getElementById('psStage1');
  const stage2 = document.getElementById('psStage2');
  const customView = document.getElementById('psCustomView');
  if (stage1) stage1.style.display = 'none';
  if (stage2) stage2.style.display = 'none';
  if (customView) customView.style.display = 'block';

  const errEl = document.getElementById('psCustomCodeError');
  const succEl = document.getElementById('psCustomCodeSuccess');
  if (errEl) errEl.style.display = 'none';
  if (succEl) succEl.style.display = 'none';

  renderUnlockedHiddenTemplates();

  const modalBody = document.querySelector('#overlayPointsStudio .win-body');
  if (modalBody) modalBody.scrollTop = 0;

  const codeInput = document.getElementById('psCustomCodeInput');
  if (codeInput) setTimeout(() => codeInput.focus(), 40);
}

function unlockHiddenPointsDesign() {
  const input = document.getElementById('psCustomCodeInput');
  const errEl = document.getElementById('psCustomCodeError');
  const succEl = document.getElementById('psCustomCodeSuccess');
  if (!input) return;

  const code = input.value.trim();
  if (!code) {
    if (errEl) {
      errEl.textContent = 'Please enter an access code.';
      errEl.style.display = 'block';
    }
    if (succEl) succEl.style.display = 'none';
    return;
  }

  const hiddenDesigns = getHiddenPointsDesigns();
  const matches = hiddenDesigns.filter(d => {
    const expected = String(d.accessCode || '').trim();
    return expected && expected.toLowerCase() === code.toLowerCase();
  });

  if (matches.length === 0) {
    if (errEl) {
      errEl.textContent = 'Invalid code. Please check your access code and try again.';
      errEl.style.display = 'block';
    }
    if (succEl) succEl.style.display = 'none';
    return;
  }

  matches.forEach(d => unlockedHiddenDesignIds.add(d.id));
  if (errEl) errEl.style.display = 'none';
  if (succEl) {
    succEl.textContent = `Unlocked ${matches.length} hidden design${matches.length > 1 ? 's' : ''}! Select below to customize.`;
    succEl.style.display = 'block';
  }
  renderUnlockedHiddenTemplates();
}

function loadSavedSocialsIntoInputs(igId, ytId, dcId) {
  const savedIg = localStorage.getItem('vanguard_social_ig');
  const savedYt = localStorage.getItem('vanguard_social_yt');
  const savedDc = localStorage.getItem('vanguard_social_dc');
  const igEl = document.getElementById(igId);
  const ytEl = document.getElementById(ytId);
  const dcEl = document.getElementById(dcId);
  if (igEl && savedIg !== null) igEl.value = savedIg;
  if (ytEl && savedYt !== null) ytEl.value = savedYt;
  if (dcEl && savedDc !== null) dcEl.value = savedDc;
}

function readAndSaveSocialInputs(igId, ytId, dcId) {
  const igEl = document.getElementById(igId);
  const ytEl = document.getElementById(ytId);
  const dcEl = document.getElementById(dcId);
  const igVal = igEl ? igEl.value.trim() : '';
  const ytVal = ytEl ? ytEl.value.trim() : '';
  const dcVal = dcEl ? dcEl.value.trim() : '';
  localStorage.setItem('vanguard_social_ig', igVal);
  localStorage.setItem('vanguard_social_yt', ytVal);
  localStorage.setItem('vanguard_social_dc', dcVal);
  return { igVal, ytVal, dcVal };
}

function goToStudioStage(stageNum) {
  const stage1 = document.getElementById('psStage1');
  const stage2 = document.getElementById('psStage2');
  const customView = document.getElementById('psCustomView');
  if (customView) customView.style.display = 'none';
  if (stageNum === 1) {
    if (stage1) stage1.style.display = 'block';
    if (stage2) stage2.style.display = 'none';
  } else {
    if (stage1) stage1.style.display = 'none';
    if (stage2) stage2.style.display = 'block';
  }
  const modalBody = document.querySelector('#overlayPointsStudio .win-body');
  if (modalBody) modalBody.scrollTop = 0;
}

function selectPointsTemplate(templateId) {
  studioSelectedTemplate = templateId;
  syncSelectedTemplateCards();
  const design = getSelectedPointsDesign();
  renderStudioLogoPreviews();
  renderStudioHeadingState(design);
  renderStudioSocialState('ps', design);
  goToStudioStage(2);
}

function openPointsStudioModal(tournamentId) {
  closeAllModals();
  const targetId = tournamentId || activeTournamentId || (allTournaments && allTournaments.length > 0 ? allTournaments[0].id : null);
  if (!targetId) return;
  activeTournamentId = targetId;

  const t = allTournaments.find(item => item.id === targetId);
  if (!t) return;

  // Title
  const titleEl = document.getElementById('psTournamentTitle');
  if (titleEl) titleEl.textContent = `Points Table Studio: ${t.name}`;

  // Render design cards from designs.js and show Stage 1 first
  renderStudioTemplateCards();
  goToStudioStage(1);
  syncSelectedTemplateCards();

  // Scope select options
  const scopeSelect = document.getElementById('psMatchScopeSelect');
  if (scopeSelect) {
    let opts = `<option value="overall" selected>🏆 Overall Standings (All Matches Combined)</option>`;
    if (t.matches && t.matches.length > 0) {
      t.matches.forEach((m, idx) => {
        const matchTitle = m.name || `Match ${idx + 1}`;
        opts += `<option value="${idx}">🎯 ${escapeHtml(matchTitle)}</option>`;
      });
    }
    scopeSelect.innerHTML = opts;
    scopeSelect.value = 'overall';
  }

  // Default headings
  const subHeadingInput = document.getElementById('psSubHeadingInput');
  if (subHeadingInput) {
    if (!subHeadingInput.value) subHeadingInput.value = 'DAY 1';
  }

  const mainHeadingInput = document.getElementById('psMainHeadingInput');
  if (mainHeadingInput) {
    mainHeadingInput.value = 'OVERALL STANDINGS';
  }

  // Pre-load tournament logo if available and not already uploaded
  if (t.logo && !studioTournLogo) {
    studioTournLogo = t.logo;
  }
  renderStudioLogoPreviews();

  // Load saved social handles from localStorage
  loadSavedSocialsIntoInputs('psSocialInstagram', 'psSocialYoutube', 'psSocialDiscord');
  const currentDesign = getSelectedPointsDesign();
  renderStudioHeadingState(currentDesign);
  renderStudioSocialState('ps', currentDesign);

  const overlay = document.getElementById('overlayPointsStudio');
  if (overlay) overlay.classList.add('show');
}

function openPointsStudioForCurrentMatch() {
  const targetId = activeTournamentId || (allTournaments && allTournaments.length > 0 ? allTournaments[0].id : null);
  if (!targetId) return;
  openPointsStudioModal(targetId);
  goToStudioStage(1); // Always show Stage 1 first so user picks design first
  const scopeSelect = document.getElementById('psMatchScopeSelect');
  if (scopeSelect && typeof activeMatchIndex === 'number' && activeMatchIndex >= 0) {
    scopeSelect.value = String(activeMatchIndex);
    handleStudioScopeChange(String(activeMatchIndex));
  }
}

function handleStudioScopeChange(val) {
  const mainInput = document.getElementById('psMainHeadingInput');
  if (!mainInput) return;
  if (val === 'overall') {
    mainInput.value = 'OVERALL STANDINGS';
  } else {
    const matchNum = parseInt(val, 10) + 1;
    mainInput.value = `MATCH ${matchNum}`;
  }
}

function handleStudioLogoUpload(file, slotKey) {
  if (!file) return;
  const reader = new FileReader();
  reader.onload = (e) => {
    if (slotKey === 'left') studioLeftLogo = e.target.result;
    else if (slotKey === 'right') studioRightLogo = e.target.result;
    else studioTournLogo = e.target.result;
    renderAllStudioLogoPreviews();
  };
  reader.readAsDataURL(file);
}

function removeStudioLogoSlot(slotKey) {
  const inputIds = slotKey === 'left'
    ? ['psLeftLogoInput', 'slotLeftLogoInput']
    : slotKey === 'right'
      ? ['psRightLogoInput', 'slotRightLogoInput']
      : ['psTournLogoInput', 'slotTournLogoInput'];
  if (slotKey === 'left') studioLeftLogo = '__none';
  else if (slotKey === 'right') studioRightLogo = '__none';
  else studioTournLogo = '__none';
  inputIds.forEach(id => {
    const input = document.getElementById(id);
    if (input) input.value = '';
  });
  renderAllStudioLogoPreviews();
}

function handleStudioLeftLogo(file) { handleStudioLogoUpload(file, 'left'); }
function removeStudioLeftLogo() { removeStudioLogoSlot('left'); }
function handleStudioRightLogo(file) { handleStudioLogoUpload(file, 'right'); }
function removeStudioRightLogo() { removeStudioLogoSlot('right'); }
function handleStudioTournLogo(file) { handleStudioLogoUpload(file, 'crest'); }
function removeStudioTournLogo() { removeStudioLogoSlot('crest'); }

function setupStudioDragAndDrop() {
  const setupZone = (dropzoneId, fileHandler) => {
    const zone = document.getElementById(dropzoneId);
    if (!zone || zone._dragBound) return;
    zone._dragBound = true;

    ['dragenter', 'dragover'].forEach(name => {
      zone.addEventListener(name, (e) => {
        e.preventDefault();
        e.stopPropagation();
        const card = zone.closest('.ps-logo-card');
        if (card && card.classList.contains('is-disabled')) return;
        zone.classList.add('drag-active');
      }, false);
    });

    ['dragleave', 'drop'].forEach(name => {
      zone.addEventListener(name, (e) => {
        e.preventDefault();
        e.stopPropagation();
        zone.classList.remove('drag-active');
      }, false);
    });

    zone.addEventListener('drop', (e) => {
      const card = zone.closest('.ps-logo-card');
      if (card && card.classList.contains('is-disabled')) return;
      if (e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0]) {
        fileHandler(e.dataTransfer.files[0]);
      }
    }, false);
  };

  ['ps', 'slot', 'cert'].forEach(prefix => {
    setupZone(`${prefix}LeftLogoDropzone`, handleStudioLeftLogo);
    setupZone(`${prefix}TournLogoDropzone`, handleStudioTournLogo);
    setupZone(`${prefix}RightLogoDropzone`, handleStudioRightLogo);
  });
}

function resolveStudioLogoSrc(stateValue, logoCfg) {
  if (stateValue && stateValue !== '__none') return stateValue;
  if (stateValue === null && logoCfg && logoCfg.defaultImage) {
    return resolveAssetUrl(logoCfg.defaultImage);
  }
  return null;
}

function setStudioLogoScale(slotKey, rawVal) {
  const val = Math.max(40, Math.min(200, parseInt(rawVal, 10) || 100));
  studioLogoScales[slotKey] = val;
  document.querySelectorAll(`.ps-logo-size-slider[data-slot="${slotKey}"]`).forEach(el => {
    if (String(el.value) !== String(val)) el.value = val;
  });
  document.querySelectorAll(`.ps-logo-size-val[data-slot="${slotKey}"]`).forEach(el => {
    el.textContent = `${val}%`;
  });
  document.querySelectorAll(`.ps-logo-size-reset[data-slot="${slotKey}"]`).forEach(el => {
    el.style.visibility = val === 100 ? 'hidden' : 'visible';
  });
}

function resetStudioLogoScale(slotKey) {
  setStudioLogoScale(slotKey, 100);
}

function renderStudioLogoSlot({ previewId, removeBtnId, cardId, inputId, dropzoneId, slotKey, stateValue, logoCfg, altText, emptyText, emptyHint, isProminent, iconSvg }) {
  const previewEl = document.getElementById(previewId);
  const btnRemove = document.getElementById(removeBtnId);
  const cardEl = document.getElementById(cardId);
  const inputEl = inputId ? document.getElementById(inputId) : null;
  const dropzoneEl = dropzoneId ? document.getElementById(dropzoneId) : null;
  if (!previewEl) return;

  const isEnabled = Boolean(logoCfg && logoCfg.enabled !== false);
  let sizeWrap = cardEl ? cardEl.querySelector('.ps-logo-size-wrap') : null;
  if (cardEl && !sizeWrap) {
    sizeWrap = document.createElement('div');
    sizeWrap.className = 'ps-logo-size-wrap';
    const actionsEl = cardEl.querySelector('.ps-logo-actions');
    if (actionsEl) cardEl.insertBefore(sizeWrap, actionsEl);
    else cardEl.appendChild(sizeWrap);
  }

  if (!isEnabled) {
    if (cardEl) {
      cardEl.classList.add('is-disabled');
      cardEl.classList.remove('has-logo');
    }
    if (inputEl) inputEl.disabled = true;
    if (dropzoneEl) dropzoneEl.style.pointerEvents = 'none';
    if (btnRemove) btnRemove.style.display = 'none';
    if (sizeWrap) {
      sizeWrap.style.display = 'none';
      sizeWrap.innerHTML = '';
    }
    previewEl.innerHTML = `
      <div class="ps-dropzone-empty">
        <div class="ps-dropzone-icon">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
            <rect x="3" y="11" width="18" height="11" rx="2" ry="2"/>
            <path d="M7 11V7a5 5 0 0 1 10 0v4"/>
          </svg>
        </div>
        <span class="ps-dropzone-text">Disabled</span>
        <span class="ps-dropzone-hint">Not enabled for this design</span>
      </div>
    `;
    return;
  }

  if (cardEl) cardEl.classList.remove('is-disabled');
  if (inputEl) inputEl.disabled = false;
  if (dropzoneEl) dropzoneEl.style.pointerEvents = '';

  const displaySrc = resolveStudioLogoSrc(stateValue, logoCfg);
  const isDefault = Boolean(stateValue === null && logoCfg && logoCfg.defaultImage);
  const scaleVal = studioLogoScales[slotKey] || 100;

  if (displaySrc) {
    previewEl.innerHTML = `
      <div class="ps-preview-img-box${isProminent ? ' prominent' : ''}">
        <img src="${displaySrc}" alt="${altText}">
        <span class="ps-preview-active-pill">${isDefault ? 'Template Default' : '✓ Ready'}</span>
      </div>
    `;
    if (btnRemove) btnRemove.style.display = 'inline-flex';
    if (cardEl) cardEl.classList.add('has-logo');
    if (sizeWrap) {
      sizeWrap.style.display = 'block';
      sizeWrap.innerHTML = `
        <div class="ps-logo-size-head">
          <span>Logo Size</span>
          <span class="ps-logo-size-right">
            <button type="button" class="ps-logo-size-reset" data-slot="${slotKey}"
              style="visibility:${scaleVal === 100 ? 'hidden' : 'visible'};"
              onclick="event.stopPropagation(); resetStudioLogoScale('${slotKey}')">Reset</button>
            <span class="ps-logo-size-val" data-slot="${slotKey}">${scaleVal}%</span>
          </span>
        </div>
        <input type="range" class="ps-logo-size-slider" data-slot="${slotKey}"
          min="40" max="200" step="5" value="${scaleVal}"
          onclick="event.stopPropagation();"
          oninput="event.stopPropagation(); setStudioLogoScale('${slotKey}', this.value)">
      `;
    }
  } else {
    previewEl.innerHTML = `
      <div class="ps-dropzone-empty">
        <div class="ps-dropzone-icon">${iconSvg}</div>
        <span class="ps-dropzone-text">${emptyText}</span>
        <span class="ps-dropzone-hint">${emptyHint}</span>
      </div>
    `;
    if (btnRemove) btnRemove.style.display = 'none';
    if (cardEl) cardEl.classList.remove('has-logo');
    if (sizeWrap) {
      sizeWrap.style.display = 'none';
      sizeWrap.innerHTML = '';
    }
  }
}

function renderLogoPreviewsForPrefix(prefix, design) {
  setupStudioDragAndDrop();
  const logosCfg = (design && design.logos) || {};

  const squareIcon = `
    <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
      <rect x="3" y="3" width="18" height="18" rx="2" ry="2"/>
      <circle cx="8.5" cy="8.5" r="1.5"/>
      <polyline points="21 15 16 10 5 21"/>
    </svg>`;
  const starIcon = `
    <svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
      <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>
    </svg>`;

  renderStudioLogoSlot({
    previewId: `${prefix}LeftLogoPreview`,
    removeBtnId: `${prefix}BtnRemoveLeftLogo`,
    cardId: `${prefix}LeftLogoCard`,
    inputId: `${prefix}LeftLogoInput`,
    dropzoneId: `${prefix}LeftLogoDropzone`,
    slotKey: 'left',
    stateValue: studioLeftLogo,
    logoCfg: logosCfg.left,
    altText: 'Left Logo',
    emptyText: 'Upload Left Logo',
    emptyHint: 'PNG / JPG (Square)',
    isProminent: false,
    iconSvg: squareIcon
  });

  renderStudioLogoSlot({
    previewId: `${prefix}RightLogoPreview`,
    removeBtnId: `${prefix}BtnRemoveRightLogo`,
    cardId: `${prefix}RightLogoCard`,
    inputId: `${prefix}RightLogoInput`,
    dropzoneId: `${prefix}RightLogoDropzone`,
    slotKey: 'right',
    stateValue: studioRightLogo,
    logoCfg: logosCfg.right,
    altText: 'Right Logo',
    emptyText: 'Upload Right Logo',
    emptyHint: 'PNG / JPG (Square)',
    isProminent: false,
    iconSvg: squareIcon
  });

  renderStudioLogoSlot({
    previewId: `${prefix}TournLogoPreview`,
    removeBtnId: `${prefix}BtnRemoveTournLogo`,
    cardId: `${prefix}TournLogoCard`,
    inputId: `${prefix}TournLogoInput`,
    dropzoneId: `${prefix}TournLogoDropzone`,
    slotKey: 'crest',
    stateValue: studioTournLogo,
    logoCfg: logosCfg.crest,
    altText: 'Tournament Crest',
    emptyText: 'Upload Tournament Crest',
    emptyHint: 'Centerpiece (Transparent PNG recommended)',
    isProminent: true,
    iconSvg: starIcon
  });
}

function renderStudioHeadingState(design) {
  const headingsCfg = (design && design.headings) || {};
  const subEnabled = !headingsCfg.subHeading || headingsCfg.subHeading.enabled !== false;
  const mainEnabled = !headingsCfg.mainHeading || headingsCfg.mainHeading.enabled !== false;

  const subField = document.getElementById('psSubHeadingField');
  const mainField = document.getElementById('psMainHeadingField');
  const subInput = document.getElementById('psSubHeadingInput');
  const mainInput = document.getElementById('psMainHeadingInput');

  if (subField) subField.style.display = subEnabled ? '' : 'none';
  if (mainField) mainField.style.display = mainEnabled ? '' : 'none';
  if (subInput) subInput.disabled = !subEnabled;
  if (mainInput) mainInput.disabled = !mainEnabled;
}

function renderStudioSocialState(prefix, design) {
  const isEnabled = !design || !design.socials || design.socials.enabled !== false;
  const gridEl = document.getElementById(`${prefix}SocialsGrid`);
  const noticeEl = document.getElementById(`${prefix}SocialsDisabledNotice`);
  const inputIds = [`${prefix}SocialInstagram`, `${prefix}SocialYoutube`, `${prefix}SocialDiscord`];

  if (gridEl) gridEl.style.display = isEnabled ? 'grid' : 'none';
  if (noticeEl) noticeEl.style.display = isEnabled ? 'none' : 'block';
  inputIds.forEach(id => {
    const el = document.getElementById(id);
    if (el) el.disabled = !isEnabled;
  });
}

function renderStudioLogoPreviews() {
  renderLogoPreviewsForPrefix('ps', getSelectedPointsDesign());
}

function renderSlotLogoPreviews() {
  renderLogoPreviewsForPrefix('slot', getSelectedSlotDesign());
}

function renderCertLogoPreviews() {
  const design = getSelectedCertDesign();
  renderLogoPreviewsForPrefix('cert', design);
  const hasCrest = Boolean(design && design.logos && design.logos.crest && design.logos.crest.enabled !== false);
  const crestCard = document.getElementById('certTournLogoCard');
  const logosGrid = document.getElementById('certLogosGrid');
  if (crestCard) crestCard.style.display = hasCrest ? '' : 'none';
  if (logosGrid) logosGrid.classList.toggle('two-col', !hasCrest);
}

function renderAllStudioLogoPreviews() {
  renderStudioLogoPreviews();
  renderSlotLogoPreviews();
  renderCertLogoPreviews();
}

// Aspect ratio fit helper for canvas drawing
function drawAspectFitImage(ctx, img, cx, cy, maxW, maxH) {
  if (!img || !img.width || !img.height) return;
  const scale = Math.min(maxW / img.width, maxH / img.height);
  const w = img.width * scale;
  const h = img.height * scale;
  const x = cx - w / 2;
  const y = cy - h / 2;
  ctx.drawImage(img, x, y, w, h);
}

// Crisp Vector Social Media Icon Renderers (Supports any color)
function drawInstagramIcon(ctx, x, y, size, color = '#ffffff') {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = size * 0.09;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  const r = size * 0.28;
  ctx.beginPath();
  if (ctx.roundRect) {
    ctx.roundRect(x, y, size, size, r);
  } else {
    ctx.strokeRect(x, y, size, size);
  }
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(x + size / 2, y + size / 2, size * 0.23, 0, Math.PI * 2);
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(x + size * 0.74, y + size * 0.26, size * 0.05, 0, Math.PI * 2);
  ctx.fillStyle = color;
  ctx.fill();
  ctx.restore();
}

function drawYouTubeIcon(ctx, x, y, width, height, color = '#ffffff') {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = height * 0.1;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  const r = height * 0.32;
  ctx.beginPath();
  if (ctx.roundRect) {
    ctx.roundRect(x, y, width, height, r);
  } else {
    ctx.strokeRect(x, y, width, height);
  }
  ctx.stroke();

  const tw = width * 0.24;
  const th = height * 0.36;
  const tx = x + (width - tw) / 2 + 1;
  const ty = y + (height - th) / 2;
  ctx.beginPath();
  ctx.moveTo(tx, ty);
  ctx.lineTo(tx + tw, ty + th / 2);
  ctx.lineTo(tx, ty + th);
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();
  ctx.restore();
}

function drawDiscordIcon(ctx, x, y, size, color = '#ffffff') {
  ctx.save();
  ctx.fillStyle = color;
  ctx.translate(x, y);
  const s = size / 24;
  ctx.scale(s, s);
  try {
    const p = new Path2D("M18.9 4.8C17.5 4.1 16 3.6 14.5 3.3c-.2.4-.4.8-.6 1.3-1.6-.2-3.2-.2-4.8 0-.2-.5-.4-.9-.6-1.3-1.5.3-3 .8-4.4 1.5-2.8 4.2-3.6 8.3-3.2 12.4 1.9 1.4 3.7 2.3 5.4 2.8.4-.6.8-1.2 1.1-1.9-.6-.2-1.2-.5-1.8-.9.2-.1.3-.3.5-.4 3.5 1.6 7.3 1.6 10.8 0 .2.1.3.3.5.4-.6.4-1.2.7-1.8.9.3.7.7 1.3 1.1 1.9 1.7-.5 3.5-1.4 5.4-2.8.5-4.7-.8-8.8-3.1-12.8zM8.5 14.8c-1 0-1.8-.9-1.8-2s.8-2 1.8-2c1.1 0 1.9.9 1.8 2 0 1.1-.8 2-1.8 2zm7 0c-1 0-1.8-.9-1.8-2s.8-2 1.8-2c1.1 0 1.9.9 1.8 2 0 1.1-.8 2-1.8 2z");
    ctx.fill(p);
  } catch (err) {
    ctx.fillRect(0, 0, 24, 24);
  }
  ctx.restore();
}

async function drawStudioLogos(ctx, logosCfg) {
  if (!logosCfg) return;
  const logoSlots = [
    { key: 'left', stateValue: studioLeftLogo, cfg: logosCfg.left, label: 'left' },
    { key: 'right', stateValue: studioRightLogo, cfg: logosCfg.right, label: 'right' },
    { key: 'crest', stateValue: studioTournLogo, cfg: logosCfg.crest, label: 'tournament' }
  ];
  for (const slot of logoSlots) {
    if (!slot.cfg || slot.cfg.enabled === false) continue;
    const src = resolveStudioLogoSrc(slot.stateValue, slot.cfg);
    if (!src) continue;
    const scaleFactor = (studioLogoScales[slot.key] || 100) / 100;
    try {
      const logoImg = await loadImg(src);
      drawAspectFitImage(
        ctx,
        logoImg,
        slot.cfg.cx,
        slot.cfg.cy,
        slot.cfg.maxW * scaleFactor,
        slot.cfg.maxH * scaleFactor
      );
    } catch (e) {
      console.warn(`Could not load ${slot.label} logo`, e);
    }
  }
}

function drawConfiguredText(ctx, cfg, rawText) {
  if (!cfg || cfg.enabled === false) return;
  const value = rawText == null ? '' : String(rawText);
  if (cfg.skipIfEmpty && value.trim() === '') return;
  ctx.fillStyle = cfg.color || '#ffffff';
  ctx.textAlign = cfg.align || 'center';
  ctx.textBaseline = 'middle';
  const txt = cfg.uppercase === false ? value : value.toUpperCase();
  fitText(
    ctx,
    txt,
    cfg.x,
    cfg.y,
    cfg.maxWidth || 600,
    cfg.fontSize || 24,
    cfg.weight || 700,
    cfg.font || 'Oswald',
    cfg.letterSpacing || 0
  );
}

function drawSocialFooter(ctx, socialCfg, canvasW, igVal, ytVal, dcVal) {
  if (!socialCfg || socialCfg.enabled === false) return;
  const patch = socialCfg.patchOverDefault;
  if (patch) {
    const defIg = (patch.defaultIg || '').toLowerCase();
    const defYt = (patch.defaultYt || '').toLowerCase();
    const isCustomSocial =
      (igVal && igVal.toLowerCase() !== defIg) ||
      (ytVal && ytVal.toLowerCase() !== defYt) ||
      Boolean(dcVal);
    if (!isCustomSocial) return;
    ctx.fillStyle = patch.color || '#ecdbcb';
    ctx.fillRect(patch.x, patch.y, patch.width, patch.height);
  }

  const activeSocials = [];
  if (igVal) activeSocials.push({ type: 'instagram', handle: igVal });
  if (ytVal) activeSocials.push({ type: 'youtube', handle: ytVal });
  if (dcVal) activeSocials.push({ type: 'discord', handle: dcVal });
  if (activeSocials.length === 0) return;

  const socialCy = socialCfg.y || 964;
  const color = socialCfg.color || '#ffffff';
  const fontStr = `${socialCfg.weight || 600} ${socialCfg.fontSize || 16}px '${socialCfg.font || 'Poppins'}', sans-serif`;
  ctx.font = fontStr;

  const items = activeSocials.map(s => {
    const iconW = s.type === 'youtube' ? (socialCfg.ytW || 24) : (socialCfg.iconW || 20);
    const iconH = s.type === 'youtube' ? (socialCfg.ytH || 17) : (socialCfg.iconH || 20);
    const tw = ctx.measureText(s.handle).width;
    return { ...s, iconW, iconH, tw, totalW: iconW + 8 + tw };
  });

  const gap = socialCfg.gap ?? 36;
  const allWidth = items.reduce((sum, item) => sum + item.totalW, 0) + (items.length - 1) * gap;
  let currX = (socialCfg.centerX ?? (canvasW / 2)) - (allWidth / 2);

  items.forEach(item => {
    const iconY = socialCy - item.iconH / 2;
    if (item.type === 'instagram') drawInstagramIcon(ctx, currX, iconY, item.iconW, color);
    else if (item.type === 'youtube') drawYouTubeIcon(ctx, currX, iconY, item.iconW, item.iconH, color);
    else if (item.type === 'discord') drawDiscordIcon(ctx, currX, iconY, item.iconW, color);

    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = color;
    ctx.font = fontStr;
    ctx.fillText(item.handle, currX + item.iconW + 8, socialCy);
    currX += item.totalW + gap;
  });
}

function exportCanvasToResultModal(canvas, filename, titleText, generatedFrom) {
  let dataUrl;
  try {
    dataUrl = canvas.toDataURL('image/png');
  } catch (err) {
    console.error('Canvas export failed:', err);
    alert('Cannot export PNG directly from local image files (file://). Please double-click sync-designs.bat once to pack your new images, or open the site through a web server / Live Server.');
    return null;
  }

  lastPngDataUrl = dataUrl;
  lastFilename = filename;
  lastGeneratedFrom = generatedFrom;

  const resTitle = document.getElementById('resultTitle');
  if (resTitle) resTitle.textContent = titleText;
  const resImg = document.getElementById('resultImg');
  if (resImg) resImg.src = dataUrl;

  canvas.toBlob((blob) => { lastPngBlob = blob; }, 'image/png');
  closeAllModals();
  const resOverlay = document.getElementById('overlayResult');
  if (resOverlay) resOverlay.classList.add('show');
  return dataUrl;
}

async function renderStudioPointsTableGraphic() {
  const t = allTournaments.find(item => item.id === activeTournamentId);
  if (!t) return;

  const design = getSelectedPointsDesign();
  if (!design) {
    alert('No design configuration found in designs.js.');
    return;
  }

  await ensureFonts();

  const { igVal, ytVal, dcVal } = readAndSaveSocialInputs('psSocialInstagram', 'psSocialYoutube', 'psSocialDiscord');

  // Sub & Main Headings
  const subEl = document.getElementById('psSubHeadingInput');
  const mainEl = document.getElementById('psMainHeadingInput');
  const subHeading = (subEl && subEl.value.trim()) ? subEl.value.trim() : 'DAY 1';
  const mainHeading = (mainEl && mainEl.value.trim()) ? mainEl.value.trim() : 'OVERALL STANDINGS';

  // Determine Scope & Extract Team Data
  const scopeSelect = document.getElementById('psMatchScopeSelect');
  const scopeVal = scopeSelect ? scopeSelect.value : 'overall';

  let scoredTeams = [];
  if (scopeVal === 'overall') {
    scoredTeams = getOverallAggregatedTeams(t);
  } else {
    const matchIdx = parseInt(scopeVal, 10);
    const m = (t.matches && t.matches[matchIdx]) ? t.matches[matchIdx] : null;
    if (m && m.scores) {
      scoredTeams = [...m.scores].sort((a, b) => {
        if ((b.total || 0) !== (a.total || 0)) return (b.total || 0) - (a.total || 0);
        if ((b.kills || 0) !== (a.kills || 0)) return (b.kills || 0) - (a.kills || 0);
        return (b.booyah || 0) - (a.booyah || 0);
      });
    }
  }

  let teamsToRender = scoredTeams.filter(team => team && team.name && team.name.trim() !== '');
  if (teamsToRender.length === 0 && t.teams && t.teams.length > 0) {
    teamsToRender = t.teams
      .filter(team => team && team.name && team.name.trim() !== '')
      .map(team => ({ name: team.name, booyah: 0, pp: 0, kills: 0, total: 0 }));
  }

  const canvasW = design.width || 819;
  const canvasH = design.height || 1024;
  const canvas = document.getElementById('workCanvas');
  canvas.width = canvasW;
  canvas.height = canvasH;
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, canvasW, canvasH);

  // 1. Draw Editable Blank Background
  let bgImg;
  try {
    bgImg = await loadImg(resolveAssetUrl(design.blankImage));
  } catch (err) {
    console.error('Failed to load blankImage:', design.blankImage, err);
    alert(`Could not load blank image "${design.blankImage}". Check the file path/extension in designs.js and run sync-designs.bat if using file://.`);
    return;
  }
  ctx.drawImage(bgImg, 0, 0, canvasW, canvasH);

  // 2. Draw Logos & Headings
  await drawStudioLogos(ctx, design.logos);
  const headingsCfg = design.headings || {};
  drawConfiguredText(ctx, headingsCfg.subHeading, subHeading);
  drawConfiguredText(ctx, headingsCfg.mainHeading, mainHeading);

  // 3. Draw Team Rows
  const pad2 = (n) => String(n !== undefined && n !== null && n !== '' ? n : '0').padStart(2, '0');
  const tableCfg = design.table || {};
  const rowCenters = tableCfg.rowCenters || [];
  const rowOverrides = tableCfg.rowOverrides || {};
  const maxTeams = tableCfg.maxTeams || rowCenters.length || 12;
  const cols = tableCfg.columns || {};
  const defaultColor = tableCfg.color || '#ffffff';
  const defaultFont = tableCfg.font || 'Poppins';

  const drawCell = (colCfg, text, defaultCy) => {
    if (!colCfg || colCfg.enabled === false) return;
    const cy = colCfg.y !== undefined ? colCfg.y : defaultCy;
    if (cy === undefined) return;
    ctx.fillStyle = colCfg.color || defaultColor;
    ctx.textAlign = colCfg.align || 'center';
    ctx.textBaseline = 'middle';
    fitText(
      ctx,
      text,
      colCfg.x,
      cy,
      colCfg.maxWidth || 50,
      colCfg.fontSize || 18,
      colCfg.weight || 700,
      colCfg.font || defaultFont,
      colCfg.letterSpacing || 0
    );
  };

  teamsToRender.slice(0, maxTeams).forEach((team, idx) => {
    const rowOverride = rowOverrides[idx] || null;
    const cy = (rowOverride && rowOverride.cy !== undefined) ? rowOverride.cy : rowCenters[idx];
    if (cy === undefined && !rowOverride) return;

    const getCol = (key) => {
      const base = cols[key];
      const ov = rowOverride && rowOverride.columns && rowOverride.columns[key];
      if (!base && !ov) return null;
      return ov ? { ...(base || {}), ...ov } : base;
    };

    const rankCol = getCol('rank');
    if (rankCol && rankCol.enabled) drawCell(rankCol, pad2(idx + 1), cy);

    const nameCol = getCol('name');
    if (nameCol) {
      const rawName = team.name || '';
      drawCell(nameCol, nameCol.uppercase === false ? rawName : rawName.toUpperCase(), cy);
    }

    const booyahCol = getCol('booyah');
    if (booyahCol) {
      const booyahNum = Number(team.booyah) || 0;
      if (!booyahCol.hideZero || booyahNum > 0) drawCell(booyahCol, pad2(team.booyah), cy);
    }

    drawCell(getCol('pp'), pad2(team.pp), cy);
    drawCell(getCol('kills'), pad2(team.kills), cy);
    drawCell(getCol('total'), pad2(team.total), cy);
  });

  // 4. Socials & Export
  drawSocialFooter(ctx, design.socials, canvasW, igVal, ytVal, dcVal);
  const filename = `${(mainHeading || 'standings').toLowerCase().replace(/\s+/g, '-')}.png`;
  exportCanvasToResultModal(canvas, filename, `${mainHeading} — Points Table`, 'tables');
}

// Backward compatibility wrappers for any legacy calls
async function renderPointsDataUrl(heading, day, teams, srcOverride) {
  return renderStudioPointsTableGraphic();
}

async function generatePointsImage(heading, day, teams) {
  return renderStudioPointsTableGraphic();
}

async function renderSlotStudioGraphic(stage, day, teams) {
  const design = getSelectedSlotDesign();
  if (!design) {
    alert('No slot list design configuration found in slot-designs.js.');
    return;
  }

  const { igVal, ytVal, dcVal } = readAndSaveSocialInputs('slotSocialInstagram', 'slotSocialYoutube', 'slotSocialDiscord');

  const canvasW = design.width || 819;
  const canvasH = design.height || 1024;
  const canvas = document.getElementById('workCanvas');
  canvas.width = canvasW;
  canvas.height = canvasH;
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, canvasW, canvasH);

  // 1. Editable Blank Background
  let bgImg;
  try {
    bgImg = await loadImg(resolveAssetUrl(design.blankImage));
  } catch (err) {
    console.error('Failed to load slot blankImage:', design.blankImage, err);
    alert(`Could not load blank image "${design.blankImage}". Check the file path/extension in slot-designs.js and run sync-designs.bat if using file://.`);
    return;
  }
  ctx.drawImage(bgImg, 0, 0, canvasW, canvasH);

  // 2. Logos & Headings
  await drawStudioLogos(ctx, design.logos);
  const headingsCfg = design.headings || {};
  drawConfiguredText(ctx, headingsCfg.day, day);
  drawConfiguredText(ctx, headingsCfg.stage, stage);

  // 3. Slot Team Names
  const slotsCfg = design.slots || {};
  const rowCenters = slotsCfg.rowCenters || [];
  const maxSlots = slotsCfg.maxSlots || 12;
  const isSingleCol = slotsCfg.layout === 'single-column';
  const defaultColor = slotsCfg.color || '#ffffff';
  const defaultFont = slotsCfg.font || 'Poppins';
  const defaultSize = slotsCfg.fontSize || 17;
  const defaultWeight = slotsCfg.weight || 600;
  const pad2 = (n) => String(n).padStart(2, '0');

  for (let slot = 1; slot <= maxSlots; slot++) {
    const rawName = teams[slot];
    if (!rawName) continue;
    const text = slotsCfg.uppercase === false ? rawName : rawName.toUpperCase();

    if (isSingleCol) {
      const cy = rowCenters[slot - 1];
      if (cy === undefined) continue;
      const singleCfg = slotsCfg.single || {};
      ctx.fillStyle = singleCfg.color || defaultColor;
      ctx.textAlign = singleCfg.align || 'left';
      ctx.textBaseline = 'middle';
      fitText(ctx, text, singleCfg.x || 180, cy, singleCfg.maxWidth || 340, singleCfg.fontSize || defaultSize, singleCfg.weight || defaultWeight, singleCfg.font || defaultFont, singleCfg.letterSpacing || 0);
      if (slotsCfg.slotNum && slotsCfg.slotNum.enabled) {
        const sn = slotsCfg.slotNum;
        ctx.fillStyle = sn.color || defaultColor;
        ctx.textAlign = sn.align || 'center';
        fitText(ctx, pad2(slot), sn.x, cy, sn.maxWidth || 50, sn.fontSize || defaultSize, sn.weight || defaultWeight, sn.font || defaultFont);
      }
    } else {
      const half = Math.ceil(maxSlots / 2);
      const isLeft = slot <= half;
      const cy = rowCenters[isLeft ? slot - 1 : slot - half - 1];
      if (cy === undefined) continue;
      const colCfg = isLeft ? (slotsCfg.left || {}) : (slotsCfg.right || {});
      ctx.fillStyle = colCfg.color || defaultColor;
      ctx.textAlign = colCfg.align || (isLeft ? 'left' : 'right');
      ctx.textBaseline = 'middle';
      fitText(
        ctx,
        text,
        colCfg.x ?? (isLeft ? 151 : 668),
        cy,
        colCfg.maxWidth || 245,
        colCfg.fontSize || defaultSize,
        colCfg.weight || defaultWeight,
        colCfg.font || defaultFont,
        colCfg.letterSpacing || 0
      );
    }
  }

  // 4. Socials & Export
  drawSocialFooter(ctx, design.socials, canvasW, igVal, ytVal, dcVal);
  const filename = `${(stage || 'slot-list').toLowerCase().replace(/\s+/g, '-')}-slot-list.png`;
  exportCanvasToResultModal(canvas, filename, `${stage} — Slot List`, 'slot');
}

async function renderSlotDataUrl(stage, day, teams) {
  await renderSlotStudioGraphic(stage, day, teams);
  const canvas = document.getElementById('workCanvas');
  return { dataUrl: lastPngDataUrl, canvas };
}

async function generateSlotImage(stage, day, teams) {
  return renderSlotStudioGraphic(stage, day, teams);
}

async function triggerDownload() {
  const btn = document.getElementById('downloadBtn');
  const original = btn ? btn.textContent : 'Download PNG';

  if (downloadsCap && lastPngBlob) {
    if (btn) { btn.textContent = 'Saving…'; btn.disabled = true; }
    try {
      await downloadsCap.save({ filename: lastFilename, data: lastPngBlob });
      if (btn) btn.textContent = 'Saved!';
    } catch (err) {
      if (btn) btn.textContent = (err && err.code === 'declined') ? 'Download PNG' : 'Try again';
    }
    setTimeout(() => { if (btn) { btn.textContent = original; btn.disabled = false; } }, 1600);
    return;
  }

  if (lastPngDataUrl) {
    const a = document.createElement('a');
    a.href = lastPngDataUrl;
    a.download = lastFilename;
    document.body.appendChild(a);
    a.click();
    a.remove();
  }
}

function openEditCurrent() {
  closeAllModals();
  if (!activeTournamentId) return;
  if (lastGeneratedFrom === 'slot') {
    const overlay = document.getElementById('overlaySlotList');
    if (overlay && document.getElementById('slotStage2')) {
      renderSlotTemplateCards();
      syncSelectedCardsInGrid('slotTemplatesGrid', slotSelectedTemplate);
      renderSlotLogoPreviews();
      renderStudioSocialState('slot', getSelectedSlotDesign());
      goToSlotStudioStage(2);
      overlay.classList.add('show');
    } else {
      openSlotListModal(activeTournamentId);
      goToSlotStudioStage(2);
    }
  } else if (lastGeneratedFrom === 'tables') {
    const overlay = document.getElementById('overlayPointsStudio');
    if (overlay && document.getElementById('psStage2')) {
      renderStudioTemplateCards();
      syncSelectedTemplateCards();
      renderStudioLogoPreviews();
      const currentDesign = getSelectedPointsDesign();
      renderStudioHeadingState(currentDesign);
      renderStudioSocialState('ps', currentDesign);
      goToStudioStage(2);
      overlay.classList.add('show');
    } else {
      openPointsStudioModal(activeTournamentId);
      goToStudioStage(2);
    }
  } else if (lastGeneratedFrom === 'certificates') {
    const overlay = document.getElementById('overlayCertificates');
    if (overlay && document.getElementById('certStage2')) {
      renderCertTemplateCards();
      syncSelectedCardsInGrid('certTemplatesGrid', certSelectedTemplate);
      renderCertLogoPreviews();
      renderCertTop3Preview();
      renderStudioSocialState('cert', getSelectedCertDesign());
      goToCertStudioStage(2);
      overlay.classList.add('show');
    } else {
      openCertificatesModal(activeTournamentId);
      goToCertStudioStage(2);
    }
  } else {
    openCalculateModal(activeTournamentId);
  }
}

// ==========================================================================
// 14. Certificates Studio (Top 3: Champions, Runner Up, Second Runner Up)
// ==========================================================================
let certSelectedTemplate = 'vanguard-green';
let generatedCertItems = [];

function getCertDesigns() {
  return Array.isArray(window.CERTIFICATE_DESIGNS) ? window.CERTIFICATE_DESIGNS : [];
}

function getSelectedCertDesign() {
  const designs = getCertDesigns();
  return designs.find(d => d.id === certSelectedTemplate) || designs[0] || null;
}

function renderCertTemplateCards() {
  const designs = getCertDesigns();
  if (designs.length > 0 && !designs.some(d => d.id === certSelectedTemplate)) {
    certSelectedTemplate = designs[0].id;
  }
  renderDesignCardsGrid({
    gridId: 'certTemplatesGrid',
    designs,
    selectedId: certSelectedTemplate,
    selectFnName: 'selectCertTemplate',
    defaultBadge: 'Top 3 Certificates'
  });
}

function goToCertStudioStage(stageNum) {
  const stage1 = document.getElementById('certStage1');
  const stage2 = document.getElementById('certStage2');
  if (stage1) stage1.style.display = stageNum === 1 ? 'block' : 'none';
  if (stage2) stage2.style.display = stageNum === 1 ? 'none' : 'block';
  const modalBody = document.querySelector('#overlayCertificates .win-body');
  if (modalBody) modalBody.scrollTop = 0;
}

function selectCertTemplate(templateId) {
  certSelectedTemplate = templateId;
  syncSelectedCardsInGrid('certTemplatesGrid', certSelectedTemplate);
  renderCertLogoPreviews();
  renderCertTop3Preview();
  renderStudioSocialState('cert', getSelectedCertDesign());
  goToCertStudioStage(2);
}

function getCertTop3Teams(t, scopeVal) {
  if (!t) return [];
  let scoredTeams = [];
  if (!scopeVal || scopeVal === 'overall') {
    scoredTeams = getOverallAggregatedTeams(t);
  } else {
    const matchIdx = parseInt(scopeVal, 10);
    const m = (t.matches && t.matches[matchIdx]) ? t.matches[matchIdx] : null;
    if (m && m.scores) {
      scoredTeams = [...m.scores].sort((a, b) => {
        if ((b.total || 0) !== (a.total || 0)) return (b.total || 0) - (a.total || 0);
        if ((b.kills || 0) !== (a.kills || 0)) return (b.kills || 0) - (a.kills || 0);
        return (b.booyah || 0) - (a.booyah || 0);
      });
    }
  }

  let list = scoredTeams.filter(team => team && team.name && team.name.trim() !== '');
  if (list.length === 0 && t.teams && t.teams.length > 0) {
    list = t.teams
      .filter(team => team && team.name && team.name.trim() !== '')
      .map(team => ({ name: team.name, booyah: 0, pp: 0, kills: 0, total: 0 }));
  }
  return list.slice(0, 3);
}

function renderCertTop3Preview() {
  const container = document.getElementById('certTop3Preview');
  if (!container) return;
  const t = allTournaments.find(item => item.id === activeTournamentId);
  const scopeSelect = document.getElementById('certMatchScopeSelect');
  const scopeVal = scopeSelect ? scopeSelect.value : 'overall';
  const top3 = getCertTop3Teams(t, scopeVal);
  const rankLabels = ['1st • Champions', '2nd • Runner Up', '3rd • Second Runner Up'];

  if (top3.length === 0) {
    container.innerHTML = '<p style="text-align:center;padding:16px;color:var(--gray);grid-column:1 / -1;">No teams found. Add teams and calculate points first.</p>';
    return;
  }

  container.innerHTML = top3.map((team, i) => `
    <div class="cert-top3-row">
      <span class="cert-rank-badge rank-${i + 1}">${rankLabels[i] || `#${i + 1}`}</span>
      <div class="cert-top3-team">${escapeHtml(team.name)}</div>
      <div class="cert-top3-stats">
        <div class="cert-top3-stat"><span>Kills</span><strong>${Math.round(Number(team.kills) || 0)}</strong></div>
        <div class="cert-top3-stat"><span>PP</span><strong>${Math.round(Number(team.pp) || 0)}</strong></div>
        <div class="cert-top3-stat"><span>Total</span><strong>${Math.round(Number(team.total) || 0)}</strong></div>
        <div class="cert-top3-stat"><span>Wins</span><strong>${Math.round(Number(team.booyah) || 0)}</strong></div>
      </div>
    </div>
  `).join('');
}

function openCertificatesModal(tournamentId) {
  closeAllModals();
  const targetId = tournamentId || activeTournamentId || (allTournaments && allTournaments.length > 0 ? allTournaments[0].id : null);
  if (!targetId) return;
  activeTournamentId = targetId;

  const t = allTournaments.find(item => item.id === targetId);
  if (!t) return;

  const titleEl = document.getElementById('certModalTitle');
  if (titleEl) titleEl.textContent = `Certificates Studio: ${t.name}`;

  renderCertTemplateCards();
  goToCertStudioStage(1);
  syncSelectedCardsInGrid('certTemplatesGrid', certSelectedTemplate);

  const scopeSelect = document.getElementById('certMatchScopeSelect');
  if (scopeSelect) {
    let opts = `<option value="overall" selected>🏆 Overall Standings (All Matches Combined)</option>`;
    if (t.matches && t.matches.length > 0) {
      t.matches.forEach((m, idx) => {
        const matchTitle = m.name || `Match ${idx + 1}`;
        opts += `<option value="${idx}">🎯 ${escapeHtml(matchTitle)}</option>`;
      });
    }
    scopeSelect.innerHTML = opts;
    scopeSelect.value = 'overall';
  }

  renderCertLogoPreviews();
  loadSavedSocialsIntoInputs('certSocialInstagram', 'certSocialYoutube', 'certSocialDiscord');
  renderStudioSocialState('cert', getSelectedCertDesign());
  renderCertTop3Preview();

  const overlay = document.getElementById('overlayCertificates');
  if (overlay) overlay.classList.add('show');
}

function drawWrappedFittedText(ctx, rawText, cfg) {
  if (!cfg || cfg.enabled === false) return;
  const text = (cfg.uppercase ? String(rawText || '').toUpperCase() : String(rawText || '')).trim();
  if (!text) return;

  const maxW = cfg.maxWidth || 300;
  const maxH = cfg.maxHeight || 200;
  const minSize = cfg.minFontSize || 20;
  const lineRatio = cfg.lineHeight || 1.15;
  const weight = cfg.weight || 800;
  const family = cfg.font || 'Oswald';
  const stylePrefix = cfg.italic ? 'italic ' : '';

  let size = cfg.fontSize || 52;
  let lines = [text];

  while (size >= minSize) {
    ctx.font = `${stylePrefix}${weight} ${size}px '${family}', sans-serif`;
    const words = text.split(/\s+/).filter(Boolean);
    const wrapped = [];
    let current = '';

    for (const w of words) {
      const candidate = current ? `${current} ${w}` : w;
      if (ctx.measureText(candidate).width <= maxW) {
        current = candidate;
      } else {
        if (current) wrapped.push(current);
        current = w;
      }
    }
    if (current) wrapped.push(current);

    const widest = wrapped.reduce((m, line) => Math.max(m, ctx.measureText(line).width), 0);
    const totalH = wrapped.length * (size * lineRatio);

    if ((widest <= maxW && totalH <= maxH) || size === minSize) {
      lines = wrapped;
      break;
    }
    size -= 2;
  }

  ctx.save();
  ctx.fillStyle = cfg.color || '#0b0b0b';
  ctx.textAlign = cfg.align || 'center';
  ctx.textBaseline = 'middle';
  ctx.font = `${stylePrefix}${weight} ${size}px '${family}', sans-serif`;

  const stepY = size * lineRatio;
  const startY = cfg.y - ((lines.length - 1) * stepY) / 2;
  lines.forEach((line, idx) => {
    ctx.fillText(line, cfg.x, startY + idx * stepY, maxW);
  });
  ctx.restore();
}

function drawCertificateStatField(ctx, cfg, val) {
  if (!cfg || cfg.enabled === false) return;
  const text = String(Math.round(Number(val) || 0));
  const weight = cfg.weight || 800;
  const family = cfg.font || 'Oswald';
  const stylePrefix = cfg.italic ? 'italic ' : '';
  let size = cfg.fontSize || 44;

  ctx.save();
  ctx.fillStyle = cfg.color || '#0b0b0b';
  ctx.textAlign = cfg.align || 'center';
  ctx.textBaseline = 'middle';
  ctx.font = `${stylePrefix}${weight} ${size}px '${family}', sans-serif`;
  while (ctx.measureText(text).width > (cfg.maxWidth || 90) && size > 14) {
    size -= 2;
    ctx.font = `${stylePrefix}${weight} ${size}px '${family}', sans-serif`;
  }
  ctx.fillText(text, cfg.x, cfg.y);
  ctx.restore();
}

async function renderSingleCertificateCanvas(design, rankNum, team, igVal, ytVal, dcVal) {
  const rankImgPath = (design.rankImages && design.rankImages[rankNum]) || design.previewImage;
  const canvasW = design.width || 819;
  const canvasH = design.height || 1024;
  const canvas = document.getElementById('workCanvas');
  canvas.width = canvasW;
  canvas.height = canvasH;
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, canvasW, canvasH);

  const bgImg = await loadImg(resolveAssetUrl(rankImgPath));
  ctx.drawImage(bgImg, 0, 0, canvasW, canvasH);

  await drawStudioLogos(ctx, design.logos);

  const fields = design.fields || {};
  drawWrappedFittedText(ctx, team.name || '', fields.teamName);
  drawCertificateStatField(ctx, fields.kills, team.kills);
  drawCertificateStatField(ctx, fields.pp, team.pp);
  drawCertificateStatField(ctx, fields.total, team.total);
  drawCertificateStatField(ctx, fields.wins, team.booyah);

  drawSocialFooter(ctx, design.socials, canvasW, igVal, ytVal, dcVal);

  const rankSlugMap = { 1: 'champions', 2: 'runner-up', 3: 'second-runner-up' };
  const rankLabelMap = { 1: '1st • Champions', 2: '2nd • Runner Up', 3: '3rd • Second Runner Up' };
  const safeTeamSlug = (team.name || `rank-${rankNum}`).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  const filename = `certificate-${rankNum}-${rankSlugMap[rankNum] || 'winner'}-${safeTeamSlug}.png`;
  const dataUrl = canvas.toDataURL('image/png');
  const blob = await new Promise(resolve => canvas.toBlob(resolve, 'image/png'));

  return {
    rank: rankNum,
    rankLabel: rankLabelMap[rankNum] || `Rank #${rankNum}`,
    teamName: team.name || '',
    filename,
    dataUrl,
    blob
  };
}

async function generateCertificatesGraphics() {
  const t = allTournaments.find(item => item.id === activeTournamentId);
  if (!t) return;

  const design = getSelectedCertDesign();
  if (!design) {
    alert('No certificate design found in certificate-designs.js.');
    return;
  }

  const scopeSelect = document.getElementById('certMatchScopeSelect');
  const scopeVal = scopeSelect ? scopeSelect.value : 'overall';
  const top3 = getCertTop3Teams(t, scopeVal);
  if (top3.length === 0) {
    alert('No teams available to generate certificates.');
    return;
  }

  await ensureFonts();
  const { igVal, ytVal, dcVal } = readAndSaveSocialInputs('certSocialInstagram', 'certSocialYoutube', 'certSocialDiscord');

  generatedCertItems = [];
  try {
    for (let i = 0; i < top3.length; i++) {
      const item = await renderSingleCertificateCanvas(design, i + 1, top3[i], igVal, ytVal, dcVal);
      generatedCertItems.push(item);
    }
  } catch (err) {
    console.error('Certificate generation failed:', err);
    alert('Could not generate certificate image. Run sync-designs.bat if opening offline via file://.');
    return;
  }

  lastGeneratedFrom = 'certificates';

  const titleEl = document.getElementById('certResultTitle');
  if (titleEl) titleEl.textContent = `${t.name} — Top ${generatedCertItems.length} Certificates`;

  const gridEl = document.getElementById('certResultsGrid');
  if (gridEl) {
    gridEl.innerHTML = generatedCertItems.map((item, idx) => `
      <div class="cert-result-card">
        <div class="cert-result-head">
          <span class="cert-rank-badge rank-${item.rank}">${escapeHtml(item.rankLabel)}</span>
          <span class="cert-result-team">${escapeHtml(item.teamName)}</span>
        </div>
        <img src="${item.dataUrl}" class="cert-result-img" alt="${escapeHtml(item.rankLabel)} - ${escapeHtml(item.teamName)}">
        <button type="button" class="btn btn-primary btn-sm" onclick="downloadCertItem(${idx}, this)">
          Download PNG
        </button>
      </div>
    `).join('');
  }

  const dlAllBtn = document.getElementById('btnDownloadAllCerts');
  if (dlAllBtn) {
    dlAllBtn.textContent = `Download All ${generatedCertItems.length} PNGs`;
    dlAllBtn.style.display = generatedCertItems.length > 1 ? '' : 'none';
  }

  closeAllModals();
  const resOverlay = document.getElementById('overlayCertResult');
  if (resOverlay) resOverlay.classList.add('show');
}

function dataUrlToBlob(dataUrl) {
  if (!dataUrl || typeof dataUrl !== 'string') return null;
  const parts = dataUrl.split(',');
  if (parts.length < 2) return null;
  const mimeMatch = parts[0].match(/:(.*?);/);
  const mime = mimeMatch ? mimeMatch[1] : 'image/png';
  const binStr = atob(parts[1]);
  const bytes = new Uint8Array(binStr.length);
  for (let i = 0; i < binStr.length; i++) {
    bytes[i] = binStr.charCodeAt(i);
  }
  return new Blob([bytes], { type: mime });
}

function triggerCertBrowserDownload(item) {
  const blob = item.blob || dataUrlToBlob(item.dataUrl);
  let href = item.dataUrl;
  let objUrl = null;
  if (blob) {
    objUrl = URL.createObjectURL(blob);
    href = objUrl;
  }

  const a = document.createElement('a');
  a.href = href;
  a.download = item.filename || 'certificate.png';
  a.style.display = 'none';
  document.body.appendChild(a);
  a.click();

  setTimeout(() => {
    a.remove();
    if (objUrl) URL.revokeObjectURL(objUrl);
  }, 2000);
}

async function downloadCertItem(idx, btnEl) {
  const item = generatedCertItems[idx];
  if (!item) return;

  const origText = btnEl ? btnEl.textContent : '';
  if (downloadsCap) {
    const blob = item.blob || dataUrlToBlob(item.dataUrl);
    if (blob) {
      if (btnEl) { btnEl.textContent = 'Saving…'; btnEl.disabled = true; }
      try {
        await downloadsCap.save({ filename: item.filename, data: blob });
        if (btnEl) btnEl.textContent = 'Saved ✓';
        setTimeout(() => { if (btnEl) { btnEl.textContent = origText; btnEl.disabled = false; } }, 1600);
        return;
      } catch (err) {
        if (err && err.code === 'declined') {
          if (btnEl) { btnEl.textContent = origText; btnEl.disabled = false; }
          return;
        }
      }
    }
  }

  triggerCertBrowserDownload(item);
  if (btnEl) {
    btnEl.textContent = 'Downloaded ✓';
    setTimeout(() => { btnEl.textContent = origText; btnEl.disabled = false; }, 1400);
  }
}

async function downloadAllCertItems() {
  if (!generatedCertItems || generatedCertItems.length === 0) return;
  const btn = document.getElementById('btnDownloadAllCerts');
  const origText = btn ? btn.textContent : '';

  if (downloadsCap) {
    if (btn) { btn.textContent = 'Saving…'; btn.disabled = true; }
    for (let i = 0; i < generatedCertItems.length; i++) {
      const item = generatedCertItems[i];
      const blob = item.blob || dataUrlToBlob(item.dataUrl);
      if (blob) {
        try {
          await downloadsCap.save({ filename: item.filename, data: blob });
        } catch (err) {
          if (err && err.code === 'declined') break;
          triggerCertBrowserDownload(item);
        }
      } else {
        triggerCertBrowserDownload(item);
      }
    }
    if (btn) {
      btn.textContent = 'Saved All ✓';
      setTimeout(() => { btn.textContent = origText; btn.disabled = false; }, 1600);
    }
    return;
  }

  // Trigger synchronously inside the user click event so browsers don't block multi-downloads
  generatedCertItems.forEach((item) => triggerCertBrowserDownload(item));
  if (btn) {
    btn.textContent = 'Downloaded All ✓';
    setTimeout(() => { btn.textContent = origText; }, 1600);
  }
}

function escapeHtml(str) {
  if (!str) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}
