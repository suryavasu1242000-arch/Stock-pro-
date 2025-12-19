const ADMIN_USER = "admin";
const ADMIN_PASS = "1234";
let currentUser = null;

// --- Login & Registration ---
document.getElementById('loginBtn').onclick = () => {
    const u = document.getElementById('username').value.trim();
    const p = document.getElementById('password').value.trim();

    if ((u === ADMIN_USER && p === ADMIN_PASS) || (localStorage.getItem(`user_${u}`) === p && u !== "")) {
        currentUser = u;
        document.getElementById('authSection').style.display = 'none';
        document.getElementById('mainSection').style.display = 'block';
        document.getElementById('userDisp').innerText = u;
        render();
    } else {
        alert("Incorrect Username or Password");
    }
};

document.getElementById('regBtn').onclick = () => {
    const u = document.getElementById('username').value.trim();
    const p = document.getElementById('password').value.trim();
    if (u && p) {
        localStorage.setItem(`user_${u}`, p);
        alert("User Registered Successfully!");
    } else {
        alert("Please enter a username and password.");
    }
};

// --- Inventory Management ---
document.getElementById('addBtn').onclick = () => {
    const nameInput = document.getElementById('itemName');
    const qtyInput = document.getElementById('itemQty');
    
    const name = nameInput.value.trim().toUpperCase();
    const qty = parseInt(qtyInput.value) || 0;

    if (!name) return alert("Please enter an item name!");

    let data = JSON.parse(localStorage.getItem(`stock_${currentUser}`) || "[]");
    const existing = data.find(i => i.name === name);

    if (existing) {
        existing.qty += qty;
    } else {
        data.push({ id: Date.now(), name, qty });
    }

    localStorage.setItem(`stock_${currentUser}`, JSON.stringify(data));
    nameInput.value = "";
    qtyInput.value = 1;
    render();
};

window.adjust = (id, amt) => {
    let data = JSON.parse(localStorage.getItem(`stock_${currentUser}`));
    const item = data.find(i => i.id === id);
    if (item) {
        item.qty = Math.max(0, item.qty + amt);
        localStorage.setItem(`stock_${currentUser}`, JSON.stringify(data));
        render();
    }
};

window.deleteItem = (id) => {
    if(!confirm("Are you sure you want to delete this item?")) return;
    let data = JSON.parse(localStorage.getItem(`stock_${currentUser}`));
    localStorage.setItem(`stock_${currentUser}`, JSON.stringify(data.filter(i => i.id !== id)));
    render();
};

function render() {
    const list = document.getElementById('itemList');
    const data = JSON.parse(localStorage.getItem(`stock_${currentUser}`) || "[]");
    list.innerHTML = data.map(i => `
        <li>
            <span>${i.name}</span>
            <span class="text-center" style="font-weight:bold; color:#10b981;">${i.qty}</span>
            <div class="qty-controls">
                <button class="adj-btn sec-btn" onclick="adjust(${i.id}, -1)">-</button>
                <button class="adj-btn" onclick="adjust(${i.id}, 1)">+</button>
            </div>
            <button class="adj-btn" style="background:#ef4444" onclick="deleteItem(${i.id})">×</button>
        </li>
    `).join('');
}

// --- Excel Export ---
document.getElementById('downloadExcel').onclick = () => {
    const data = JSON.parse(localStorage.getItem(`stock_${currentUser}`) || "[]");
    if (data.length === 0) return alert("No data to export.");
    
    const ws = XLSX.utils.json_to_sheet(data.map(i => ({ "Item Name": i.name, "Quantity": i.qty })));
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Inventory");
    XLSX.writeFile(wb, `Stock_Report_${currentUser}.xlsx`);
};