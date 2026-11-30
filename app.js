/**
 * Contacts Directory - Professional Edition
 * Enterprise-grade Contact Management System
 */

// ==========================================================================
// Corporate Starter Directory Data
// ==========================================================================
const DEFAULT_CONTACTS = [
  {
    id: "usr_101",
    name: "Eleanor Vance",
    phone: "+1 (555) 019-2834",
    email: "eleanor.vance@acme.corp",
    category: "Management",
    createdAt: Date.now() - 3600000 * 8
  },
  {
    id: "usr_102",
    name: "Alexander Wright",
    phone: "+1 (555) 234-5678",
    email: "alex.wright@acme.corp",
    category: "Engineering",
    createdAt: Date.now() - 3600000 * 6
  },
  {
    id: "usr_103",
    name: "Sophia Martinez",
    phone: "+1 (555) 876-5432",
    email: "sophia.m@acme.corp",
    category: "Sales",
    createdAt: Date.now() - 3600000 * 4
  },
  {
    id: "usr_104",
    name: "Marcus Brody",
    phone: "+1 (555) 456-7890",
    email: "marcus.brody@clientgroup.com",
    category: "Client",
    createdAt: Date.now() - 3600000 * 2
  }
];

const STORAGE_KEY = "enterprise_contact_directory_v1";
const THEME_KEY = "contact_directory_theme";
const VIEW_KEY = "contact_directory_view";

// ==========================================================================
// Application State
// ==========================================================================
const state = {
  contacts: [],
  searchQuery: "",
  departmentFilter: "all",
  sortBy: "name-asc",
  viewMode: "list", // "list" | "grid"
  editingContactId: null,
  contactToDelete: null
};

// ==========================================================================
// DOM Elements Map
// ==========================================================================
let elements = {};

function cacheDOMElements() {
  elements = {
    // Header
    themeToggleBtn: document.getElementById("themeToggleBtn"),
    themeIconSun: document.getElementById("themeIconSun"),
    themeIconMoon: document.getElementById("themeIconMoon"),
    totalContactsBadge: document.getElementById("totalContactsBadge"),
    exportBtn: document.getElementById("exportBtn"),
    importBtn: document.getElementById("importBtn"),
    importFileInput: document.getElementById("importFileInput"),

    // Form
    form: document.getElementById("contactForm"),
    editContactId: document.getElementById("editContactId"),
    formCardTitle: document.getElementById("formCardTitle"),
    formModeHint: document.getElementById("formModeHint"),
    nameInput: document.getElementById("contactName"),
    phoneInput: document.getElementById("contactPhone"),
    emailInput: document.getElementById("contactEmail"),
    categorySelect: document.getElementById("contactCategory"),
    nameGroup: document.getElementById("nameGroup"),
    phoneGroup: document.getElementById("phoneGroup"),
    emailGroup: document.getElementById("emailGroup"),
    nameError: document.getElementById("nameError"),
    phoneError: document.getElementById("phoneError"),
    emailError: document.getElementById("emailError"),
    addContactBtn: document.getElementById("addContactBtn"),
    submitBtnText: document.getElementById("submitBtnText"),
    clearFormBtn: document.getElementById("clearFormBtn"),

    // Directory toolbar
    searchInput: document.getElementById("searchInput"),
    searchClearBtn: document.getElementById("searchClearBtn"),
    departmentFilter: document.getElementById("departmentFilter"),
    sortSelect: document.getElementById("sortSelect"),
    viewListBtn: document.getElementById("viewListBtn"),
    viewGridBtn: document.getElementById("viewGridBtn"),
    filteredCountText: document.getElementById("filteredCountText"),
    contactsList: document.getElementById("contactsList"),

    // Modal
    deleteModal: document.getElementById("deleteModal"),
    deleteTargetName: document.getElementById("deleteTargetName"),
    cancelDeleteBtn: document.getElementById("cancelDeleteBtn"),
    confirmDeleteBtn: document.getElementById("confirmDeleteBtn"),

    // Toast
    toastContainer: document.getElementById("toastContainer")
  };
}

// ==========================================================================
// Theme Management
// ==========================================================================
function initTheme() {
  const savedTheme = localStorage.getItem(THEME_KEY) || "light";
  applyTheme(savedTheme);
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
  const currentTheme = document.documentElement.getAttribute("data-theme") || "light";
  const newTheme = currentTheme === "dark" ? "light" : "dark";
  applyTheme(newTheme);
}

// ==========================================================================
// View Mode Management (Table List vs Grid)
// ==========================================================================
function initViewMode() {
  const savedView = localStorage.getItem(VIEW_KEY) || "list";
  applyViewMode(savedView);
}

function applyViewMode(mode) {
  state.viewMode = mode;
  localStorage.setItem(VIEW_KEY, mode);
  if (!elements.contactsList) return;

  if (mode === "grid") {
    elements.contactsList.classList.remove("layout-list");
    elements.contactsList.classList.add("layout-grid");
    if (elements.viewGridBtn) elements.viewGridBtn.classList.add("active");
    if (elements.viewListBtn) elements.viewListBtn.classList.remove("active");
  } else {
    elements.contactsList.classList.remove("layout-grid");
    elements.contactsList.classList.add("layout-list");
    if (elements.viewListBtn) elements.viewListBtn.classList.add("active");
    if (elements.viewGridBtn) elements.viewGridBtn.classList.remove("active");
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
            id: c.id || "usr_" + Date.now().toString(36),
            name: typeof c.name === "string" ? c.name : "Unnamed Contact",
            phone: typeof c.phone === "string" ? c.phone : "",
            email: typeof c.email === "string" ? c.email : "",
            category: c.category || "General",
            createdAt: c.createdAt || Date.now()
          }));
        return;
      }
    }
  } catch (error) {
    console.warn("Could not read from localStorage:", error);
  }

  state.contacts = [...DEFAULT_CONTACTS];
  saveContacts();
}

function saveContacts() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state.contacts));
  } catch (error) {
    console.error("Failed to save to localStorage:", error);
    showToast("Warning: Failed to save changes locally", "danger");
  }
}

// ==========================================================================
// Avatar Color Utilities (Refined Corporate Palette)
// ==========================================================================
const MONOGRAM_PALETTE = [
  "#1e293b", // Slate 800
  "#0f766e", // Teal 700
  "#1d4ed8", // Blue 700
  "#3730a3", // Indigo 800
  "#854d0e", // Yellow 800
  "#475569", // Slate 600
  "#0369a1", // Sky 700
  "#047857"  // Emerald 700
];

function getMonogramColor(name) {
  const safeName = typeof name === "string" ? name : "Contact";
  let hash = 0;
  for (let i = 0; i < safeName.length; i++) {
    hash = safeName.charCodeAt(i) + ((hash << 5) - hash);
  }
  return MONOGRAM_PALETTE[Math.abs(hash) % MONOGRAM_PALETTE.length];
}

function getInitials(name) {
  if (typeof name !== "string") return "--";
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "--";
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
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(text).then(() => {
      showToast(`${label} copied to clipboard`, "info");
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
    showToast(`${label} copied to clipboard`, "info");
  } catch (err) {
    showToast(`Could not copy ${label}`, "danger");
  }
  document.body.removeChild(textarea);
}

// ==========================================================================
// Validation Logic
// ==========================================================================
function validateName(value) {
  const trimmed = (value || "").trim();
  if (!trimmed) return "Name is required.";
  if (trimmed.length < 2) return "Name must be at least 2 characters.";
  if (trimmed.length > 60) return "Name cannot exceed 60 characters.";
  const nameRegex = /^[a-zA-ZÀ-ÿ\s'-]+$/;
  if (!nameRegex.test(trimmed)) {
    return "Name can only contain letters, spaces, hyphens, and apostrophes.";
  }
  return null;
}

function validatePhone(value) {
  const trimmed = (value || "").trim();
  if (!trimmed) return "Phone number is required.";
  const rawDigits = trimmed.replace(/\D/g, "");
  if (rawDigits.length < 7) return "Phone number must have at least 7 digits.";
  if (rawDigits.length > 16) return "Phone number cannot exceed 16 digits.";
  const phoneRegex = /^[+]?[(]?[0-9]{1,4}[)]?[-\s./0-9]*$/;
  if (!phoneRegex.test(trimmed)) {
    return "Please enter a valid phone number (e.g. +1 555-019-2834).";
  }
  return null;
}

function validateEmail(value) {
  const trimmed = (value || "").trim();
  if (!trimmed) return "Email address is required.";
  if (trimmed.length > 80) return "Email address cannot exceed 80 characters.";
  const emailRegex = /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9-]+(?:\.[a-zA-Z0-9-]+)*\.[a-zA-Z]{2,}$/;
  if (!emailRegex.test(trimmed)) {
    return "Please enter a valid corporate email address.";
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
// Rendering Directory (Table List or Grid)
// ==========================================================================
function renderContacts() {
  if (!elements.contactsList) return;

  const total = state.contacts.length;
  if (elements.totalContactsBadge) {
    elements.totalContactsBadge.textContent = `${total} ${total === 1 ? "Contact" : "Contacts"}`;
  }

  const query = (state.searchQuery || "").trim().toLowerCase();

  // 1. Filter by department
  let list = state.contacts;
  if (state.departmentFilter !== "all") {
    list = list.filter(c => c && c.category === state.departmentFilter);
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
    }
    return 0;
  });

  // Update status count label
  if (elements.filteredCountText) {
    if (query) {
      elements.filteredCountText.textContent = `Showing ${sorted.length} of ${total} entries matching "${escapeHtml(state.searchQuery)}"`;
    } else {
      elements.filteredCountText.textContent = `Showing ${sorted.length} of ${total} total records`;
    }
  }

  elements.contactsList.innerHTML = "";

  // Case 1: Empty Directory
  if (list.length === 0) {
    elements.contactsList.innerHTML = `
      <div class="empty-directory">
        <div class="empty-icon-wrap">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path>
            <circle cx="9" cy="7" r="4"></circle>
            <line x1="23" y1="11" x2="17" y2="11"></line>
          </svg>
        </div>
        <h3 class="empty-title">No contacts in this department</h3>
        <p class="empty-desc">No records are registered under "${escapeHtml(state.departmentFilter)}". Add a new contact using the form.</p>
      </div>
    `;
    return;
  }

  // Case 2: No search matches
  if (sorted.length === 0) {
    elements.contactsList.innerHTML = `
      <div class="empty-directory">
        <div class="empty-icon-wrap">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <circle cx="11" cy="11" r="8"></circle>
            <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
          </svg>
        </div>
        <h3 class="empty-title">No matching records found</h3>
        <p class="empty-desc">No contact records matched your search query for "<strong>${escapeHtml(state.searchQuery)}</strong>".</p>
      </div>
    `;
    return;
  }

  // Case 3: Render Records
  const fragment = document.createDocumentFragment();

  sorted.forEach(contact => {
    const initials = getInitials(contact.name);
    const monogramColor = getMonogramColor(contact.name);
    const safeName = escapeHtml(contact.name);
    const safePhone = escapeHtml(contact.phone);
    const safeEmail = escapeHtml(contact.email);
    const category = contact.category || "General";
    const categoryClass = category.toLowerCase();

    if (state.viewMode === "grid") {
      // Grid Card Representation
      const card = document.createElement("div");
      card.className = "grid-card";
      card.dataset.id = contact.id;

      card.innerHTML = `
        <div class="grid-card-top">
          <div class="grid-card-main">
            <div class="avatar-badge" style="background-color: ${monogramColor};">${initials}</div>
            <div class="record-name-col">
              <span class="record-name" title="${safeName}">${safeName}</span>
            </div>
          </div>
          <span class="dept-badge dept-${categoryClass}">${category}</span>
        </div>

        <div class="grid-card-body">
          <div class="record-cell-text">
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"></path>
            </svg>
            <a href="tel:${safePhone.replace(/\s+/g, "")}" class="contact-direct-link" title="Call">${safePhone}</a>
            <button type="button" class="copy-mini-btn" data-copy="${safePhone}" data-label="Phone" title="Copy phone">
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect>
                <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path>
              </svg>
            </button>
          </div>

          <div class="record-cell-text">
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"></path>
              <polyline points="22,6 12,13 2,6"></polyline>
            </svg>
            <a href="mailto:${safeEmail}" class="contact-direct-link" title="Email">${safeEmail}</a>
            <button type="button" class="copy-mini-btn" data-copy="${safeEmail}" data-label="Email" title="Copy email">
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect>
                <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path>
              </svg>
            </button>
          </div>
        </div>

        <div class="grid-card-footer">
          <button type="button" class="btn-table-action" data-edit-id="${contact.id}" title="Edit contact" aria-label="Edit">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
              <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
            </svg>
          </button>
          <button type="button" class="btn-table-action btn-delete-action" data-delete-id="${contact.id}" title="Delete contact" aria-label="Delete">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <polyline points="3 6 5 6 21 6"></polyline>
              <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
            </svg>
          </button>
        </div>
      `;
      fragment.appendChild(card);
    } else {
      // Table List Row Representation
      const row = document.createElement("div");
      row.className = "record-row";
      row.dataset.id = contact.id;

      row.innerHTML = `
        <div class="record-cell-primary">
          <div class="avatar-badge" style="background-color: ${monogramColor};">${initials}</div>
          <div class="record-name-col">
            <span class="record-name" title="${safeName}">${safeName}</span>
          </div>
        </div>

        <div>
          <span class="dept-badge dept-${categoryClass}">${category}</span>
        </div>

        <div class="record-cell-text">
          <a href="tel:${safePhone.replace(/\s+/g, "")}" class="contact-direct-link" title="Call ${safeName}">${safePhone}</a>
          <button type="button" class="copy-mini-btn" data-copy="${safePhone}" data-label="Phone" title="Copy phone">
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect>
              <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path>
            </svg>
          </button>
        </div>

        <div class="record-cell-text">
          <a href="mailto:${safeEmail}" class="contact-direct-link" title="Email ${safeName}">${safeEmail}</a>
          <button type="button" class="copy-mini-btn" data-copy="${safeEmail}" data-label="Email" title="Copy email">
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect>
              <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path>
            </svg>
          </button>
        </div>

        <div class="record-actions">
          <button type="button" class="btn-table-action" data-edit-id="${contact.id}" title="Edit contact" aria-label="Edit">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
              <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
            </svg>
          </button>
          <button type="button" class="btn-table-action btn-delete-action" data-delete-id="${contact.id}" title="Delete contact" aria-label="Delete">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <polyline points="3 6 5 6 21 6"></polyline>
              <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
            </svg>
          </button>
        </div>
      `;
      fragment.appendChild(row);
    }
  });

  elements.contactsList.appendChild(fragment);
}

// ==========================================================================
// Toast System
// ==========================================================================
function showToast(message, type = "success") {
  if (!elements.toastContainer) return;

  const toast = document.createElement("div");
  toast.className = `toast toast-${type}`;

  let iconSvg = "";
  if (type === "success") {
    iconSvg = `
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
        <polyline points="20 6 9 17 4 12"></polyline>
      </svg>
    `;
  } else if (type === "danger") {
    iconSvg = `
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
        <circle cx="12" cy="12" r="10"></circle>
        <line x1="12" y1="8" x2="12" y2="12"></line>
        <line x1="12" y1="16" x2="12.01" y2="16"></line>
      </svg>
    `;
  } else {
    iconSvg = `
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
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
  }, 3000);
}

// ==========================================================================
// Add & Edit Contact Operations
// ==========================================================================
function setFormEditMode(contact) {
  state.editingContactId = contact.id;
  elements.editContactId.value = contact.id;
  elements.nameInput.value = contact.name || "";
  elements.phoneInput.value = contact.phone || "";
  elements.emailInput.value = contact.email || "";
  if (elements.categorySelect) elements.categorySelect.value = contact.category || "General";

  elements.formCardTitle.textContent = "Edit Contact";
  elements.formModeHint.textContent = `Modifying contact details for ${contact.name}`;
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

  if (elements.formCardTitle) elements.formCardTitle.textContent = "Add New Contact";
  if (elements.formModeHint) elements.formModeHint.textContent = "Enter contact information into the fields below.";
  if (elements.submitBtnText) elements.submitBtnText.textContent = "Save Contact";
  if (elements.clearFormBtn) elements.clearFormBtn.textContent = "Clear";

  clearValidationErrors();
}

function handleFormSubmit(event) {
  event.preventDefault();

  const nameVal = elements.nameInput.value;
  const phoneVal = elements.phoneInput.value;
  const emailVal = elements.emailInput.value;
  const categoryVal = elements.categorySelect ? elements.categorySelect.value : "General";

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
    // Update existing contact
    const idx = state.contacts.findIndex(c => c && c.id === state.editingContactId);
    if (idx !== -1) {
      state.contacts[idx] = {
        ...state.contacts[idx],
        name: nameVal.trim(),
        phone: phoneVal.trim(),
        email: emailVal.trim(),
        category: categoryVal
      };
      saveContacts();
      showToast(`Contact "${nameVal.trim()}" updated successfully`, "success");
    }
  } else {
    // Add new contact
    const newContact = {
      id: "usr_" + Date.now().toString(36) + Math.random().toString(36).substring(2, 5),
      name: nameVal.trim(),
      phone: phoneVal.trim(),
      email: emailVal.trim(),
      category: categoryVal,
      createdAt: Date.now()
    };
    state.contacts.unshift(newContact);
    saveContacts();
    showToast(`Contact "${newContact.name}" added to directory`, "success");
  }

  resetFormToAddMode();
  renderContacts();
}

function handleClearOrCancel() {
  resetFormToAddMode();
  if (elements.nameInput) elements.nameInput.focus();
}

// ==========================================================================
// Filtering & Searching
// ==========================================================================
function handleSearchInput(event) {
  state.searchQuery = event.target.value;
  const searchContainer = elements.searchInput ? elements.searchInput.closest(".search-container") : null;
  if (searchContainer) {
    if (state.searchQuery.length > 0) {
      searchContainer.classList.add("has-query");
    } else {
      searchContainer.classList.remove("has-query");
    }
  }
  renderContacts();
}

function handleClearSearch() {
  if (elements.searchInput) elements.searchInput.value = "";
  state.searchQuery = "";
  const searchContainer = elements.searchInput ? elements.searchInput.closest(".search-container") : null;
  if (searchContainer) searchContainer.classList.remove("has-query");
  if (elements.searchInput) elements.searchInput.focus();
  renderContacts();
}

// ==========================================================================
// Card & Row Event Delegation
// ==========================================================================
function handleDirectoryClick(event) {
  // 1. Copy Mini Button
  const copyBtn = event.target.closest(".copy-mini-btn");
  if (copyBtn) {
    copyToClipboard(copyBtn.dataset.copy, copyBtn.dataset.label);
    return;
  }

  // 2. Edit Action
  const editBtn = event.target.closest("[data-edit-id]");
  if (editBtn) {
    const contact = state.contacts.find(c => c && c.id === editBtn.dataset.editId);
    if (contact) setFormEditMode(contact);
    return;
  }

  // 3. Delete Action
  const deleteBtn = event.target.closest("[data-delete-id]");
  if (deleteBtn) {
    openDeleteModal(deleteBtn.dataset.deleteId);
    return;
  }
}

// ==========================================================================
// Delete Modal Flow
// ==========================================================================
function openDeleteModal(contactId) {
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
  renderContacts();

  showToast(`Contact "${deletedName}" was deleted`, "danger");
}

// ==========================================================================
// Data Export (CSV & JSON)
// ==========================================================================
function exportContacts() {
  if (state.contacts.length === 0) {
    showToast("No contacts to export", "danger");
    return;
  }

  // Build clean CSV
  const headers = ["Name", "Phone", "Email", "Department"];
  const rows = state.contacts.map(c => [
    `"${(c.name || "").replace(/"/g, '""')}"`,
    `"${(c.phone || "").replace(/"/g, '""')}"`,
    `"${(c.email || "").replace(/"/g, '""')}"`,
    `"${(c.category || "General").replace(/"/g, '""')}"`
  ]);

  const csvContent = "data:text/csv;charset=utf-8," + [headers.join(","), ...rows.map(e => e.join(","))].join("\n");
  const encodedUri = encodeURI(csvContent);
  const link = document.createElement("a");
  const dateStr = new Date().toISOString().split("T")[0];
  link.setAttribute("href", encodedUri);
  link.setAttribute("download", `contacts-export-${dateStr}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);

  showToast(`Exported ${state.contacts.length} contacts to CSV`, "success");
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
          showToast("No valid contacts found in JSON", "danger");
          return;
        }

        const existingIds = new Set(state.contacts.map(c => c.id));
        let addedCount = 0;
        validContacts.forEach(c => {
          if (!c.id || existingIds.has(c.id)) {
            c.id = "usr_" + Date.now().toString(36) + Math.random().toString(36).substring(2, 5);
          }
          state.contacts.unshift({
            id: c.id,
            name: String(c.name).trim(),
            phone: String(c.phone).trim(),
            email: String(c.email).trim(),
            category: c.category || "General",
            createdAt: c.createdAt || Date.now()
          });
          existingIds.add(c.id);
          addedCount++;
        });

        saveContacts();
        renderContacts();
        showToast(`Successfully imported ${addedCount} records`, "success");
      } else {
        showToast("Invalid JSON structure", "danger");
      }
    } catch (err) {
      showToast("Failed to parse JSON file", "danger");
    }
    if (elements.importFileInput) elements.importFileInput.value = "";
  };
  reader.readAsText(file);
}

// ==========================================================================
// Application Bootstrap
// ==========================================================================
function init() {
  cacheDOMElements();
  initTheme();
  initViewMode();
  loadContacts();
  setupLiveValidation();

  // Theme toggle
  if (elements.themeToggleBtn) elements.themeToggleBtn.addEventListener("click", toggleTheme);

  // View Mode switches
  if (elements.viewListBtn) elements.viewListBtn.addEventListener("click", () => applyViewMode("list"));
  if (elements.viewGridBtn) elements.viewGridBtn.addEventListener("click", () => applyViewMode("grid"));

  // Sorting
  if (elements.sortSelect) {
    elements.sortSelect.addEventListener("change", (e) => {
      state.sortBy = e.target.value;
      renderContacts();
    });
  }

  // Department filter
  if (elements.departmentFilter) {
    elements.departmentFilter.addEventListener("change", (e) => {
      state.departmentFilter = e.target.value;
      renderContacts();
    });
  }

  // Form events
  if (elements.form) elements.form.addEventListener("submit", handleFormSubmit);
  if (elements.clearFormBtn) elements.clearFormBtn.addEventListener("click", handleClearOrCancel);

  // Search events
  if (elements.searchInput) elements.searchInput.addEventListener("input", handleSearchInput);
  if (elements.searchClearBtn) elements.searchClearBtn.addEventListener("click", handleClearSearch);

  // Keyboard shortcut '/' focuses search
  document.addEventListener("keydown", (e) => {
    if (e.key === "/" && document.activeElement !== elements.searchInput && document.activeElement.tagName !== "INPUT") {
      e.preventDefault();
      if (elements.searchInput) elements.searchInput.focus();
    }
  });

  // Table directory clicks delegation
  if (elements.contactsList) elements.contactsList.addEventListener("click", handleDirectoryClick);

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
  console.log("Enterprise Contact Directory initialized.");
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", init);
} else {
  init();
}
