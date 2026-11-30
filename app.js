/**
 * Simple Contact Book Application (Creative Edition)
 * Pure Vanilla JavaScript implementation adhering to PRD Task 5 specifications
 * with creative enhancements: Favorites, Edit Mode, Copy to Clipboard, and JSON Import/Export.
 */

// ==========================================================================
// Initial Seed Data (Used on first load if localStorage is empty)
// ==========================================================================
const DEFAULT_CONTACTS = [
  {
    id: "cnt_1",
    name: "Alex Johnson",
    phone: "+1 (555) 234-5678",
    email: "alex.johnson@example.com",
    favorite: true,
    createdAt: Date.now() - 3600000 * 5
  },
  {
    id: "cnt_2",
    name: "Maya Patel",
    phone: "+1 (555) 876-5432",
    email: "maya.patel@example.com",
    favorite: false,
    createdAt: Date.now() - 3600000 * 3
  },
  {
    id: "cnt_3",
    name: "Liam O'Connor",
    phone: "+1 (555) 456-7890",
    email: "liam.oconnor@example.com",
    favorite: true,
    createdAt: Date.now() - 3600000 * 1
  }
];

const STORAGE_KEY = "simple_contact_book_data_v1";

// ==========================================================================
// Application State
// ==========================================================================
const state = {
  contacts: [],
  searchQuery: "",
  activeTab: "all", // "all" | "favorites"
  editingContactId: null,
  contactToDelete: null
};

// ==========================================================================
// DOM Elements Map
// ==========================================================================
let elements = {};

function cacheDOMElements() {
  elements = {
    // Form elements
    form: document.getElementById("contactForm"),
    editContactId: document.getElementById("editContactId"),
    formCardTitle: document.getElementById("formCardTitle"),
    formModeHint: document.getElementById("formModeHint"),
    nameInput: document.getElementById("contactName"),
    phoneInput: document.getElementById("contactPhone"),
    emailInput: document.getElementById("contactEmail"),
    favoriteInput: document.getElementById("contactFavorite"),
    nameGroup: document.getElementById("nameGroup"),
    phoneGroup: document.getElementById("phoneGroup"),
    emailGroup: document.getElementById("emailGroup"),
    nameError: document.getElementById("nameError"),
    phoneError: document.getElementById("phoneError"),
    emailError: document.getElementById("emailError"),
    clearFormBtn: document.getElementById("clearFormBtn"),
    addContactBtn: document.getElementById("addContactBtn"),
    submitBtnText: document.getElementById("submitBtnText"),

    // Search, Tabs & List elements
    tabAll: document.getElementById("tabAll"),
    tabFavorites: document.getElementById("tabFavorites"),
    tabCountAll: document.getElementById("tabCountAll"),
    tabCountFavorites: document.getElementById("tabCountFavorites"),
    searchInput: document.getElementById("searchInput"),
    searchClearBtn: document.getElementById("searchClearBtn"),
    contactsList: document.getElementById("contactsList"),
    totalContactsBadge: document.getElementById("totalContactsBadge"),
    favoriteContactsBadge: document.getElementById("favoriteContactsBadge"),
    filteredCountText: document.getElementById("filteredCountText"),

    // Export / Import
    exportBtn: document.getElementById("exportBtn"),
    importBtn: document.getElementById("importBtn"),
    importFileInput: document.getElementById("importFileInput"),

    // Modal elements
    deleteModal: document.getElementById("deleteModal"),
    deleteTargetName: document.getElementById("deleteTargetName"),
    cancelDeleteBtn: document.getElementById("cancelDeleteBtn"),
    confirmDeleteBtn: document.getElementById("confirmDeleteBtn"),

    // Toast container
    toastContainer: document.getElementById("toastContainer")
  };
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
        // Sanitize every item to ensure no crashes
        state.contacts = parsed
          .filter(c => c && typeof c === "object")
          .map(c => ({
            id: c.id || "cnt_" + Date.now().toString(36) + Math.random().toString(36).substring(2, 6),
            name: typeof c.name === "string" ? c.name : "Unnamed Contact",
            phone: typeof c.phone === "string" ? c.phone : "",
            email: typeof c.email === "string" ? c.email : "",
            favorite: Boolean(c.favorite),
            createdAt: c.createdAt || Date.now()
          }));
        return;
      }
    }
  } catch (error) {
    console.warn("Could not read localStorage, resetting to defaults:", error);
  }

  // Fallback to default sample contacts
  state.contacts = [...DEFAULT_CONTACTS];
  saveContacts();
}

function saveContacts() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state.contacts));
  } catch (error) {
    console.error("Failed to save to localStorage:", error);
    showToast("Warning: Could not save contacts to local storage", "danger");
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
  const index = Math.abs(hash) % AVATAR_PALETTES.length;
  return AVATAR_PALETTES[index];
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
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(text).then(() => {
      showToast(`${label} copied to clipboard!`, "info");
    }).catch(() => {
      fallbackCopy(text, label);
    });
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

// ==========================================================================
// Validation Logic
// ==========================================================================
function validateName(value) {
  const trimmed = (value || "").trim();
  if (!trimmed) {
    return "Name is required.";
  }
  if (trimmed.length < 2) {
    return "Name must be at least 2 characters long.";
  }
  if (trimmed.length > 60) {
    return "Name cannot exceed 60 characters.";
  }
  const nameRegex = /^[a-zA-ZÀ-ÿ\s'-]+$/;
  if (!nameRegex.test(trimmed)) {
    return "Name should only contain letters, spaces, hyphens, or apostrophes.";
  }
  return null;
}

function validatePhone(value) {
  const trimmed = (value || "").trim();
  if (!trimmed) {
    return "Phone number is required.";
  }
  const rawDigits = trimmed.replace(/\D/g, "");
  if (rawDigits.length < 7) {
    return "Phone number must contain at least 7 digits.";
  }
  if (rawDigits.length > 16) {
    return "Phone number cannot exceed 16 digits.";
  }
  const phoneRegex = /^[+]?[(]?[0-9]{1,4}[)]?[-\s./0-9]*$/;
  if (!phoneRegex.test(trimmed)) {
    return "Please enter a valid phone number (e.g. +1 555-123-4567).";
  }
  return null;
}

function validateEmail(value) {
  const trimmed = (value || "").trim();
  if (!trimmed) {
    return "Email address is required.";
  }
  if (trimmed.length > 80) {
    return "Email address cannot exceed 80 characters.";
  }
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
        const err = validateName(elements.nameInput.value);
        setFieldError(elements.nameGroup, elements.nameError, err);
      }
    });
  }

  if (elements.phoneInput) {
    elements.phoneInput.addEventListener("input", () => {
      if (elements.phoneGroup && elements.phoneGroup.classList.contains("has-error")) {
        const err = validatePhone(elements.phoneInput.value);
        setFieldError(elements.phoneGroup, elements.phoneError, err);
      }
    });
  }

  if (elements.emailInput) {
    elements.emailInput.addEventListener("input", () => {
      if (elements.emailGroup && elements.emailGroup.classList.contains("has-error")) {
        const err = validateEmail(elements.emailInput.value);
        setFieldError(elements.emailGroup, elements.emailError, err);
      }
    });
  }
}

// ==========================================================================
// Rendering Logic
// ==========================================================================
function renderContacts() {
  if (!elements.contactsList) return;

  const query = (state.searchQuery || "").trim().toLowerCase();

  // Compute stats
  const totalCount = state.contacts.length;
  const favCount = state.contacts.filter(c => c && c.favorite).length;

  if (elements.totalContactsBadge) {
    elements.totalContactsBadge.textContent = `${totalCount} ${totalCount === 1 ? "Contact" : "Contacts"}`;
  }
  if (elements.favoriteContactsBadge) {
    elements.favoriteContactsBadge.textContent = `★ ${favCount} ${favCount === 1 ? "Favorite" : "Favorites"}`;
  }
  if (elements.tabCountAll) {
    elements.tabCountAll.textContent = totalCount;
  }
  if (elements.tabCountFavorites) {
    elements.tabCountFavorites.textContent = favCount;
  }

  // Filter by active tab (All or Favorites)
  let list = state.contacts;
  if (state.activeTab === "favorites") {
    list = list.filter(c => c && c.favorite);
  }

  // Filter by query (case-insensitive)
  const filteredContacts = list.filter(contact => {
    if (!contact) return false;
    if (!query) return true;
    const nameStr = (contact.name || "").toLowerCase();
    const phoneStr = (contact.phone || "").toLowerCase();
    const emailStr = (contact.email || "").toLowerCase();
    return nameStr.includes(query) || phoneStr.includes(query) || emailStr.includes(query);
  });

  // Update status counter text
  if (elements.filteredCountText) {
    if (query) {
      elements.filteredCountText.textContent = `Showing ${filteredContacts.length} of ${list.length} matching "${escapeHtml(state.searchQuery)}"`;
    } else {
      elements.filteredCountText.textContent = `Showing ${filteredContacts.length} ${filteredContacts.length === 1 ? "contact" : "contacts"}`;
    }
  }

  // Clear list
  elements.contactsList.innerHTML = "";

  // Case 1: No contacts at all in the active view
  if (list.length === 0) {
    if (state.activeTab === "favorites") {
      elements.contactsList.innerHTML = `
        <div class="empty-state">
          <div class="empty-state-icon">
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#f59e0b" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon>
            </svg>
          </div>
          <h4 class="empty-state-title">No Favorite Contacts Yet</h4>
          <p class="empty-state-desc">Click the star (★) icon on any contact to mark them as a favorite for quick access!</p>
        </div>
      `;
    } else {
      elements.contactsList.innerHTML = `
        <div class="empty-state">
          <div class="empty-state-icon">
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path>
              <circle cx="9" cy="7" r="4"></circle>
              <line x1="23" y1="11" x2="17" y2="11"></line>
            </svg>
          </div>
          <h4 class="empty-state-title">No Contacts Available</h4>
          <p class="empty-state-desc">Your contact book is currently empty. Add your first contact using the form on the left!</p>
        </div>
      `;
    }
    return;
  }

  // Case 2: Contacts exist, but search query yielded no results
  if (filteredContacts.length === 0) {
    elements.contactsList.innerHTML = `
      <div class="empty-state">
        <div class="empty-state-icon">
          <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <circle cx="11" cy="11" r="8"></circle>
            <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
            <line x1="8" y1="11" x2="14" y2="11"></line>
          </svg>
        </div>
        <h4 class="empty-state-title">No contacts found</h4>
        <p class="empty-state-desc">No contacts matched your search for "<strong>${escapeHtml(state.searchQuery)}</strong>". Try checking the spelling or clear the search.</p>
      </div>
    `;
    return;
  }

  // Case 3: Display matching contacts
  const fragment = document.createDocumentFragment();

  filteredContacts.forEach(contact => {
    const item = document.createElement("div");
    item.className = `contact-item ${contact.favorite ? "is-favorite" : ""}`;
    item.dataset.id = contact.id;

    const initials = getInitials(contact.name);
    const avatarBg = getAvatarBackground(contact.name);
    const safeName = escapeHtml(contact.name);
    const safePhone = escapeHtml(contact.phone);
    const safeEmail = escapeHtml(contact.email);

    item.innerHTML = `
      <div class="contact-main">
        <div class="avatar-wrapper">
          <div class="contact-avatar" style="background: ${avatarBg};" title="${safeName}">
            ${initials}
          </div>
          ${contact.favorite ? `<span class="avatar-favorite-badge" title="Favorite">★</span>` : ""}
        </div>
        <div class="contact-info">
          <div class="contact-name-row">
            <h3 class="contact-name" title="${safeName}">${safeName}</h3>
          </div>
          <div class="contact-details">
            <div class="contact-detail-row">
              <a href="tel:${safePhone.replace(/\s+/g, "")}" class="contact-detail-link" title="Call ${safeName}">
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
            <div class="contact-detail-row">
              <a href="mailto:${safeEmail}" class="contact-detail-link" title="Email ${safeName}">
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
        </div>
      </div>
      <div class="contact-actions">
        <!-- Star / Favorite Toggle -->
        <button
          type="button"
          class="btn-action-icon btn-star-contact ${contact.favorite ? "active" : ""}"
          data-id="${contact.id}"
          title="${contact.favorite ? "Remove from favorites" : "Add to favorites"}"
          aria-label="${contact.favorite ? "Remove from favorites" : "Add to favorites"}"
        >
          <svg width="17" height="17" viewBox="0 0 24 24" fill="${contact.favorite ? "#f59e0b" : "none"}" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon>
          </svg>
        </button>

        <!-- Edit Contact Button -->
        <button
          type="button"
          class="btn-action-icon btn-edit-contact"
          data-id="${contact.id}"
          title="Edit contact details"
          aria-label="Edit contact ${safeName}"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
            <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
          </svg>
        </button>

        <!-- Delete Contact Button -->
        <button
          type="button"
          class="btn-action-icon btn-delete-contact"
          data-id="${contact.id}"
          aria-label="Delete contact ${safeName}"
          title="Delete contact"
        >
          <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <polyline points="3 6 5 6 21 6"></polyline>
            <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
            <line x1="10" y1="11" x2="10" y2="17"></line>
            <line x1="14" y1="11" x2="14" y2="17"></line>
          </svg>
        </button>
      </div>
    `;

    fragment.appendChild(item);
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
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
        <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path>
        <polyline points="22 4 12 14.01 9 11.01"></polyline>
      </svg>
    `;
  } else if (type === "danger") {
    iconSvg = `
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
        <circle cx="12" cy="12" r="10"></circle>
        <line x1="15" y1="9" x2="9" y2="15"></line>
        <line x1="9" y1="9" x2="15" y2="15"></line>
      </svg>
    `;
  } else {
    iconSvg = `
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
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
    toast.addEventListener("transitionend", () => {
      toast.remove();
    });
  }, 3200);
}

// ==========================================================================
// Add / Edit Contact Flow
// ==========================================================================
function setFormEditMode(contact) {
  state.editingContactId = contact.id;
  elements.editContactId.value = contact.id;
  elements.nameInput.value = contact.name || "";
  elements.phoneInput.value = contact.phone || "";
  elements.emailInput.value = contact.email || "";
  elements.favoriteInput.checked = Boolean(contact.favorite);

  elements.formCardTitle.textContent = "Edit Contact";
  elements.formModeHint.textContent = "Updating contact details";
  elements.submitBtnText.textContent = "Update Contact";
  elements.clearFormBtn.textContent = "Cancel";

  clearValidationErrors();
  elements.nameInput.focus();

  // Smooth scroll into view
  if (elements.form) {
    elements.form.scrollIntoView({ behavior: "smooth", block: "start" });
  }
}

function resetFormToAddMode() {
  state.editingContactId = null;
  if (elements.editContactId) elements.editContactId.value = "";
  if (elements.form) elements.form.reset();
  if (elements.favoriteInput) elements.favoriteInput.checked = false;

  if (elements.formCardTitle) elements.formCardTitle.textContent = "Add New Contact";
  if (elements.formModeHint) elements.formModeHint.textContent = "All fields required";
  if (elements.submitBtnText) elements.submitBtnText.textContent = "Add Contact";
  if (elements.clearFormBtn) elements.clearFormBtn.textContent = "Clear";

  clearValidationErrors();
}

function handleFormSubmit(event) {
  event.preventDefault();

  const nameVal = elements.nameInput.value;
  const phoneVal = elements.phoneInput.value;
  const emailVal = elements.emailInput.value;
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
    const contactIndex = state.contacts.findIndex(c => c && c.id === state.editingContactId);
    if (contactIndex !== -1) {
      state.contacts[contactIndex] = {
        ...state.contacts[contactIndex],
        name: nameVal.trim(),
        phone: phoneVal.trim(),
        email: emailVal.trim(),
        favorite: isFavorite
      };
      saveContacts();
      showToast(`Contact "${nameVal.trim()}" updated successfully!`, "success");
    }
  } else {
    // Add brand new contact
    const newContact = {
      id: "cnt_" + Date.now().toString(36) + Math.random().toString(36).substring(2, 6),
      name: nameVal.trim(),
      phone: phoneVal.trim(),
      email: emailVal.trim(),
      favorite: isFavorite,
      createdAt: Date.now()
    };
    state.contacts.unshift(newContact);
    saveContacts();
    showToast(`Contact "${newContact.name}" added successfully!`, "success");
  }

  resetFormToAddMode();
  renderContacts();
}

function handleClearOrCancel() {
  resetFormToAddMode();
  if (elements.nameInput) elements.nameInput.focus();
}

// ==========================================================================
// Tabs & Search Functionality
// ==========================================================================
function handleTabSwitch(tabName) {
  state.activeTab = tabName;
  if (tabName === "all") {
    if (elements.tabAll) elements.tabAll.classList.add("active");
    if (elements.tabFavorites) elements.tabFavorites.classList.remove("active");
  } else {
    if (elements.tabFavorites) elements.tabFavorites.classList.add("active");
    if (elements.tabAll) elements.tabAll.classList.remove("active");
  }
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
  if (elements.searchInput) elements.searchInput.value = "";
  state.searchQuery = "";
  const searchBox = elements.searchInput ? elements.searchInput.closest(".search-box") : null;
  if (searchBox) searchBox.classList.remove("has-query");
  if (elements.searchInput) elements.searchInput.focus();
  renderContacts();
}

// ==========================================================================
// Card Actions: Favorite, Edit, Delete, Copy
// ==========================================================================
function toggleFavorite(contactId) {
  const contact = state.contacts.find(c => c && c.id === contactId);
  if (!contact) return;

  contact.favorite = !contact.favorite;
  saveContacts();
  renderContacts();

  showToast(
    contact.favorite
      ? `"${contact.name}" marked as favorite ★`
      : `"${contact.name}" removed from favorites`,
    "info"
  );
}

function handleContactListClick(event) {
  // 1. Copy button
  const copyBtn = event.target.closest(".btn-mini-copy");
  if (copyBtn) {
    const text = copyBtn.dataset.copy;
    const label = copyBtn.dataset.label;
    copyToClipboard(text, label);
    return;
  }

  // 2. Favorite button
  const starBtn = event.target.closest(".btn-star-contact");
  if (starBtn) {
    toggleFavorite(starBtn.dataset.id);
    return;
  }

  // 3. Edit button
  const editBtn = event.target.closest(".btn-edit-contact");
  if (editBtn) {
    const contact = state.contacts.find(c => c && c.id === editBtn.dataset.id);
    if (contact) {
      setFormEditMode(contact);
    }
    return;
  }

  // 4. Delete button
  const deleteBtn = event.target.closest(".btn-delete-contact");
  if (deleteBtn) {
    openDeleteModal(deleteBtn.dataset.id);
    return;
  }
}

// ==========================================================================
// Delete Confirmation Modal Flow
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

  // If currently editing this contact, reset form
  if (state.editingContactId === targetId) {
    resetFormToAddMode();
  }

  closeDeleteModal();
  renderContacts();

  showToast(`Contact "${deletedName}" has been deleted.`, "danger");
}

// ==========================================================================
// Backup Import & Export Operations
// ==========================================================================
function exportContacts() {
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

  showToast("Contacts exported successfully!", "success");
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
          showToast("No valid contacts found in file.", "danger");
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
            favorite: Boolean(c.favorite),
            createdAt: c.createdAt || Date.now()
          });
          existingIds.add(c.id);
          addedCount++;
        });

        saveContacts();
        renderContacts();
        showToast(`Successfully imported ${addedCount} contacts!`, "success");
      } else {
        showToast("Invalid JSON structure in file.", "danger");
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
  try {
    cacheDOMElements();
    loadContacts();
    setupLiveValidation();

    // Form events
    if (elements.form) elements.form.addEventListener("submit", handleFormSubmit);
    if (elements.clearFormBtn) elements.clearFormBtn.addEventListener("click", handleClearOrCancel);

    // Tabs
    if (elements.tabAll) elements.tabAll.addEventListener("click", () => handleTabSwitch("all"));
    if (elements.tabFavorites) elements.tabFavorites.addEventListener("click", () => handleTabSwitch("favorites"));

    // Search
    if (elements.searchInput) elements.searchInput.addEventListener("input", handleSearchInput);
    if (elements.searchClearBtn) elements.searchClearBtn.addEventListener("click", handleClearSearch);

    // Contact list delegation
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
    console.log("Contact Book initialized successfully.");
  } catch (err) {
    console.error("Initialization error:", err);
  }
}

// Ensure execution whether DOM is already loaded or still loading
if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", init);
} else {
  init();
}
