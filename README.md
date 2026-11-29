# Simple Contact Book (Creative Edition)

A modern, responsive, and intuitive web-based contact management application built with **HTML5**, **CSS3**, and **Vanilla JavaScript**.

---

## 🌟 Key Features

### 📋 Core Functional Features (PRD Task 5)
- **Add New Contact:** Clean form with real-time validation for Name, Phone, and Email fields, plus instant success toast notification.
- **View All Contacts:** Structured card list with dynamic colorful monogram avatars, direct `tel:` and `mailto:` links, and responsive grid layout.
- **Live Search:** Instant dynamic filtering by contact name (and phone/email), completely case-insensitive with clear button (`✕`) and empty state message.
- **Delete Contact:** Delete button on each card protected by an accessible confirmation modal dialog. Removes contact immediately from view and storage.
- **Data Persistence:** Automatic synchronization with browser `localStorage`. Includes realistic seed contacts on first load.

### 🎨 Creative Enhancements
- **★ Favorites & Quick Filter Tabs:** Star your most important contacts and switch between "All Contacts" and "★ Favorites" with dynamic counter badges.
- **✏️ Edit Contact:** Click the edit icon on any card to update contact details directly with clear mode indicator and cancel capability.
- **📋 One-Click Copy:** Convenient copy buttons next to phone numbers and email addresses with instant feedback.
- **💾 JSON Backup Export & Import:** Export your full contact list as a `.json` backup file or import existing contacts anytime.
- **✨ Ambient UI & Glassmorphism:** Ambient breathing orb animations and frosted glassmorphic card design with smooth micro-interactions.

---

## 📂 Project Structure

```text
Spro4/
├── index.html        # Semantic HTML5 application structure & modal/toast containers
├── style.css         # Modern frosted glassmorphism styles, animations, and color system
├── app.js            # Core application state, validation, favorites, export/import logic
└── README.md         # Comprehensive project documentation
```

---

## 🚀 Running the Project

### Option 1: Live Server (Port 3000)
Open [http://localhost:3000](http://localhost:3000) in your browser.

### Option 2: Direct File Open
Double click [index.html](file:///c:/Users/nares/OneDrive/Desktop/Spro4/index.html) or open it directly in Google Chrome, Microsoft Edge, or Mozilla Firefox.
