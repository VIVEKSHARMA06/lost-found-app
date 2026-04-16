/**
 * ============================================================
 * Lost & Found Portal – Main Application Script
 * ============================================================
 * Handles: fetching data from backend API, rendering items,
 * form submission, search, filtering, dark mode, modals,
 * and all UI interactions.
 * 
 * NO AUTHENTICATION — open community portal.
 * Data is stored in MongoDB via the backend API.
 * ============================================================
 */

// ===== API BASE URL =====
// Our Express server serves the API at /api/items
const API_URL = '/api/items';

// ===== THEME KEY (stored in localStorage for user preference) =====
const THEME_KEY = 'lostAndFoundTheme';


// ===== DOM ELEMENT REFERENCES =====
// We grab all the HTML elements we need to work with
const elements = {
    // Navigation
    navbar: document.getElementById('navbar'),
    navLinks: document.getElementById('nav-links'),
    navHome: document.getElementById('nav-home'),
    navAdd: document.getElementById('nav-add'),
    mobileMenuBtn: document.getElementById('mobile-menu-btn'),
    navLogo: document.getElementById('nav-logo'),

    // Theme
    themeToggle: document.getElementById('theme-toggle'),
    themeIcon: document.getElementById('theme-icon'),

    // Hero
    heroReportBtn: document.getElementById('hero-report-btn'),
    heroBrowseBtn: document.getElementById('hero-browse-btn'),
    statTotal: document.getElementById('stat-total'),
    statLost: document.getElementById('stat-lost'),
    statFound: document.getElementById('stat-found'),
    statResolved: document.getElementById('stat-resolved'),

    // Pages
    pageHome: document.getElementById('page-home'),
    pageAdd: document.getElementById('page-add'),
    heroSection: document.getElementById('hero-section'),

    // Search & Filter
    searchInput: document.getElementById('search-input'),
    searchClear: document.getElementById('search-clear'),
    filterBtns: document.querySelectorAll('.filter-btn'),

    // Items display
    itemsGrid: document.getElementById('items-grid'),
    loadingState: document.getElementById('loading-state'),
    emptyState: document.getElementById('empty-state'),
    emptyReportBtn: document.getElementById('empty-report-btn'),
    sectionTitle: document.getElementById('section-title'),
    itemCount: document.getElementById('item-count'),

    // Form
    itemForm: document.getElementById('item-form'),
    catLost: document.getElementById('cat-lost'),
    catFound: document.getElementById('cat-found'),
    itemType: document.getElementById('item-type'),
    itemTitle: document.getElementById('item-title'),
    itemDescription: document.getElementById('item-description'),
    itemLocation: document.getElementById('item-location'),
    itemUserName: document.getElementById('item-userName'),
    itemContact: document.getElementById('item-contact'),
    formResetBtn: document.getElementById('form-reset-btn'),
    formSubmitBtn: document.getElementById('form-submit-btn'),

    // Modal
    modalOverlay: document.getElementById('modal-overlay'),
    modalClose: document.getElementById('modal-close'),
    modalBadge: document.getElementById('modal-badge'),
    modalTitle: document.getElementById('modal-title'),
    modalDate: document.getElementById('modal-date'),
    modalLocation: document.getElementById('modal-location'),
    modalDescription: document.getElementById('modal-description'),
    modalContact: document.getElementById('modal-contact'),
    modalReporterName: document.getElementById('modal-reporter-name'),
    modalResolveBtn: document.getElementById('modal-resolve-btn'),
    modalDeleteBtn: document.getElementById('modal-delete-btn'),
    modalActions: document.getElementById('modal-actions'),

    // Confirm dialog
    confirmOverlay: document.getElementById('confirm-overlay'),
    confirmTitle: document.getElementById('confirm-title'),
    confirmMessage: document.getElementById('confirm-message'),
    confirmIcon: document.getElementById('confirm-icon'),
    confirmCancel: document.getElementById('confirm-cancel'),
    confirmOk: document.getElementById('confirm-ok'),

    // Toast
    toast: document.getElementById('toast')
};


// ===== APPLICATION STATE =====
// These variables track the current state of the app
let allItems = [];              // All items fetched from the server
let currentFilter = 'all';      // Active filter: 'all', 'lost', 'found', 'resolved'
let currentSearch = '';          // Current search query
let currentModalItemId = null;   // ID of the item shown in the modal
let confirmCallback = null;      // Callback for the confirm dialog


// ===== DATA FETCHING (from Backend API) =====

/**
 * Fetches all items from the backend API.
 * Called on page load and after any changes (add/delete/resolve).
 */
async function fetchItems() {
    try {
        // Show loading spinner
        elements.loadingState.classList.add('active');
        elements.itemsGrid.style.display = 'none';
        elements.emptyState.style.display = 'none';

        // Make GET request to the API
        const response = await fetch(API_URL);

        // Check if the request was successful
        if (!response.ok) {
            throw new Error('Failed to fetch items');
        }

        // Parse the JSON response
        allItems = await response.json();

        // Hide loading spinner and render items
        elements.loadingState.classList.remove('active');
        renderItems();

    } catch (error) {
        console.error('Error fetching items:', error);
        elements.loadingState.classList.remove('active');
        showToast('❌ Failed to load items. Please check your connection.', 'danger');
    }
}

/**
 * Sends a new item to the backend API.
 * @param {Object} itemData - The item data to submit
 * @returns {Object|null} The saved item, or null on error
 */
async function addItem(itemData) {
    try {
        const response = await fetch(API_URL, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(itemData)
        });

        if (!response.ok) {
            const error = await response.json();
            throw new Error(error.message || 'Failed to add item');
        }

        return await response.json();

    } catch (error) {
        console.error('Error adding item:', error);
        showToast(`❌ ${error.message}`, 'danger');
        return null;
    }
}

/**
 * Deletes an item from the backend API.
 * @param {string} id - The MongoDB _id of the item
 * @returns {boolean} True if deleted successfully
 */
async function deleteItem(id) {
    try {
        const response = await fetch(`${API_URL}/${id}`, {
            method: 'DELETE'
        });

        if (!response.ok) {
            throw new Error('Failed to delete item');
        }

        return true;

    } catch (error) {
        console.error('Error deleting item:', error);
        showToast('❌ Failed to delete item.', 'danger');
        return false;
    }
}

/**
 * Toggles the resolved status of an item.
 * @param {string} id - The MongoDB _id of the item
 * @returns {Object|null} The updated item, or null on error
 */
async function toggleResolved(id) {
    try {
        const response = await fetch(`${API_URL}/${id}/resolve`, {
            method: 'PATCH'
        });

        if (!response.ok) {
            throw new Error('Failed to update item');
        }

        return await response.json();

    } catch (error) {
        console.error('Error updating item:', error);
        showToast('❌ Failed to update item.', 'danger');
        return null;
    }
}


// ===== RENDERING =====

/**
 * Renders items to the grid, applying current search and filter.
 * Uses the locally stored `allItems` array.
 */
function renderItems() {
    let filtered = [...allItems];

    // Apply category filter
    if (currentFilter === 'lost') {
        filtered = filtered.filter(i => i.type === 'lost' && !i.resolved);
    } else if (currentFilter === 'found') {
        filtered = filtered.filter(i => i.type === 'found' && !i.resolved);
    } else if (currentFilter === 'resolved') {
        filtered = filtered.filter(i => i.resolved);
    }

    // Apply search query
    if (currentSearch.trim()) {
        const query = currentSearch.toLowerCase();
        filtered = filtered.filter(i =>
            i.title.toLowerCase().includes(query) ||
            i.description.toLowerCase().includes(query) ||
            i.location.toLowerCase().includes(query) ||
            i.userName.toLowerCase().includes(query)
        );
    }

    // Update section title
    const titles = {
        all: 'All Items',
        lost: 'Lost Items',
        found: 'Found Items',
        resolved: 'Resolved Items'
    };
    elements.sectionTitle.textContent = titles[currentFilter] || 'All Items';
    elements.itemCount.textContent = `${filtered.length} item${filtered.length !== 1 ? 's' : ''}`;

    // Toggle empty state
    if (filtered.length === 0) {
        elements.itemsGrid.style.display = 'none';
        elements.emptyState.style.display = 'block';
    } else {
        elements.itemsGrid.style.display = 'grid';
        elements.emptyState.style.display = 'none';
    }

    // Render cards with staggered animation
    elements.itemsGrid.innerHTML = filtered.map((item, index) => createCardHTML(item, index)).join('');

    // Update hero stats
    updateStats();
}

/**
 * Generates HTML for a single item card.
 * @param {Object} item - The item data from MongoDB
 * @param {number} index - Index for stagger animation
 * @returns {string} HTML string
 */
function createCardHTML(item, index) {
    const badgeClass = item.resolved ? 'badge-resolved' : (item.type === 'lost' ? 'badge-lost' : 'badge-found');
    const badgeText = item.resolved ? 'Resolved' : (item.type === 'lost' ? 'Lost' : 'Found');
    const formattedDate = formatDate(item.date);

    // Resolve/unresolve button label
    const resolveLabel = item.resolved ? 'Unresolve' : 'Resolve';
    const resolveIcon = item.resolved ? '🔄' : '✅';

    return `
        <article class="item-card ${item.resolved ? 'card-resolved' : ''}" 
                 data-id="${item._id}" 
                 onclick="openModal('${item._id}')" 
                 style="animation-delay: ${index * 0.08}s" 
                 tabindex="0" 
                 role="button" 
                 aria-label="View details for ${escapeHTML(item.title)}">
            <div class="card-header">
                <span class="card-badge ${badgeClass}">${badgeText}</span>
                <div class="card-actions">
                    <button class="card-action-btn card-resolve-btn" 
                            onclick="event.stopPropagation(); handleCardResolve('${item._id}')" 
                            title="Mark as ${resolveLabel}">
                        ${resolveIcon}
                    </button>
                    <button class="card-action-btn card-delete-btn" 
                            onclick="event.stopPropagation(); handleCardDelete('${item._id}')" 
                            title="Delete Item">
                        🗑️
                    </button>
                </div>
            </div>
            <div class="card-body">
                <h3 class="card-title">${escapeHTML(item.title)}</h3>
                <p class="card-description">${escapeHTML(item.description)}</p>
                <div class="card-meta">
                    <span class="card-meta-item">
                        <span class="meta-icon">📍</span>
                        ${escapeHTML(item.location)}
                    </span>
                    <span class="card-meta-item">
                        <span class="meta-icon">👤</span>
                        ${escapeHTML(item.userName)}
                    </span>
                    <span class="card-meta-item">
                        <span class="meta-icon">📞</span>
                        ${escapeHTML(item.contact)}
                    </span>
                </div>
            </div>
            <div class="card-footer">
                <span class="card-date">
                    <span>📅</span> ${formattedDate}
                </span>
                <span class="card-view-btn">View Details →</span>
            </div>
        </article>
    `;
}

/**
 * Updates hero section statistics from the allItems array.
 */
function updateStats() {
    const total = allItems.length;
    const lost = allItems.filter(i => i.type === 'lost' && !i.resolved).length;
    const found = allItems.filter(i => i.type === 'found' && !i.resolved).length;
    const resolved = allItems.filter(i => i.resolved).length;

    animateCounter(elements.statTotal, total);
    animateCounter(elements.statLost, lost);
    animateCounter(elements.statFound, found);
    animateCounter(elements.statResolved, resolved);
}

/**
 * Simple counter animation for stat numbers.
 * @param {HTMLElement} el - The element to animate
 * @param {number} target - Target number
 */
function animateCounter(el, target) {
    const current = parseInt(el.textContent) || 0;
    if (current === target) return;

    const duration = 500;
    const step = (target - current) / (duration / 16);
    let value = current;

    const tick = () => {
        value += step;
        if ((step > 0 && value >= target) || (step < 0 && value <= target)) {
            el.textContent = target;
            return;
        }
        el.textContent = Math.round(value);
        requestAnimationFrame(tick);
    };

    requestAnimationFrame(tick);
}


// ===== INLINE CARD ACTIONS =====

/**
 * Handles the resolve/unresolve action from a card button.
 * @param {string} id - Item ID
 */
async function handleCardResolve(id) {
    const updatedItem = await toggleResolved(id);
    if (updatedItem) {
        showToast(
            updatedItem.resolved
                ? `✅ "${updatedItem.title}" marked as resolved!`
                : `🔄 "${updatedItem.title}" marked as unresolved.`,
            updatedItem.resolved ? 'success' : 'warning'
        );
        // Refresh items from server
        await fetchItems();
    }
}

/**
 * Handles the delete action from a card button.
 * Shows custom confirmation dialog.
 * @param {string} id - Item ID
 */
function handleCardDelete(id) {
    const item = allItems.find(i => i._id === id);
    if (!item) return;

    showConfirmDialog(
        '🗑️ Delete Item',
        `Are you sure you want to delete "${item.title}"? This action cannot be undone.`,
        'Delete',
        async () => {
            const success = await deleteItem(id);
            if (success) {
                showToast(`🗑️ "${item.title}" has been deleted.`, 'danger');
                await fetchItems();
            }
        }
    );
}


// ===== MODAL =====

/**
 * Opens the detail modal for a given item ID.
 * @param {string} id - The item ID
 */
function openModal(id) {
    const item = allItems.find(i => i._id === id);
    if (!item) return;

    currentModalItemId = id;

    // Badge
    const badgeClass = item.resolved ? 'badge-resolved' : (item.type === 'lost' ? 'badge-lost' : 'badge-found');
    const badgeText = item.resolved ? 'Resolved' : (item.type === 'lost' ? 'Lost' : 'Found');
    elements.modalBadge.className = `card-badge ${badgeClass}`;
    elements.modalBadge.textContent = badgeText;

    // Details
    elements.modalTitle.textContent = item.title;
    elements.modalDate.querySelector('span:last-child').textContent = formatDate(item.date);
    elements.modalLocation.querySelector('span:last-child').textContent = item.location;
    elements.modalDescription.textContent = item.description;
    elements.modalContact.textContent = item.contact;
    elements.modalReporterName.textContent = item.userName;

    // Update resolve button text
    elements.modalResolveBtn.innerHTML = item.resolved
        ? '<span>🔄</span> Mark as Unresolved'
        : '<span>✅</span> Mark as Resolved';

    // Show modal
    elements.modalOverlay.classList.add('open');
    document.body.style.overflow = 'hidden';
}

/**
 * Closes the detail modal.
 */
function closeModal() {
    elements.modalOverlay.classList.remove('open');
    document.body.style.overflow = '';
    currentModalItemId = null;
}


// ===== CUSTOM CONFIRM DIALOG =====

/**
 * Shows a custom confirmation dialog.
 * @param {string} title - Dialog title
 * @param {string} message - Dialog message
 * @param {string} okText - Text for the confirm button
 * @param {Function} callback - Function to call on confirm
 */
function showConfirmDialog(title, message, okText, callback) {
    elements.confirmTitle.textContent = title;
    elements.confirmMessage.textContent = message;
    elements.confirmOk.textContent = okText;
    confirmCallback = callback;

    elements.confirmOverlay.classList.add('open');
    document.body.style.overflow = 'hidden';
}

/**
 * Closes the confirm dialog.
 */
function closeConfirmDialog() {
    elements.confirmOverlay.classList.remove('open');
    if (!elements.modalOverlay.classList.contains('open')) {
        document.body.style.overflow = '';
    }
    confirmCallback = null;
}


// ===== TOAST NOTIFICATIONS =====

/**
 * Shows a toast notification.
 * @param {string} message - The message to display
 * @param {string} type - Type: 'success', 'danger', 'warning'
 */
function showToast(message, type = 'success') {
    const toast = elements.toast;
    toast.textContent = message;
    toast.className = `toast toast-${type} show`;

    // Auto-hide after 3 seconds
    clearTimeout(toast._timeout);
    toast._timeout = setTimeout(() => {
        toast.classList.remove('show');
    }, 3000);
}


// ===== FORM HANDLING =====

/**
 * Validates the add-item form.
 * @returns {boolean} True if valid, false otherwise
 */
function validateForm() {
    let isValid = true;

    // Clear previous errors
    document.querySelectorAll('.form-error').forEach(el => el.textContent = '');
    document.querySelectorAll('.form-input.error').forEach(el => el.classList.remove('error'));

    // Title
    if (!elements.itemTitle.value.trim()) {
        showFieldError('title', 'Item title is required.');
        isValid = false;
    } else if (elements.itemTitle.value.trim().length < 2) {
        showFieldError('title', 'Title must be at least 2 characters.');
        isValid = false;
    }

    // Description
    if (!elements.itemDescription.value.trim()) {
        showFieldError('description', 'Description is required.');
        isValid = false;
    } else if (elements.itemDescription.value.trim().length < 10) {
        showFieldError('description', 'Description must be at least 10 characters.');
        isValid = false;
    }

    // Location
    if (!elements.itemLocation.value.trim()) {
        showFieldError('location', 'Location is required.');
        isValid = false;
    }

    // User Name
    if (!elements.itemUserName.value.trim()) {
        showFieldError('userName', 'Your name is required.');
        isValid = false;
    }

    // Contact
    if (!elements.itemContact.value.trim()) {
        showFieldError('contact', 'Contact information is required.');
        isValid = false;
    }

    return isValid;
}

/**
 * Shows a validation error on a specific field.
 * @param {string} field - Field name (matches the id suffix)
 * @param {string} message - Error message
 */
function showFieldError(field, message) {
    const errorEl = document.getElementById(`error-${field}`);
    const inputEl = document.getElementById(`item-${field}`);
    if (errorEl) errorEl.textContent = message;
    if (inputEl) inputEl.classList.add('error');
}

/**
 * Handles form submission — sends data to the backend API.
 * @param {Event} e - Submit event
 */
async function handleFormSubmit(e) {
    e.preventDefault();

    // Validate the form
    if (!validateForm()) {
        showToast('Please fix the errors in the form.', 'danger');
        return;
    }

    // Disable submit button to prevent double-clicks
    elements.formSubmitBtn.disabled = true;
    elements.formSubmitBtn.innerHTML = '<span>⏳</span> Submitting...';

    // Build item object from form data
    const itemData = {
        title: elements.itemTitle.value.trim(),
        description: elements.itemDescription.value.trim(),
        location: elements.itemLocation.value.trim(),
        type: elements.itemType.value,
        userName: elements.itemUserName.value.trim(),
        contact: elements.itemContact.value.trim()
    };

    // Send to the backend
    const savedItem = await addItem(itemData);

    // Re-enable submit button
    elements.formSubmitBtn.disabled = false;
    elements.formSubmitBtn.innerHTML = '<span>📤</span> Submit Report';

    if (savedItem) {
        // Reset form
        resetForm();

        // Show success notification
        showToast(`🎉 Item "${savedItem.title}" has been reported successfully!`, 'success');

        // Navigate to home page to see the new item
        navigateTo('home');
    }
}

/**
 * Resets the form to initial state.
 */
function resetForm() {
    elements.itemForm.reset();
    elements.itemType.value = 'lost';

    // Reset category buttons
    elements.catLost.classList.add('active');
    elements.catFound.classList.remove('active');

    // Clear errors
    document.querySelectorAll('.form-error').forEach(el => el.textContent = '');
    document.querySelectorAll('.form-input.error').forEach(el => el.classList.remove('error'));
}


// ===== NAVIGATION =====

/**
 * Switches between pages (home / add).
 * @param {string} page - Page name ('home' or 'add')
 */
function navigateTo(page) {
    const pageElements = {
        'home': elements.pageHome,
        'add': elements.pageAdd
    };

    // Hide all pages
    Object.values(pageElements).forEach(el => {
        if (el) el.classList.remove('active');
    });

    // Show target page
    if (pageElements[page]) {
        pageElements[page].classList.add('active');
    }

    // Hero visibility – only on home
    elements.heroSection.style.display = page === 'home' ? 'flex' : 'none';

    // Update nav links active state
    elements.navHome.classList.toggle('active', page === 'home');
    elements.navAdd.classList.toggle('active', page === 'add');

    // Close mobile menu
    elements.navLinks.classList.remove('open');
    elements.mobileMenuBtn.classList.remove('open');

    // Scroll to top
    window.scrollTo({ top: 0, behavior: 'smooth' });

    // Refresh items when going to home
    if (page === 'home') {
        fetchItems();
    }
}


// ===== THEME MANAGEMENT =====

/**
 * Toggles between light and dark mode.
 */
function toggleTheme() {
    const html = document.documentElement;
    const currentTheme = html.getAttribute('data-theme');
    const newTheme = currentTheme === 'dark' ? 'light' : 'dark';

    html.setAttribute('data-theme', newTheme);
    localStorage.setItem(THEME_KEY, newTheme);

    elements.themeIcon.textContent = newTheme === 'dark' ? '☀️' : '🌙';
}

/**
 * Loads saved theme preference from localStorage.
 */
function loadTheme() {
    const savedTheme = localStorage.getItem(THEME_KEY);
    if (savedTheme) {
        document.documentElement.setAttribute('data-theme', savedTheme);
        elements.themeIcon.textContent = savedTheme === 'dark' ? '☀️' : '🌙';
    }
}


// ===== UTILITY FUNCTIONS =====

/**
 * Formats a date string into a readable format.
 * @param {string} dateStr - ISO date string from MongoDB
 * @returns {string} Formatted date
 */
function formatDate(dateStr) {
    if (!dateStr) return 'Unknown date';
    const options = { year: 'numeric', month: 'short', day: 'numeric' };
    try {
        return new Date(dateStr).toLocaleDateString('en-US', options);
    } catch {
        return dateStr;
    }
}

/**
 * Escapes HTML special characters to prevent XSS.
 * @param {string} str - Input string
 * @returns {string} Escaped string
 */
function escapeHTML(str) {
    if (!str) return '';
    const div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
}


// ===== EVENT LISTENERS =====

/**
 * Sets up all event listeners for the application.
 */
function initEventListeners() {

    // --- Navigation ---
    elements.navHome.addEventListener('click', (e) => {
        e.preventDefault();
        navigateTo('home');
    });

    elements.navAdd.addEventListener('click', (e) => {
        e.preventDefault();
        navigateTo('add');
    });

    elements.navLogo.addEventListener('click', (e) => {
        e.preventDefault();
        navigateTo('home');
    });

    elements.mobileMenuBtn.addEventListener('click', () => {
        elements.navLinks.classList.toggle('open');
        elements.mobileMenuBtn.classList.toggle('open');
    });

    // --- Hero buttons ---
    elements.heroReportBtn.addEventListener('click', () => navigateTo('add'));
    elements.heroBrowseBtn.addEventListener('click', () => {
        document.getElementById('toolbar').scrollIntoView({ behavior: 'smooth' });
    });
    elements.emptyReportBtn.addEventListener('click', () => navigateTo('add'));

    // --- Theme toggle ---
    elements.themeToggle.addEventListener('click', toggleTheme);

    // --- Search ---
    elements.searchInput.addEventListener('input', (e) => {
        currentSearch = e.target.value;
        elements.searchClear.classList.toggle('visible', currentSearch.length > 0);
        renderItems();
    });

    elements.searchClear.addEventListener('click', () => {
        elements.searchInput.value = '';
        currentSearch = '';
        elements.searchClear.classList.remove('visible');
        renderItems();
    });

    // --- Filters ---
    elements.filterBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            elements.filterBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            currentFilter = btn.dataset.filter;
            renderItems();
        });
    });

    // --- Category toggle in form ---
    elements.catLost.addEventListener('click', () => {
        elements.catLost.classList.add('active');
        elements.catFound.classList.remove('active');
        elements.itemType.value = 'lost';
    });

    elements.catFound.addEventListener('click', () => {
        elements.catFound.classList.add('active');
        elements.catLost.classList.remove('active');
        elements.itemType.value = 'found';
    });

    // --- Form ---
    elements.itemForm.addEventListener('submit', handleFormSubmit);
    elements.formResetBtn.addEventListener('click', resetForm);

    // --- Modal ---
    elements.modalClose.addEventListener('click', closeModal);
    elements.modalOverlay.addEventListener('click', (e) => {
        if (e.target === elements.modalOverlay) closeModal();
    });

    // Resolve button in modal
    elements.modalResolveBtn.addEventListener('click', async () => {
        if (!currentModalItemId) return;
        const updatedItem = await toggleResolved(currentModalItemId);
        if (updatedItem) {
            showToast(
                updatedItem.resolved
                    ? `✅ "${updatedItem.title}" marked as resolved!`
                    : `🔄 "${updatedItem.title}" marked as unresolved.`,
                updatedItem.resolved ? 'success' : 'warning'
            );
            closeModal();
            await fetchItems();
        }
    });

    // Delete button in modal
    elements.modalDeleteBtn.addEventListener('click', () => {
        if (!currentModalItemId) return;
        const item = allItems.find(i => i._id === currentModalItemId);
        if (!item) return;

        showConfirmDialog(
            '🗑️ Delete Item',
            `Are you sure you want to delete "${item.title}"? This action cannot be undone.`,
            'Delete',
            async () => {
                const success = await deleteItem(currentModalItemId);
                if (success) {
                    showToast(`🗑️ "${item.title}" has been deleted.`, 'danger');
                    closeModal();
                    await fetchItems();
                }
            }
        );
    });

    // --- Confirm Dialog ---
    elements.confirmCancel.addEventListener('click', closeConfirmDialog);
    elements.confirmOk.addEventListener('click', () => {
        if (confirmCallback) confirmCallback();
        closeConfirmDialog();
    });
    elements.confirmOverlay.addEventListener('click', (e) => {
        if (e.target === elements.confirmOverlay) closeConfirmDialog();
    });

    // --- Keyboard support ---
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            if (elements.confirmOverlay.classList.contains('open')) {
                closeConfirmDialog();
            } else if (elements.modalOverlay.classList.contains('open')) {
                closeModal();
            }
        }
    });

    // Keyboard click on cards
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' && e.target.classList.contains('item-card')) {
            e.target.click();
        }
    });

    // --- Navbar scroll effect ---
    window.addEventListener('scroll', () => {
        elements.navbar.classList.toggle('scrolled', window.scrollY > 10);
    });

    // --- Remove input error on typing ---
    const formInputs = [
        elements.itemTitle,
        elements.itemDescription,
        elements.itemLocation,
        elements.itemUserName,
        elements.itemContact
    ];
    formInputs.forEach(input => {
        if (input) {
            input.addEventListener('input', () => {
                input.classList.remove('error');
                const fieldName = input.id.replace('item-', '');
                const errorEl = document.getElementById(`error-${fieldName}`);
                if (errorEl) errorEl.textContent = '';
            });
        }
    });
}


// ===== INITIALIZATION =====

/**
 * Initializes the application on page load.
 */
function init() {
    loadTheme();              // Load saved theme preference
    initEventListeners();     // Set up all event listeners
    fetchItems();             // Fetch items from the backend

    console.log('%c🔍 Lost & Found Portal initialized!', 'color: #6C5CE7; font-size: 14px; font-weight: bold;');
    console.log('%c📡 Connected to backend API', 'color: #00B894; font-size: 12px;');
}

// Start the app when DOM is ready
document.addEventListener('DOMContentLoaded', init);
