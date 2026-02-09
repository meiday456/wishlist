// State
let items = JSON.parse(localStorage.getItem('wishlistItems')) || [];
let targetBudget = parseInt(localStorage.getItem('targetBudget')) || 0;
let itemToDelete = null;

// Categories Configuration
const categories = [
    '가구', '청소', '침실', '욕실', 
    '주방', '장식', '빨래', '전자기기', '기타'
];

// DOM Elements
const itemForm = document.getElementById('item-form');
const wishlistContainer = document.getElementById('wishlist-container'); // Renamed from itemsGrid
const totalAmountEl = document.getElementById('total-amount');
const targetBudgetInput = document.getElementById('target-budget');
const remainingBudgetEl = document.getElementById('remaining-budget');

// Modal Elements
const deleteModal = document.getElementById('delete-modal');
const confirmBtn = document.getElementById('confirm-btn');
const cancelBtn = document.getElementById('cancel-btn');

// Initial Render
targetBudgetInput.value = targetBudget > 0 ? targetBudget : '';
renderItems();
updateTotal();

// Event Listeners
itemForm.addEventListener('submit', addItem);
confirmBtn.addEventListener('click', confirmDelete);
cancelBtn.addEventListener('click', closeModal);
targetBudgetInput.addEventListener('input', handleBudgetChange);

// Close modal when clicking outside
deleteModal.addEventListener('click', (e) => {
    if (e.target === deleteModal) closeModal();
});

// Functions
function addItem(e) {
    e.preventDefault();

    const name = document.getElementById('item-name').value;
    const price = parseInt(document.getElementById('item-price').value);
    const category = document.getElementById('item-category').value;

    const newItem = {
        id: Date.now(),
        name,
        price,
        category,
        purchased: false
    };

    items.push(newItem);
    saveState();
    renderItems();
    updateTotal();
    
    // Reset form with animation hint
    itemForm.reset();
    document.getElementById('item-name').focus();
}

function handleBudgetChange(e) {
    const value = e.target.value;
    targetBudget = value === '' ? 0 : parseInt(value);
    localStorage.setItem('targetBudget', targetBudget);
    updateTotal();
}

function togglePurchased(id) {
    items = items.map(item => {
        if (item.id === id) {
            return { ...item, purchased: !item.purchased };
        }
        return item;
    });
    saveState();
    renderItems();
}

function askDelete(id) {
    itemToDelete = id;
    deleteModal.classList.add('active');
}

function closeModal() {
    deleteModal.classList.remove('active');
    itemToDelete = null;
}

function confirmDelete() {
    if (itemToDelete) {
        items = items.filter(item => item.id !== itemToDelete);
        saveState();
        renderItems();
        updateTotal();
        closeModal();
    }
}

function saveState() {
    localStorage.setItem('wishlistItems', JSON.stringify(items));
}

function updateTotal() {
    const total = items.reduce((acc, item) => acc + item.price, 0);
    totalAmountEl.textContent = `₩${total.toLocaleString()}`;
    
    const remaining = targetBudget - total;
    remainingBudgetEl.textContent = `₩${remaining.toLocaleString()}`;
    
    if (remaining < 0) {
        remainingBudgetEl.classList.add('negative');
        remainingBudgetEl.classList.remove('positive');
    } else {
        remainingBudgetEl.classList.add('positive');
        remainingBudgetEl.classList.remove('negative');
    }
}

function toggleSection(header) {
    const section = header.parentElement;
    section.classList.toggle('collapsed');
}

function renderItems() {
    // We want to preserve collapsed states if possible, but for simplicity in this version, 
    // we'll re-render. If persistence is needed, we'd store it. 
    // For now, let's keep it simple: re-rendering resets collision unless we track it.
    // Let's rely on CSS mostly for the collapse action, but since we re-render entirely on add/delete,
    // the state will reset. To fix this properly without complexity, we can read the existing DOM state before clearing?
    // Or just let it reset for now as it's a simple app. 
    // Actually, distinct UX improvement: only re-render the category that changed?
    // For now, full re-render. User can just click again. 

    wishlistContainer.innerHTML = '';

    if (items.length === 0) {
        wishlistContainer.innerHTML = `
            <div style="text-align: center; padding: 2rem; color: var(--text-muted);">
                <i class="fa-regular fa-folder-open" style="font-size: 2rem; margin-bottom: 1rem;"></i>
                <p>위시리스트가 비어있습니다. 물품을 추가해보세요!</p>
            </div>
        `;
        return;
    }

    // Group items by category
    categories.forEach(category => {
        const categoryItems = items.filter(item => item.category === category);
        
        if (categoryItems.length > 0) {
            const subtotal = categoryItems.reduce((acc, item) => acc + item.price, 0);
            const totalCount = categoryItems.length;
            const purchasedCount = categoryItems.filter(item => item.purchased).length;
            
            // Create Section
            const section = document.createElement('section');
            section.className = 'category-section';
            
            // Header
            const header = document.createElement('div');
            header.className = 'category-header';
            header.onclick = function() { toggleSection(this); };
            header.innerHTML = `
                <div class="header-left">
                    <i class="fa-solid fa-chevron-down toggle-icon"></i>
                    <h2>${category} <span class="item-count">(${purchasedCount}/${totalCount})</span></h2>
                </div>
                <span class="category-total">₩${subtotal.toLocaleString()}</span>
            `;
            section.appendChild(header);

            // Grid
            const grid = document.createElement('div');
            grid.className = 'grid-container';
            
            categoryItems.forEach(item => {
                const card = document.createElement('div');
                card.className = `item-card ${item.purchased ? 'purchased' : ''}`;
                card.innerHTML = `
                    <div class="item-header">
                        <span class="category-tag">${item.category}</span>
                        <div>
                             <button class="check-btn" onclick="event.stopPropagation(); togglePurchased(${item.id})" title="구매 완료">
                                <i class="fa-solid fa-check"></i>
                            </button>
                            <button class="delete-btn" onclick="event.stopPropagation(); askDelete(${item.id})" title="삭제">
                                <i class="fa-solid fa-trash"></i>
                            </button>
                        </div>
                    </div>
                    <div class="item-name">${item.name}</div>
                    <div class="item-price">₩${item.price.toLocaleString()}</div>
                `;
                grid.appendChild(card);
            });

            section.appendChild(grid);
            wishlistContainer.appendChild(section);
        }
    });
}
// Expose functions to global scope
window.askDelete = askDelete;
window.togglePurchased = togglePurchased;
window.toggleSection = toggleSection;

// Expose functions to global scope
window.askDelete = askDelete;
window.togglePurchased = togglePurchased;
