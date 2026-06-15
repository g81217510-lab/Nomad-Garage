// ========================================
// نظام إدارة قطع غيار الورشة - JavaScript
// ========================================

let parts = [];
let nextId = 1;
const STORAGE_KEY = 'workshop_parts';
const ADMIN_PASSWORD = 'Aa12344321';

let currentView = 'buyer';
let buyerPriceType = 'citizen';
let isAdminAuthed = false;
let buyerSearchTerm = '';
let adminSearchTerm = '';
let adminCategory = 'all';

const buyerTab = document.getElementById('buyerTab');
const adminTab = document.getElementById('adminTab');
const buyerView = document.getElementById('buyerView');
const adminView = document.getElementById('adminView');

const buyerCitizenBtn = document.getElementById('buyerCitizenBtn');
const buyerMilitaryBtn = document.getElementById('buyerMilitaryBtn');

const buyerSearchInput = document.getElementById('buyerSearchInput');
const buyerPartsGrid = document.getElementById('buyerPartsGrid');
const buyerEmptyState = document.getElementById('buyerEmptyState');

const adminLogin = document.getElementById('adminLogin');
const adminAuthed = document.getElementById('adminAuthed');
const adminPasswordInput = document.getElementById('adminPassword');
const showAdminPassword = document.getElementById('showAdminPassword');
const adminLoginBtn = document.getElementById('adminLoginBtn');

const partCategorySelect = document.getElementById('partCategory');
const partNameInput = document.getElementById('partName');
const citizenPriceInput = document.getElementById('citizenPrice');
const militaryPriceInput = document.getElementById('militaryPrice');
const addBtn = document.getElementById('addBtn');
const adminSearchInput = document.getElementById('adminSearchInput');
const adminCategoryFilter = document.getElementById('adminCategoryFilter');
const adminPartsGrid = document.getElementById('adminPartsGrid');
const adminEmptyState = document.getElementById('adminEmptyState');

const totalCountEl = document.getElementById('totalCount');
const totalCitizenPriceEl = document.getElementById('totalCitizenPrice');
const totalMilitaryPriceEl = document.getElementById('totalMilitaryPrice');

const toast = document.getElementById('toast');
const toastMessage = document.getElementById('toastMessage');

const introOverlay = document.getElementById('introOverlay');
const introLogo = document.getElementById('introLogo');
const introFallback = document.getElementById('introFallback');
const introBuyerBtn = document.getElementById('introBuyerBtn');
const introAdminBtn = document.getElementById('introAdminBtn');

// ========================================
// الدوال المساعدة
// ========================================

// تحميل البيانات من LocalStorage
function loadFromStorage() {
    try {
        const stored = localStorage.getItem(STORAGE_KEY);
        if (stored) {
            const data = JSON.parse(stored);
            parts = data.parts || [];
            nextId = data.nextId || 1;
        }
    } catch (e) {
        console.error('خطأ في تحميل البيانات:', e);
        parts = [];
        nextId = 1;
    }
}

// حفظ البيانات في LocalStorage
function saveToStorage() {
    try {
        const data = { parts, nextId };
        localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch (e) {
        console.error('خطأ في حفظ البيانات:', e);
    }
}

function seedDefaultParts() {
    const defaultParts = [
        { category: 'بدي', name: 'تظليل الزجاج (كامل)', militaryPrice: 1100, citizenPrice: 1500 },
        { category: 'بدي', name: 'صبغ المركبة (لون أساسي)', militaryPrice: 1000, citizenPrice: 2000 },
        { category: 'الاكزوز', name: 'القزوز', militaryPrice: 3500, citizenPrice: 3500 },
        { category: 'الكفرات', name: 'تغيير الجنوط', militaryPrice: 6500, citizenPrice: 7200 },
        { category: 'بدي', name: 'أنوار الزينون (Xenon)', militaryPrice: 1800, citizenPrice: 2000 },
        { category: 'بدي', name: 'إضاءة النيون (Neon Underglow)', militaryPrice: 1800, citizenPrice: 2000 },
        { category: 'بدي', name: 'تغيير اللوحة (Custom Plate)', militaryPrice: 650, citizenPrice: 750 },
        { category: 'المكينه', name: 'تعديل المحرك (Engine)', militaryPrice: 8000, citizenPrice: 10000 },
        { category: 'المكينه', name: 'الفرامل (Brakes)', militaryPrice: 7500, citizenPrice: 8500 },
        { category: 'القير', name: 'الفير (Transmission)', militaryPrice: 8000, citizenPrice: 9000 },
        { category: 'المركبه', name: 'المساعدات (Suspension)', militaryPrice: 8000, citizenPrice: 10500 },
        { category: 'المكينه', name: 'التيربو (Turbo)', militaryPrice: 8000, citizenPrice: 9500 },
        { category: 'بدي', name: 'البوري (Horn)', militaryPrice: 1500, citizenPrice: 1500 },
        { category: 'بدي', name: 'Full Tune Package - باقة التعديل الكامل', militaryPrice: 39500, citizenPrice: 47500 }
    ];

    const existingNames = new Set(parts.map(p => (p.name || '').trim()));
    let added = 0;

    defaultParts.forEach((p) => {
        const nameKey = (p.name || '').trim();
        if (existingNames.has(nameKey)) return;
        existingNames.add(nameKey);
        parts.push({ id: nextId++, ...p });
        added += 1;
    });

    if (added > 0) saveToStorage();
}

// إظهار رسالة Toast
function showToast(message, isError = false) {
    toastMessage.textContent = message;
    toast.classList.toggle('error', isError);
    toast.classList.add('show');
    
    setTimeout(() => {
        toast.classList.remove('show');
    }, 3000);
}

function getCategoryIcon(category) {
    const c = (category || '').trim();
    if (c === 'بدي') return 'fa-car-side';
    if (c === 'المركبه') return 'fa-car';
    if (c === 'المكينه') return 'fa-gears';
    if (c === 'الاكزوز') return 'fa-wind';
    if (c === 'الكفرات') return 'fa-circle';
    if (c === 'القير') return 'fa-gear';
    return 'fa-screwdriver-wrench';
}

function showIntro() {
    if (!introOverlay) return;

    let hidden = false;
    const hide = (targetView = 'buyer') => {
        if (hidden) return;
        hidden = true;
        setView(targetView);
        introOverlay.classList.add('is-hiding');
        introOverlay.classList.remove('is-visible');
        setTimeout(() => {
            introOverlay.style.display = 'none';
            introOverlay.setAttribute('aria-hidden', 'true');
            window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
        }, 500);
    };

    introOverlay.style.display = 'flex';
    introOverlay.classList.add('is-visible');
    introOverlay.setAttribute('aria-hidden', 'false');

    if (introLogo && introFallback) {
        introLogo.addEventListener('error', () => {
            introLogo.style.display = 'none';
            introFallback.style.display = 'block';
        }, { once: true });
    }

    if (introBuyerBtn) {
        introBuyerBtn.onclick = () => hide('buyer');
    }

    if (introAdminBtn) {
        introAdminBtn.onclick = () => hide('admin');
    }

    window.addEventListener('keydown', () => hide('buyer'), { once: true });
}

function validateInput(category, name, citizenPrice, militaryPrice) {
    if (!category || category.trim() === '') {
        showToast('يرجى اختيار الفئة', true);
        return false;
    }

    if (!name || name.trim() === '') {
        showToast('يرجى إدخال اسم القطعة', true);
        return false;
    }
    
    const citizenPriceNum = parseFloat(citizenPrice);
    if (isNaN(citizenPriceNum) || citizenPriceNum < 0) {
        showToast('يرجى إدخال سعر المواطن بشكل صحيح', true);
        return false;
    }

    const militaryPriceNum = parseFloat(militaryPrice);
    if (isNaN(militaryPriceNum) || militaryPriceNum < 0) {
        showToast('يرجى إدخال سعر العسكري بشكل صحيح', true);
        return false;
    }
    
    return true;
}

function setView(view) {
    currentView = view;
    buyerView.classList.toggle('view-visible', view === 'buyer');
    adminView.classList.toggle('view-visible', view === 'admin');
    buyerTab.classList.toggle('active', view === 'buyer');
    adminTab.classList.toggle('active', view === 'admin');
}

function setBuyerPriceType(type) {
    buyerPriceType = type;
    buyerCitizenBtn.classList.toggle('active', type === 'citizen');
    buyerMilitaryBtn.classList.toggle('active', type === 'military');
    renderBuyer();
}

function setAdminAuthed(authed) {
    isAdminAuthed = authed;
    adminLogin.classList.toggle('hidden', authed);
    adminAuthed.classList.toggle('hidden', !authed);
    if (authed) {
        renderAdmin();
        updateSummary();
        partCategorySelect.focus();
    }
}

function addPart(category, name, citizenPrice, militaryPrice) {
    if (!isAdminAuthed) {
        showToast('الدخول للإدارة مطلوب', true);
        return;
    }

    const newPart = {
        id: nextId++,
        category: category.trim(),
        name: name.trim(),
        citizenPrice: parseFloat(citizenPrice),
        militaryPrice: parseFloat(militaryPrice)
    };
    
    parts.push(newPart);
    saveToStorage();
    renderBuyer();
    renderAdmin();
    updateSummary();
    showToast('تم إضافة القطعة بنجاح');
}

function deletePart(id) {
    if (!isAdminAuthed) {
        showToast('الدخول للإدارة مطلوب', true);
        return;
    }

    const part = parts.find(p => p.id === id);
    if (!part) return;
    
    if (confirm(`هل تريد حذف "${part.name}"؟`)) {
        parts = parts.filter(p => p.id !== id);
        saveToStorage();
        renderBuyer();
        renderAdmin();
        updateSummary();
        showToast('تم حذف القطعة');
    }
}

function getFilteredParts(query, category) {
    const q = (query || '').toLowerCase().trim();
    const c = category || 'all';

    return parts.filter(part => {
        const partCategory = part.category || 'غير محدد';
        const matchCategory = c === 'all' ? true : partCategory === c;
        const matchQuery = !q ? true : part.name.toLowerCase().includes(q);
        return matchCategory && matchQuery;
    });
}

function renderParts({ gridEl, emptyEl, partsToRender, mode }) {
    gridEl.innerHTML = '';

    if (partsToRender.length === 0) {
        emptyEl.classList.add('visible');
        return;
    }

    emptyEl.classList.remove('visible');

    partsToRender.forEach((part, index) => {
        const citizenPrice = typeof part.citizenPrice === 'number' ? part.citizenPrice : part.price;
        const militaryPrice = typeof part.militaryPrice === 'number' ? part.militaryPrice : part.price;
        const category = part.category || 'غير محدد';
        const categoryIcon = getCategoryIcon(category);

        const card = document.createElement('div');
        card.className = 'part-card';
        card.style.animationDelay = `${index * 0.1}s`;

        if (mode === 'buyer') {
            const isCitizen = buyerPriceType === 'citizen';
            const label = isCitizen ? 'المواطن' : 'العسكري';
            const icon = isCitizen ? 'fa-user' : 'fa-shield-halved';
            const price = isCitizen ? citizenPrice : militaryPrice;

            const isFullTune = (part.name || '').toLowerCase().includes('full tune package');

            if (isFullTune) {
                card.classList.add('bundle-card');
                card.innerHTML = `
                    <div class="bundle-grid is-compact">
                        <div class="bundle-col citizen">
                            <div class="bundle-label"><i class="fa-solid fa-user" aria-hidden="true"></i> سعر المواطن</div>
                            <div class="bundle-value">${Number(citizenPrice).toFixed(0)}</div>
                        </div>
                        <div class="bundle-center">
                            <div class="bundle-icon"><i class="fa-solid fa-car-side" aria-hidden="true"></i></div>
                            <div class="bundle-title">Full Tune Package</div>
                            <div class="bundle-subtitle">باقة التعديل الكامل</div>
                        </div>
                        <div class="bundle-col military">
                            <div class="bundle-label"><i class="fa-solid fa-shield-halved" aria-hidden="true"></i> سعر العسكري</div>
                            <div class="bundle-value">${Number(militaryPrice).toFixed(0)}</div>
                        </div>
                    </div>
                `;
            } else {
                card.innerHTML = `
                    <div class="part-meta"><span class="badge">${escapeHtml(category)}</span></div>
                    <div class="part-name"><i class="fa-solid ${categoryIcon}" aria-hidden="true"></i> ${escapeHtml(part.name)}</div>
                    <div class="buyer-price">
                        <span class="price-label"><i class="fa-solid ${icon}" aria-hidden="true"></i> ${label}</span>
                        <span class="price-value">${Number(price).toFixed(2)} <span class="currency">$</span></span>
                    </div>
                `;
            }
        } else {
            card.innerHTML = `
                <div class="part-meta"><span class="badge">${escapeHtml(category)}</span></div>
                <div class="part-name"><i class="fa-solid ${categoryIcon}" aria-hidden="true"></i> ${escapeHtml(part.name)}</div>
                <div class="part-prices">
                    <div class="price-row">
                        <span class="price-label"><i class="fa-solid fa-user" aria-hidden="true"></i> المواطن</span>
                        <span class="price-value">${Number(citizenPrice).toFixed(2)} <span class="currency">$</span></span>
                    </div>
                    <div class="price-row">
                        <span class="price-label"><i class="fa-solid fa-shield-halved" aria-hidden="true"></i> العسكري</span>
                        <span class="price-value">${Number(militaryPrice).toFixed(2)} <span class="currency">$</span></span>
                    </div>
                </div>
                <div class="part-actions">
                    <button class="btn-delete" onclick="deletePart(${part.id})" type="button">
                        <i class="fa-solid fa-trash" aria-hidden="true"></i>
                        حذف
                    </button>
                </div>
            `;
        }

        gridEl.appendChild(card);
    });
}

function renderBuyer() {
    renderParts({
        gridEl: buyerPartsGrid,
        emptyEl: buyerEmptyState,
        partsToRender: getFilteredParts(buyerSearchTerm, 'all'),
        mode: 'buyer'
    });
}

function renderAdmin() {
    if (!isAdminAuthed) return;
    renderParts({
        gridEl: adminPartsGrid,
        emptyEl: adminEmptyState,
        partsToRender: getFilteredParts(adminSearchTerm, adminCategory),
        mode: 'admin'
    });
}

function updateSummary() {
    if (!isAdminAuthed) return;

    const totalParts = parts.length;
    const totalCitizenPrice = parts.reduce((sum, part) => {
        if (typeof part.citizenPrice === 'number') return sum + part.citizenPrice;
        if (typeof part.price === 'number') return sum + part.price;
        return sum;
    }, 0);

    const totalMilitaryPrice = parts.reduce((sum, part) => {
        if (typeof part.militaryPrice === 'number') return sum + part.militaryPrice;
        if (typeof part.price === 'number') return sum + part.price;
        return sum;
    }, 0);
    
    totalCountEl.textContent = totalParts;
    totalCitizenPriceEl.textContent = totalCitizenPrice.toFixed(2);
    totalMilitaryPriceEl.textContent = totalMilitaryPrice.toFixed(2);
}

// حماية من XSS
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

buyerTab.addEventListener('click', () => setView('buyer'));
adminTab.addEventListener('click', () => setView('admin'));

buyerCitizenBtn.addEventListener('click', () => setBuyerPriceType('citizen'));
buyerMilitaryBtn.addEventListener('click', () => setBuyerPriceType('military'));

buyerSearchInput.addEventListener('input', (e) => {
    buyerSearchTerm = e.target.value || '';
    renderBuyer();
});

adminCategoryFilter.addEventListener('change', (e) => {
    adminCategory = e.target.value || 'all';
    renderAdmin();
});

adminSearchInput.addEventListener('input', (e) => {
    adminSearchTerm = e.target.value || '';
    renderAdmin();
});

showAdminPassword.addEventListener('change', (e) => {
    adminPasswordInput.type = e.target.checked ? 'text' : 'password';
});

adminLoginBtn.addEventListener('click', () => {
    const entered = adminPasswordInput.value || '';
    if (entered === ADMIN_PASSWORD) {
        adminPasswordInput.value = '';
        showAdminPassword.checked = false;
        adminPasswordInput.type = 'password';
        setAdminAuthed(true);
        showToast('تم الدخول للإدارة');
    } else {
        showToast('كلمة السر غير صحيحة', true);
        adminPasswordInput.focus();
    }
});

adminPasswordInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') adminLoginBtn.click();
});

partCategorySelect.addEventListener('change', () => {
    if (partCategorySelect.value) partNameInput.focus();
});

addBtn.addEventListener('click', () => {
    const category = partCategorySelect.value;
    const name = partNameInput.value;
    const citizenPrice = citizenPriceInput.value;
    const militaryPrice = militaryPriceInput.value;
    
    if (validateInput(category, name, citizenPrice, militaryPrice)) {
        addPart(category, name, citizenPrice, militaryPrice);
        partCategorySelect.value = '';
        partNameInput.value = '';
        citizenPriceInput.value = '';
        militaryPriceInput.value = '';
        partNameInput.focus();
    }
});

partNameInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        citizenPriceInput.focus();
    }
});

citizenPriceInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        militaryPriceInput.focus();
    }
});

militaryPriceInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        addBtn.click();
    }
});

// ========================================
// التهيئة
// ========================================

// تحميل البيانات عند بدء التطبيق
loadFromStorage();
seedDefaultParts();
setView('buyer');
setBuyerPriceType('citizen');
setAdminAuthed(false);
renderBuyer();
showIntro();
