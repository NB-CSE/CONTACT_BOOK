/**
 * Simple Contact Book - Creative Edition
 * Enhanced with Dark/Light Mode, Sound FX, Categories, vCard (.vcf) Export,
 * WhatsApp Connect, Grid/List view, and Live Sorting.
 */

// ==========================================================================
// Default Seed Contacts
// ==========================================================================
const DEFAULT_CONTACTS = [
  {
    id: "cnt_1",
    name: "Maya Patel",
    phone: "+91 98765 43210",
    email: "maya.patel@designhub.io",
    category: "Work",
    favorite: true,
    createdAt: Date.now() - 3600000 * 6
  },
  {
    id: "cnt_2",
    name: "Alex Johnson",
    phone: "+1 (555) 234-5678",
    email: "alex.j@techinnovators.com",
    category: "Friends",
    favorite: false,
    createdAt: Date.now() - 3600000 * 4
  },
  {
    id: "cnt_3",
    name: "Sarah Connor",
    phone: "+1 (555) 876-5432",
    email: "sarah.c@resistance.org",
    category: "VIP",
    favorite: true,
    createdAt: Date.now() - 3600000 * 2
  },
  {
    id: "cnt_4",
    name: "David Miller",
    phone: "+1 (555) 456-7890",
    email: "david.miller@familymail.com",
    category: "Family",
    favorite: false,
    createdAt: Date.now() - 3600000 * 1
  }
];

const STORAGE_KEY = "simple_contact_book_creative_v2";
const THEME_KEY = "contact_book_theme";
const ACCENT_KEY = "contact_book_accent";
const SOUND_KEY = "contact_book_sound";
const VIEW_KEY = "contact_book_view";

// ==========================================================================
// Application State
// ==========================================================================
const state = {
  contacts: [],
  searchQuery: "",
  activeCategory: "all",
  sortBy: "name-asc",
  viewMode: "grid", // "grid" | "list"
  soundEnabled: true,
  editingContactId: null,
  contactToDelete: null
};

// ==========================================================================
// DOM Elements Cache
// ==========================================================================
let elements = {};

function cacheDOMElements() {
  elements = {
    // Header controls
    themeToggleBtn: document.getElementById("themeToggleBtn"),
    themeIconSun: document.getElementById("themeIconSun"),
    themeIconMoon: document.getElementById("themeIconMoon"),
    soundToggleBtn: document.getElementById("soundToggleBtn"),
    soundIconOn: document.getElementById("soundIconOn"),
    soundIconOff: document.getElementById("soundIconOff"),
    accentDots: document.querySelectorAll(".accent-dot"),
    exportBtn: document.getElementById("exportBtn"),
    importBtn: document.getElementById("importBtn"),
    importFileInput: document.getElementById("importFileInput"),

    // Quick stats
    statTotalContacts: document.getElementById("statTotalContacts"),
    statTotalFavorites: document.getElementById("statTotalFavorites"),
    statWorkContacts: document.getElementById("statWorkContacts"),
    statPersonalContacts: document.getElementById("statPersonalContacts"),

    // Form
    form: document.getElementById("contactForm"),
    editContactId: document.getElementById("editContactId"),
    formCardTitle: document.getElementById("formCardTitle"),
    formModeHint: document.getElementById("formModeHint"),
    nameInput: document.getElementById("contactName"),
    phoneInput: document.getElementById("contactPhone"),
    emailInput: document.getElementById("contactEmail"),
    categorySelect: document.getElementById("contactCategory"),
    favoriteInput: document.getElementById("contactFavorite"),
    nameGroup: document.getElementById("nameGroup"),
    phoneGroup: document.getElementById("phoneGroup"),
    emailGroup: document.getElementById("emailGroup"),
    nameError: document.getElementById("nameError"),
    phoneError: document.getElementById("phoneError"),
    emailError: document.getElementById("emailError"),
    addContactBtn: document.getElementById("addContactBtn"),
    submitBtnText: document.getElementById("submitBtnText"),
    clearFormBtn: document.getElementById("clearFormBtn"),

    // Toolbar & Controls
    searchInput: document.getElementById("searchInput"),
    searchClearBtn: document.getElementById("searchClearBtn"),
    sortSelect: document.getElementById("sortSelect"),
    viewGridBtn: document.getElementById("viewGridBtn"),
    viewListBtn: document.getElementById("viewListBtn"),
    categoryPills: document.querySelectorAll(".cat-pill"),
    countCatAll: document.getElementById("countCatAll"),
    countCatFav: document.getElementById("countCatFav"),
    countCatWork: document.getElementById("countCatWork"),
    countCatFamily: document.getElementById("countCatFamily"),
    countCatFriends: document.getElementById("countCatFriends"),
    countCatVIP: document.getElementById("countCatVIP"),
    filteredCountText: document.getElementById("filteredCountText"),
    contactsList: document.getElementById("contactsList"),

    // Delete Modal
    deleteModal: document.getElementById("deleteModal"),
    deleteTargetName: document.getElementById("deleteTargetName"),
    cancelDeleteBtn: document.getElementById("cancelDeleteBtn"),
    confirmDeleteBtn: document.getElementById("confirmDeleteBtn"),

    // Toast container
    toastContainer: document.getElementById("toastContainer")
  };
}

// ==========================================================================
// Web Audio API Sound Synthesizer (Zero External Dependencies)
// ==========================================================================
let audioCtx = null;

function playSound(type = "click") {
  if (!state.soundEnabled) return;
  try {
    if (!audioCtx) {
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      if (AudioContextClass) audioCtx = new AudioContextClass();
    }
    if (!audioCtx) return;
    if (audioCtx.state === "suspended") {
      audioCtx.resume();
    }

    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.connect(gain);
    gain.connect(audioCtx.destination);

    const now = audioCtx.currentTime;

    if (type === "click") {
      osc.type = "sine";
      osc.frequency.setValueAtTime(400, now);
      osc.frequency.exponentialRampToValueAtTime(150, now + 0.05);
      gain.gain.setValueAtTime(0.08, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.05);
      osc.start(now);
      osc.stop(now + 0.05);
    } else if (type === "success") {
      osc.type = "triangle";
      osc.frequency.setValueAtTime(523.25, now); // C5
      osc.frequency.setValueAtTime(659.25, now + 0.08); // E5
      osc.frequency.setValueAtTime(783.99, now + 0.16); // G5
      gain.gain.setValueAtTime(0.1, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.3);
      osc.start(now);
      osc.stop(now + 0.3);
    } else if (type === "favorite") {
      osc.type = "sine";
      osc.frequency.setValueAtTime(880, now); // A5
      osc.frequency.exponentialRampToValueAtTime(1320, now + 0.15); // E6
      gain.gain.setValueAtTime(0.1, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
      osc.start(now);
      osc.stop(now + 0.2);
    } else if (type === "delete") {
      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(220, now);
      osc.frequency.exponentialRampToValueAtTime(80, now + 0.12);
      gain.gain.setValueAtTime(0.08, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
      osc.start(now);
      osc.stop(now + 0.12);
    }
  } catch (e) {
    // Audio context silent fallback
  }
}

// ==========================================================================
// Theme & Settings Management
// ==========================================================================
function initThemeAndSettings() {
  // Theme (Dark / Light)
  const savedTheme = localStorage.getItem(THEME_KEY) || "light";
  applyTheme(savedTheme);

  // Accent Color
  const savedAccent = localStorage.getItem(ACCENT_KEY) || "indigo";
  applyAccent(savedAccent);

  // Sound
  const savedSound = localStorage.getItem(SOUND_KEY);
  state.soundEnabled = savedSound !== null ? savedSound === "true" : true;
  updateSoundIcon();

  // View Mode
  const savedView = localStorage.getItem(VIEW_KEY) || "grid";
  applyViewMode(savedView);
}

function applyTheme(theme) {
  document.documentElement.setAttribute("data-theme", theme);
  localStorage.setItem(THEME_KEY, theme);
  if (theme === "dark") {
    if (elements.themeIconSun) elements.themeIconSun.style.display = "none";
    if (elements.themeIconMoon) elements.themeIconMoon.style.display = "block";
  } else {
    if (elements.themeIconSun) elements.themeIconSun.style.display = "block";
    if (elements.themeIconMoon) elements.themeIconMoon.style.display = "none";
  }
}

function toggleTheme() {
  playSound("click");
  const currentTheme = document.documentElement.getAttribute("data-theme") || "light";
  const newTheme = currentTheme === "dark" ? "light" : "dark";
  applyTheme(newTheme);
  showToast(`Switched to ${newTheme === "dark" ? "Dark 🌙" : "Light ☀️"} mode`, "info");
}

function applyAccent(accent) {
  document.documentElement.setAttribute("data-accent", accent);
  localStorage.setItem(ACCENT_KEY, accent);
  elements.accentDots.forEach(dot => {
    if (dot.dataset.accent === accent) {
      dot.classList.add("active");
    } else {
      dot.classList.remove("active");
    }
  });
}

function toggleSound() {
  state.soundEnabled = !state.soundEnabled;
  localStorage.setItem(SOUND_KEY, state.soundEnabled);
  updateSoundIcon();
  if (state.soundEnabled) {
    playSound("click");
    showToast("Sound effects enabled 🔔", "info");
  } else {
    showToast("Sound effects muted 🔕", "info");
  }
}

function updateSoundIcon() {
  if (state.soundEnabled) {
    if (elements.soundIconOn) elements.soundIconOn.style.display = "block";
    if (elements.soundIconOff) elements.soundIconOff.style.display = "none";
  } else {
    if (elements.soundIconOn) elements.soundIconOn.style.display = "none";
    if (elements.soundIconOff) elements.soundIconOff.style.display = "block";
  }
}

function applyViewMode(mode) {
  state.viewMode = mode;
  localStorage.setItem(VIEW_KEY, mode);
  if (!elements.contactsList) return;

  if (mode === "list") {
    elements.contactsList.classList.remove("layout-grid");
    elements.contactsList.classList.add("layout-list");
    if (elements.viewListBtn) elements.viewListBtn.classList.add("active");
    if (elements.viewGridBtn) elements.viewGridBtn.classList.remove("active");
  } else {
    elements.contactsList.classList.remove("layout-list");
    elements.contactsList.classList.add("layout-grid");
    if (elements.viewGridBtn) elements.viewGridBtn.classList.add("active");
    if (elements.viewListBtn) elements.viewListBtn.classList.remove("active");
  }
}

// ==========================================================================
// Storage Operations
// ==========================================================================
function loadContacts() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) {
        state.contacts = parsed
          .filter(c => c && typeof c === "object")
          .map(c => ({
            id: c.id || "cnt_" + Date.now().toString(36) + Math.random().toString(36).substring(2, 6),
            name: typeof c.name === "string" ? c.name : "Unnamed Contact",
            phone: typeof c.phone === "string" ? c.phone : "",
            email: typeof c.email === "string" ? c.email : "",
            category: c.category || "General",
            favorite: Boolean(c.favorite),
            createdAt: c.createdAt || Date.now()
          }));
        return;
      }
    }
  } catch (error) {
    console.warn("Could not read localStorage:", error);
  }

  // First time launch: use rich seed contacts
  state.contacts = [...DEFAULT_CONTACTS];
  saveContacts();
}

function saveContacts() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state.contacts));
  } catch (error) {
    console.error("Failed to save to localStorage:", error);
    showToast("Warning: Local storage write failed", "danger");
  }
}

// ==========================================================================
// Avatar Color Generator & Utilities
// ==========================================================================
const AVATAR_PALETTES = [
  "linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%)",
  "linear-gradient(135deg, #059669 0%, #10b981 100%)",
  "linear-gradient(135deg, #d97706 0%, #f59e0b 100%)",
  "linear-gradient(135deg, #dc2626 0%, #ef4444 100%)",
  "linear-gradient(135deg, #2563eb 0%, #38bdf8 100%)",
  "linear-gradient(135deg, #7c2d12 0%, #ea580c 100%)",
  "linear-gradient(135deg, #4338ca 0%, #6366f1 100%)",
  "linear-gradient(135deg, #047857 0%, #34d399 100%)",
  "linear-gradient(135deg, #9333ea 0%, #c084fc 100%)"
];

function getAvatarBackground(name) {
  const safeName = typeof name === "string" ? name : "Contact";
  let hash = 0;
  for (let i = 0; i < safeName.length; i++) {
    hash = safeName.charCodeAt(i) + ((hash << 5) - hash);
  }
  return AVATAR_PALETTES[Math.abs(hash) % AVATAR_PALETTES.length];
}

function getInitials(name) {
  if (typeof name !== "string") return "?";
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  if (parts.length === 1) return parts[0].substring(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

function escapeHtml(str) {
  if (typeof str !== "string") return "";
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

function copyToClipboard(text, label = "Item") {
  playSound("click");
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(text).then(() => {
      showToast(`${label} copied to clipboard!`, "info");
    }).catch(() => fallbackCopy(text, label));
  } else {
    fallbackCopy(text, label);
  }
}

function fallbackCopy(text, label) {
  const textarea = document.createElement("textarea");
  textarea.value = text;
  textarea.style.position = "fixed";
  textarea.style.opacity = "0";
  document.body.appendChild(textarea);
  textarea.select();
  try {
    document.execCommand("copy");
    showToast(`${label} copied to clipboard!`, "info");
  } catch (err) {
    showToast(`Could not copy ${label}`, "danger");
  }
  document.body.removeChild(textarea);
}

// Generate single vCard (.vcf) format download
function downloadVCard(contact) {
  playSound("success");
  const cleanPhone = (contact.phone || "").replace(/\s+/g, "");
  const vcfContent = [
    "BEGIN:VCARD",
    "VERSION:3.0",
    `FN:${contact.name || "Contact"}`,
    `TEL;TYPE=CELL:${cleanPhone}`,
    `EMAIL;TYPE=INTERNET:${contact.email || ""}`,
    `NOTE:Category: ${contact.category || "General"}`,
    "END:VCARD"
  ].join("\r\n");

  const blob = new Blob([vcfContent], { type: "text/vcard;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  const safeFileName = (contact.name || "contact").replace(/[^a-zA-Z0-9]/g, "_");
  anchor.href = url;
  anchor.download = `${safeFileName}.vcf`;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  URL.revokeObjectURL(url);
  showToast(`vCard for "${contact.name}" downloaded!`, "success");
}

// ==========================================================================
// Validation Logic
// ==========================================================================
function validateName(value) {
  const trimmed = (value || "").trim();
  if (!trimmed) return "Name is required.";
  if (trimmed.length < 2) return "Name must be at least 2 characters long.";
  if (trimmed.length > 60) return "Name cannot exceed 60 characters.";
  const nameRegex = /^[a-zA-ZÀ-ÿ\s'-]+$/;
  if (!nameRegex.test(trimmed)) {
    return "Name should only contain letters, spaces, hyphens, or apostrophes.";
  }
  return null;
}

function validatePhone(value) {
  const trimmed = (value || "").trim();
  if (!trimmed) return "Phone number is required.";
  const rawDigits = trimmed.replace(/\D/g, "");
  if (rawDigits.length < 7) return "Phone number must contain at least 7 digits.";
  if (rawDigits.length > 16) return "Phone number cannot exceed 16 digits.";
  const phoneRegex = /^[+]?[(]?[0-9]{1,4}[)]?[-\s./0-9]*$/;
  if (!phoneRegex.test(trimmed)) {
    return "Please enter a valid phone number (e.g. +1 555-123-4567).";
  }
  return null;
}

function validateEmail(value) {
  const trimmed = (value || "").trim();
  if (!trimmed) return "Email address is required.";
  if (trimmed.length > 80) return "Email address cannot exceed 80 characters.";
  const emailRegex = /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9-]+(?:\.[a-zA-Z0-9-]+)*\.[a-zA-Z]{2,}$/;
  if (!emailRegex.test(trimmed)) {
    return "Please enter a valid email address (e.g. name@domain.com).";
  }
  return null;
}

function setFieldError(group, errorSpan, message) {
  if (!group || !errorSpan) return;
  if (message) {
    group.classList.add("has-error");
    errorSpan.textContent = message;
  } else {
    group.classList.remove("has-error");
    errorSpan.textContent = "";
  }
}

function clearValidationErrors() {
  setFieldError(elements.nameGroup, elements.nameError, null);
  setFieldError(elements.phoneGroup, elements.phoneError, null);
  setFieldError(elements.emailGroup, elements.emailError, null);
}

function setupLiveValidation() {
  if (elements.nameInput) {
    elements.nameInput.addEventListener("input", () => {
      if (elements.nameGroup && elements.nameGroup.classList.contains("has-error")) {
        setFieldError(elements.nameGroup, elements.nameError, validateName(elements.nameInput.value));
      }
    });
  }
  if (elements.phoneInput) {
    elements.phoneInput.addEventListener("input", () => {
      if (elements.phoneGroup && elements.phoneGroup.classList.contains("has-error")) {
        setFieldError(elements.phoneGroup, elements.phoneError, validatePhone(elements.phoneInput.value));
      }
    });
  }
  if (elements.emailInput) {
    elements.emailInput.addEventListener("input", () => {
      if (elements.emailGroup && elements.emailGroup.classList.contains("has-error")) {
        setFieldError(elements.emailGroup, elements.emailError, validateEmail(elements.emailInput.value));
      }
    });
  }
}

// ==========================================================================
// Rendering Logic
// ==========================================================================
function updateStatistics() {
  const total = state.contacts.length;
  const favs = state.contacts.filter(c => c && c.favorite).length;
  const work = state.contacts.filter(c => c && c.category === "Work").length;
  const personal = state.contacts.filter(c => c && (c.category === "Family" || c.category === "Friends")).length;
  const family = state.contacts.filter(c => c && c.category === "Family").length;
  const friends = state.contacts.filter(c => c && c.category === "Friends").length;
  const vip = state.contacts.filter(c => c && c.category === "VIP").length;

  if (elements.statTotalContacts) elements.statTotalContacts.textContent = total;
  if (elements.statTotalFavorites) elements.statTotalFavorites.textContent = favs;
  if (elements.statWorkContacts) elements.statWorkContacts.textContent = work;
  if (elements.statPersonalContacts) elements.statPersonalContacts.textContent = personal;

  // Category tab counts
  if (elements.countCatAll) elements.countCatAll.textContent = total;
  if (elements.countCatFav) elements.countCatFav.textContent = favs;
  if (elements.countCatWork) elements.countCatWork.textContent = work;
  if (elements.countCatFamily) elements.countCatFamily.textContent = family;
  if (elements.countCatFriends) elements.countCatFriends.textContent = friends;
  if (elements.countCatVIP) elements.countCatVIP.textContent = vip;
}

function renderContacts() {
  if (!elements.contactsList) return;

  updateStatistics();

  const query = (state.searchQuery || "").trim().toLowerCase();

  // 1. Filter by category or favorites
  let list = state.contacts;
  if (state.activeCategory === "favorites") {
    list = list.filter(c => c && c.favorite);
  } else if (state.activeCategory !== "all") {
    list = list.filter(c => c && c.category === state.activeCategory);
  }

  // 2. Filter by search query (case-insensitive across name, phone, email)
  const filtered = list.filter(c => {
    if (!c) return false;
    if (!query) return true;
    const nameStr = (c.name || "").toLowerCase();
    const phoneStr = (c.phone || "").toLowerCase();
    const emailStr = (c.email || "").toLowerCase();
    return nameStr.includes(query) || phoneStr.includes(query) || emailStr.includes(query);
  });

  // 3. Sort contacts
  const sorted = [...filtered].sort((a, b) => {
    if (state.sortBy === "name-asc") {
      return (a.name || "").localeCompare(b.name || "");
    } else if (state.sortBy === "name-desc") {
      return (b.name || "").localeCompare(a.name || "");
    } else if (state.sortBy === "newest") {
      return (b.createdAt || 0) - (a.createdAt || 0);
    } else if (state.sortBy === "oldest") {
      return (a.createdAt || 0) - (b.createdAt || 0);
    }
    return 0;
  });

  // Update status meta text
  if (elements.filteredCountText) {
    if (query) {
      elements.filteredCountText.textContent = `Found ${sorted.length} of ${list.length} contacts matching "${escapeHtml(state.searchQuery)}"`;
    } else {
      elements.filteredCountText.textContent = `Showing ${sorted.length} ${sorted.length === 1 ? "contact" : "contacts"} in ${state.activeCategory === "all" ? "All Contacts" : state.activeCategory}`;
    }
  }

  elements.contactsList.innerHTML = "";

  // Empty State 1: No contacts in this category
  if (list.length === 0) {
    elements.contactsList.innerHTML = `
      <div class="empty-state">
        <div class="empty-state-icon">
          <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path>
            <circle cx="9" cy="7" r="4"></circle>
            <line x1="23" y1="11" x2="17" y2="11"></line>
          </svg>
        </div>
        <h4 class="empty-state-title">No Contacts in "${state.activeCategory}"</h4>
        <p class="empty-state-desc">You don't have any contacts here yet. Use the form on the left to add one!</p>
      </div>
    `;
    return;
  }

  // Empty State 2: Search yielded 0 results
  if (sorted.length === 0) {
    elements.contactsList.innerHTML = `
      <div class="empty-state">
        <div class="empty-state-icon">
          <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <circle cx="11" cy="11" r="8"></circle>
            <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
          </svg>
        </div>
        <h4 class="empty-state-title">No contacts found</h4>
        <p class="empty-state-desc">No contacts matched your search for "<strong>${escapeHtml(state.searchQuery)}</strong>". Try checking the spelling or clear the search.</p>
      </div>
    `;
    return;
  }

  // Render cards
  const fragment = document.createDocumentFragment();

  sorted.forEach(contact => {
    const card = document.createElement("div");
    card.className = `contact-card ${contact.favorite ? "is-favorite" : ""}`;
    card.dataset.id = contact.id;

    const initials = getInitials(contact.name);
    const avatarBg = getAvatarBackground(contact.name);
    const safeName = escapeHtml(contact.name);
    const safePhone = escapeHtml(contact.phone);
    const safeEmail = escapeHtml(contact.email);
    const category = contact.category || "General";
    const categoryLower = category.toLowerCase();

    // Clean phone digits for WhatsApp
    const rawDigits = (contact.phone || "").replace(/\D/g, "");
    const waUrl = rawDigits ? `https://wa.me/${rawDigits}` : "#";

    card.innerHTML = `
      <div class="contact-card-top">
        <div class="avatar-wrapper">
          <div class="contact-avatar" style="background: ${avatarBg};" title="${safeName}">
            ${initials}
          </div>
          ${contact.favorite ? `<span class="avatar-star-badge" title="Favorite">★</span>` : ""}
        </div>
        <div class="contact-header-info">
          <div class="contact-name-tag">
            <h3 class="contact-name" title="${safeName}">${safeName}</h3>
            <span class="category-badge badge-${categoryLower}">${category}</span>
          </div>
        </div>
      </div>

      <div class="contact-body-info">
        <div class="contact-row-item">
          <a href="tel:${safePhone.replace(/\s+/g, "")}" class="contact-link-with-icon" title="Call ${safeName}">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"></path>
            </svg>
            <span>${safePhone}</span>
          </a>
          <button type="button" class="btn-mini-copy" data-copy="${safePhone}" data-label="Phone" title="Copy phone number">
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect>
              <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path>
            </svg>
          </button>
        </div>

        <div class="contact-row-item">
          <a href="mailto:${safeEmail}" class="contact-link-with-icon" title="Email ${safeName}">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"></path>
              <polyline points="22,6 12,13 2,6"></polyline>
            </svg>
            <span>${safeEmail}</span>
          </a>
          <button type="button" class="btn-mini-copy" data-copy="${safeEmail}" data-label="Email" title="Copy email address">
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect>
              <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path>
            </svg>
          </button>
        </div>
      </div>

      <div class="card-action-bar">
        <div class="quick-connect-group">
          ${rawDigits ? `
            <a href="${waUrl}" target="_blank" rel="noopener noreferrer" class="btn-icon-action btn-whatsapp-action" title="Chat on WhatsApp" aria-label="Chat on WhatsApp">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                <path d="M12.031 6.172c-3.181 0-5.767 2.586-5.768 5.766-.001 1.298.38 2.27 1.019 3.287l-.711 2.598 2.668-.699c.969.585 1.961.948 2.792.948h.005c3.179 0 5.767-2.586 5.767-5.766.001-3.18-2.587-5.734-5.772-5.734zm0-2.172c4.394 0 7.954 3.56 7.954 7.954 0 4.395-3.56 7.954-7.954 7.954-1.282 0-2.493-.314-3.578-.871l-5.453 1.429 1.455-5.321c-.637-1.127-.978-2.404-.978-3.191 0-4.394 3.56-7.954 7.954-7.954z"/>
              </svg>
            </a>
          ` : ""}
          <button type="button" class="btn-icon-action btn-vcf-action" data-vcf-id="${contact.id}" title="Download vCard (.vcf) for Phone" aria-label="Download vCard">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>
              <polyline points="7 10 12 15 17 10"></polyline>
              <line x1="12" y1="15" x2="12" y2="3"></line>
            </svg>
          </button>
        </div>

        <div class="management-group">
          <!-- Favorite Star -->
          <button type="button" class="btn-icon-action btn-star-action ${contact.favorite ? "active" : ""}" data-star-id="${contact.id}" title="${contact.favorite ? "Remove from favorites" : "Add to favorites"}">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="${contact.favorite ? "#f59e0b" : "none"}" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon>
            </svg>
          </button>

          <!-- Edit -->
          <button type="button" class="btn-icon-action btn-edit-action" data-edit-id="${contact.id}" title="Edit contact">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
              <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
            </svg>
          </button>

          <!-- Delete -->
          <button type="button" class="btn-icon-action btn-delete-action" data-delete-id="${contact.id}" title="Delete contact">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <polyline points="3 6 5 6 21 6"></polyline>
              <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
              <line x1="10" y1="11" x2="10" y2="17"></line>
              <line x1="14" y1="11" x2="14" y2="17"></line>
            </svg>
          </button>
        </div>
      </div>
    `;

    fragment.appendChild(card);
  });

  elements.contactsList.appendChild(fragment);
}

// ==========================================================================
// Toast Notification System
// ==========================================================================
function showToast(message, type = "success") {
  if (!elements.toastContainer) return;

  const toast = document.createElement("div");
  toast.className = `toast toast-${type}`;

  let iconSvg = "";
  if (type === "success") {
    iconSvg = `
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
        <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path>
        <polyline points="22 4 12 14.01 9 11.01"></polyline>
      </svg>
    `;
  } else if (type === "danger") {
    iconSvg = `
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
        <circle cx="12" cy="12" r="10"></circle>
        <line x1="15" y1="9" x2="9" y2="15"></line>
        <line x1="9" y1="9" x2="15" y2="15"></line>
      </svg>
    `;
  } else {
    iconSvg = `
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
        <circle cx="12" cy="12" r="10"></circle>
        <line x1="12" y1="16" x2="12" y2="12"></line>
        <line x1="12" y1="8" x2="12.01" y2="8"></line>
      </svg>
    `;
  }

  toast.innerHTML = `
    ${iconSvg}
    <span>${escapeHtml(message)}</span>
  `;

  elements.toastContainer.appendChild(toast);

  setTimeout(() => {
    toast.classList.add("toast-exit");
    toast.addEventListener("transitionend", () => toast.remove());
  }, 3200);
}

// ==========================================================================
// Add & Edit Contact Operations
// ==========================================================================
function setFormEditMode(contact) {
  playSound("click");
  state.editingContactId = contact.id;
  elements.editContactId.value = contact.id;
  elements.nameInput.value = contact.name || "";
  elements.phoneInput.value = contact.phone || "";
  elements.emailInput.value = contact.email || "";
  if (elements.categorySelect) elements.categorySelect.value = contact.category || "General";
  elements.favoriteInput.checked = Boolean(contact.favorite);

  elements.formCardTitle.textContent = "Edit Contact";
  elements.formModeHint.textContent = `Updating details for "${contact.name}"`;
  elements.submitBtnText.textContent = "Update Contact";
  elements.clearFormBtn.textContent = "Cancel";

  clearValidationErrors();
  elements.nameInput.focus();

  if (elements.form) {
    elements.form.scrollIntoView({ behavior: "smooth", block: "start" });
  }
}

function resetFormToAddMode() {
  state.editingContactId = null;
  if (elements.editContactId) elements.editContactId.value = "";
  if (elements.form) elements.form.reset();
  if (elements.categorySelect) elements.categorySelect.value = "General";
  if (elements.favoriteInput) elements.favoriteInput.checked = false;

  if (elements.formCardTitle) elements.formCardTitle.textContent = "Add New Contact";
  if (elements.formModeHint) elements.formModeHint.textContent = "Enter contact information below";
  if (elements.submitBtnText) elements.submitBtnText.textContent = "Add Contact";
  if (elements.clearFormBtn) elements.clearFormBtn.textContent = "Clear";

  clearValidationErrors();
}

function handleFormSubmit(event) {
  event.preventDefault();

  const nameVal = elements.nameInput.value;
  const phoneVal = elements.phoneInput.value;
  const emailVal = elements.emailInput.value;
  const categoryVal = elements.categorySelect ? elements.categorySelect.value : "General";
  const isFavorite = elements.favoriteInput.checked;

  const nameError = validateName(nameVal);
  const phoneError = validatePhone(phoneVal);
  const emailError = validateEmail(emailVal);

  setFieldError(elements.nameGroup, elements.nameError, nameError);
  setFieldError(elements.phoneGroup, elements.phoneError, phoneError);
  setFieldError(elements.emailGroup, elements.emailError, emailError);

  if (nameError) {
    elements.nameInput.focus();
    return;
  }
  if (phoneError) {
    elements.phoneInput.focus();
    return;
  }
  if (emailError) {
    elements.emailInput.focus();
    return;
  }

  if (state.editingContactId) {
    // Edit existing contact
    const idx = state.contacts.findIndex(c => c && c.id === state.editingContactId);
    if (idx !== -1) {
      state.contacts[idx] = {
        ...state.contacts[idx],
        name: nameVal.trim(),
        phone: phoneVal.trim(),
        email: emailVal.trim(),
        category: categoryVal,
        favorite: isFavorite
      };
      saveContacts();
      playSound("success");
      showToast(`Contact "${nameVal.trim()}" updated successfully!`, "success");
    }
  } else {
    // Add new contact
    const newContact = {
      id: "cnt_" + Date.now().toString(36) + Math.random().toString(36).substring(2, 6),
      name: nameVal.trim(),
      phone: phoneVal.trim(),
      email: emailVal.trim(),
      category: categoryVal,
      favorite: isFavorite,
      createdAt: Date.now()
    };
    state.contacts.unshift(newContact);
    saveContacts();
    playSound("success");
    showToast(`Contact "${newContact.name}" added to ${categoryVal}!`, "success");
  }

  resetFormToAddMode();
  renderContacts();
}

function handleClearOrCancel() {
  playSound("click");
  resetFormToAddMode();
  if (elements.nameInput) elements.nameInput.focus();
}

// ==========================================================================
// Tabs, Categories & Search
// ==========================================================================
function handleCategorySwitch(catName) {
  playSound("click");
  state.activeCategory = catName;
  elements.categoryPills.forEach(pill => {
    if (pill.dataset.category === catName) {
      pill.classList.add("active");
    } else {
      pill.classList.remove("active");
    }
  });
  renderContacts();
}

function handleSearchInput(event) {
  state.searchQuery = event.target.value;
  const searchBox = elements.searchInput.closest(".search-box");
  if (searchBox) {
    if (state.searchQuery.length > 0) {
      searchBox.classList.add("has-query");
    } else {
      searchBox.classList.remove("has-query");
    }
  }
  renderContacts();
}

function handleClearSearch() {
  playSound("click");
  if (elements.searchInput) elements.searchInput.value = "";
  state.searchQuery = "";
  const searchBox = elements.searchInput ? elements.searchInput.closest(".search-box") : null;
  if (searchBox) searchBox.classList.remove("has-query");
  if (elements.searchInput) elements.searchInput.focus();
  renderContacts();
}

// ==========================================================================
// Card Actions
// ==========================================================================
function toggleFavorite(contactId) {
  const contact = state.contacts.find(c => c && c.id === contactId);
  if (!contact) return;

  contact.favorite = !contact.favorite;
  saveContacts();
  playSound(contact.favorite ? "favorite" : "click");
  renderContacts();

  showToast(
    contact.favorite
      ? `"${contact.name}" added to Favorites ★`
      : `"${contact.name}" removed from Favorites`,
    "info"
  );
}

function handleContactListClick(event) {
  // 1. Copy Mini Button
  const copyBtn = event.target.closest(".btn-mini-copy");
  if (copyBtn) {
    copyToClipboard(copyBtn.dataset.copy, copyBtn.dataset.label);
    return;
  }

  // 2. Favorite Button
  const starBtn = event.target.closest("[data-star-id]");
  if (starBtn) {
    toggleFavorite(starBtn.dataset.starId);
    return;
  }

  // 3. vCard Download Button
  const vcfBtn = event.target.closest("[data-vcf-id]");
  if (vcfBtn) {
    const contact = state.contacts.find(c => c && c.id === vcfBtn.dataset.vcfId);
    if (contact) downloadVCard(contact);
    return;
  }

  // 4. Edit Button
  const editBtn = event.target.closest("[data-edit-id]");
  if (editBtn) {
    const contact = state.contacts.find(c => c && c.id === editBtn.dataset.editId);
    if (contact) setFormEditMode(contact);
    return;
  }

  // 5. Delete Button
  const deleteBtn = event.target.closest("[data-delete-id]");
  if (deleteBtn) {
    openDeleteModal(deleteBtn.dataset.deleteId);
    return;
  }
}

// ==========================================================================
// Delete Confirmation Modal
// ==========================================================================
function openDeleteModal(contactId) {
  playSound("click");
  const contact = state.contacts.find(c => c && c.id === contactId);
  if (!contact) return;

  state.contactToDelete = contact;
  if (elements.deleteTargetName) {
    elements.deleteTargetName.textContent = `"${contact.name}"`;
  }
  if (elements.deleteModal) {
    elements.deleteModal.classList.add("active");
    elements.deleteModal.setAttribute("aria-hidden", "false");
  }
  if (elements.confirmDeleteBtn) {
    elements.confirmDeleteBtn.focus();
  }
}

function closeDeleteModal() {
  playSound("click");
  if (elements.deleteModal) {
    elements.deleteModal.classList.remove("active");
    elements.deleteModal.setAttribute("aria-hidden", "true");
  }
  state.contactToDelete = null;
}

function confirmDelete() {
  if (!state.contactToDelete) return;

  const deletedName = state.contactToDelete.name;
  const targetId = state.contactToDelete.id;

  state.contacts = state.contacts.filter(c => c && c.id !== targetId);
  saveContacts();

  if (state.editingContactId === targetId) {
    resetFormToAddMode();
  }

  closeDeleteModal();
  playSound("delete");
  renderContacts();

  showToast(`Contact "${deletedName}" has been deleted.`, "danger");
}

// ==========================================================================
// Backup Import & Export Operations
// ==========================================================================
function exportContacts() {
  playSound("success");
  if (state.contacts.length === 0) {
    showToast("No contacts to export!", "danger");
    return;
  }

  const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(state.contacts, null, 2));
  const downloadAnchor = document.createElement("a");
  const dateStr = new Date().toISOString().split("T")[0];
  downloadAnchor.setAttribute("href", dataStr);
  downloadAnchor.setAttribute("download", `contacts-backup-${dateStr}.json`);
  document.body.appendChild(downloadAnchor);
  downloadAnchor.click();
  downloadAnchor.remove();

  showToast(`Exported ${state.contacts.length} contacts as JSON!`, "success");
}

function handleImportFile(event) {
  const file = event.target.files[0];
  if (!file) return;

  const reader = new FileReader();
  reader.onload = function(e) {
    try {
      const imported = JSON.parse(e.target.result);
      if (Array.isArray(imported)) {
        const validContacts = imported.filter(c => c && typeof c === "object" && c.name && c.phone && c.email);
        if (validContacts.length === 0) {
          showToast("No valid contacts found in JSON.", "danger");
          return;
        }

        const existingIds = new Set(state.contacts.map(c => c.id));
        let addedCount = 0;
        validContacts.forEach(c => {
          if (!c.id || existingIds.has(c.id)) {
            c.id = "cnt_" + Date.now().toString(36) + Math.random().toString(36).substring(2, 6);
          }
          state.contacts.unshift({
            id: c.id,
            name: String(c.name).trim(),
            phone: String(c.phone).trim(),
            email: String(c.email).trim(),
            category: c.category || "General",
            favorite: Boolean(c.favorite),
            createdAt: c.createdAt || Date.now()
          });
          existingIds.add(c.id);
          addedCount++;
        });

        saveContacts();
        playSound("success");
        renderContacts();
        showToast(`Successfully imported ${addedCount} contacts!`, "success");
      } else {
        showToast("Invalid JSON structure.", "danger");
      }
    } catch (err) {
      showToast("Failed to parse JSON file.", "danger");
    }
    if (elements.importFileInput) elements.importFileInput.value = "";
  };
  reader.readAsText(file);
}

// ==========================================================================
// Initialization
// ==========================================================================
function init() {
  cacheDOMElements();
  initThemeAndSettings();
  loadContacts();
  setupLiveValidation();

  // Theme & Accent Listeners
  if (elements.themeToggleBtn) elements.themeToggleBtn.addEventListener("click", toggleTheme);
  if (elements.soundToggleBtn) elements.soundToggleBtn.addEventListener("click", toggleSound);
  elements.accentDots.forEach(dot => {
    dot.addEventListener("click", () => {
      playSound("click");
      applyAccent(dot.dataset.accent);
    });
  });

  // View Mode Listeners
  if (elements.viewGridBtn) elements.viewGridBtn.addEventListener("click", () => {
    playSound("click");
    applyViewMode("grid");
  });
  if (elements.viewListBtn) elements.viewListBtn.addEventListener("click", () => {
    playSound("click");
    applyViewMode("list");
  });

  // Sorting Listener
  if (elements.sortSelect) {
    elements.sortSelect.addEventListener("change", (e) => {
      playSound("click");
      state.sortBy = e.target.value;
      renderContacts();
    });
  }

  // Category Pills
  elements.categoryPills.forEach(pill => {
    pill.addEventListener("click", () => handleCategorySwitch(pill.dataset.category));
  });

  // Form Submissions
  if (elements.form) elements.form.addEventListener("submit", handleFormSubmit);
  if (elements.clearFormBtn) elements.clearFormBtn.addEventListener("click", handleClearOrCancel);

  // Search
  if (elements.searchInput) elements.searchInput.addEventListener("input", handleSearchInput);
  if (elements.searchClearBtn) elements.searchClearBtn.addEventListener("click", handleClearSearch);

  // Keyboard shortcut: '/' focuses search
  document.addEventListener("keydown", (e) => {
    if (e.key === "/" && document.activeElement !== elements.searchInput && document.activeElement.tagName !== "INPUT") {
      e.preventDefault();
      if (elements.searchInput) elements.searchInput.focus();
    }
  });

  // Delegated contact item actions
  if (elements.contactsList) elements.contactsList.addEventListener("click", handleContactListClick);

  // Export / Import
  if (elements.exportBtn) elements.exportBtn.addEventListener("click", exportContacts);
  if (elements.importBtn) elements.importBtn.addEventListener("click", () => {
    if (elements.importFileInput) elements.importFileInput.click();
  });
  if (elements.importFileInput) elements.importFileInput.addEventListener("change", handleImportFile);

  // Modal actions
  if (elements.cancelDeleteBtn) elements.cancelDeleteBtn.addEventListener("click", closeDeleteModal);
  if (elements.confirmDeleteBtn) elements.confirmDeleteBtn.addEventListener("click", confirmDelete);

  if (elements.deleteModal) {
    elements.deleteModal.addEventListener("click", (e) => {
      if (e.target === elements.deleteModal) closeDeleteModal();
    });
  }

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && elements.deleteModal && elements.deleteModal.classList.contains("active")) {
      closeDeleteModal();
    }
  });

  renderContacts();
  console.log("Creative Contact Book loaded successfully.");
}

// Robust execution trigger
if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", init);
} else {
  init();
}
