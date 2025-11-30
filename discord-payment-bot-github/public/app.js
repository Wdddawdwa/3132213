// Global State
let currentWeek = '';
let currentPaymentId = null;

// Check Authentication
async function checkAuth() {
    try {
        const response = await fetch('/api/check-auth');
        const data = await response.json();
        
        if (data.authenticated) {
            document.getElementById('loginScreen').style.display = 'none';
            document.getElementById('dashboard').style.display = 'block';
            loadWeeks();
        } else {
            document.getElementById('loginScreen').style.display = 'flex';
            document.getElementById('dashboard').style.display = 'none';
        }
    } catch (error) {
        console.error('Auth-Fehler:', error);
    }
}

// Login
document.getElementById('loginForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const username = document.getElementById('username').value;
    const password = document.getElementById('password').value;
    const errorDiv = document.getElementById('loginError');
    
    try {
        const response = await fetch('/api/login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ username, password })
        });
        
        if (response.ok) {
            errorDiv.textContent = '';
            checkAuth();
        } else {
            errorDiv.textContent = 'Ungültige Anmeldedaten!';
        }
    } catch (error) {
        errorDiv.textContent = 'Verbindungsfehler!';
    }
});

// Logout
document.getElementById('logoutBtn').addEventListener('click', async () => {
    await fetch('/api/logout', { method: 'POST' });
    checkAuth();
});

// Load Weeks
async function loadWeeks() {
    try {
        const response = await fetch('/api/weeks');
        const data = await response.json();
        
        const select = document.getElementById('weekSelect');
        select.innerHTML = '';
        
        data.weeks.forEach(week => {
            const option = document.createElement('option');
            option.value = week;
            option.textContent = formatWeekWithDate(week);
            
            if (week === data.current) {
                option.selected = true;
                currentWeek = week;
            }
            
            select.appendChild(option);
        });
        
        loadPayments(currentWeek);
    } catch (error) {
        console.error('Fehler beim Laden der Wochen:', error);
    }
}

// Week Change Handler
document.getElementById('weekSelect').addEventListener('change', (e) => {
    currentWeek = e.target.value;
    loadPayments(currentWeek);
});

// Load Payments
async function loadPayments(week) {
    try {
        const response = await fetch(`/api/payments/${week}`);
        const data = await response.json();
        
        // Update Statistics
        document.getElementById('totalCount').textContent = data.stats.total;
        document.getElementById('paidCount').textContent = data.stats.paid;
        document.getElementById('unpaidCount').textContent = data.stats.unpaid;
        
        // Update Table
        const tbody = document.getElementById('paymentTableBody');
        tbody.innerHTML = '';
        
        data.payments.forEach(payment => {
            const row = document.createElement('tr');
            
            const statusBadge = payment.paid 
                ? '<span class="status-badge status-paid">Bezahlt</span>'
                : '<span class="status-badge status-unpaid">Nicht bezahlt</span>';
            
            const notePreview = payment.note 
                ? `<div class="note-preview">${payment.note}</div>`
                : '<div class="note-preview">-</div>';
            
            const lastUpdate = payment.updatedAt ? new Date(payment.updatedAt).toLocaleString('de-DE', {
                day: '2-digit',
                month: '2-digit',
                year: 'numeric',
                hour: '2-digit',
                minute: '2-digit'
            }) : '-';
            
            row.innerHTML = `
                <td>${payment.username}</td>
                <td>${formatWeek(week)}</td>
                <td>${lastUpdate}</td>
                <td>${statusBadge}</td>
                <td>${notePreview}</td>
                <td>
                    <button class="btn-toggle" onclick="togglePayment('${payment._id}')">
                        ${payment.paid ? 'Rückgängig' : 'Bezahlt'}
                    </button>
                    <button class="btn-note" onclick="openNoteModal('${payment._id}', '${(payment.note || '').replace(/'/g, "\\'")}')">
                        Notiz
                    </button>
                </td>
            `;
            
            tbody.appendChild(row);
        });
        
        // Update Last Update Time
        document.getElementById('lastUpdate').textContent = new Date().toLocaleString('de-DE');
        
    } catch (error) {
        console.error('Fehler beim Laden der Zahlungen:', error);
    }
}

// Toggle Payment Status
async function togglePayment(id) {
    try {
        // Button deaktivieren während Request läuft
        const buttons = document.querySelectorAll('.btn-toggle');
        buttons.forEach(btn => btn.disabled = true);
        
        const response = await fetch(`/api/payment/${id}/toggle`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' }
        });
        
        if (response.ok) {
            await loadPayments(currentWeek);
        } else {
            alert('Fehler beim Ändern des Status!');
        }
        
        // Buttons wieder aktivieren
        buttons.forEach(btn => btn.disabled = false);
    } catch (error) {
        console.error('Fehler beim Ändern des Status:', error);
        alert('Verbindungsfehler!');
        
        // Buttons wieder aktivieren
        const buttons = document.querySelectorAll('.btn-toggle');
        buttons.forEach(btn => btn.disabled = false);
    }
}

// Note Modal
const modal = document.getElementById('noteModal');
const closeBtn = document.getElementsByClassName('close')[0];

function openNoteModal(id, note) {
    currentPaymentId = id;
    document.getElementById('noteText').value = note || '';
    modal.style.display = 'block';
}

closeBtn.onclick = function() {
    modal.style.display = 'none';
}

window.onclick = function(event) {
    if (event.target == modal) {
        modal.style.display = 'none';
    }
}

document.getElementById('saveNoteBtn').addEventListener('click', async () => {
    const note = document.getElementById('noteText').value;
    
    try {
        const response = await fetch(`/api/payment/${currentPaymentId}/note`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ note })
        });
        
        if (response.ok) {
            modal.style.display = 'none';
            loadPayments(currentWeek);
        }
    } catch (error) {
        console.error('Fehler beim Speichern der Notiz:', error);
    }
});

// Format Week Display
function formatWeek(weekString) {
    const [year, week] = weekString.split('-W');
    return `KW ${week} (${year})`;
}

// Format Week with Date Range
function formatWeekWithDate(weekString) {
    const [year, weekNum] = weekString.split('-W');
    
    // Berechne den Montag der Woche
    const firstDayOfYear = new Date(year, 0, 1);
    const daysOffset = (parseInt(weekNum) - 1) * 7;
    const monday = new Date(firstDayOfYear.setDate(firstDayOfYear.getDate() + daysOffset - (firstDayOfYear.getDay() - 1)));
    
    // Berechne Sonntag
    const sunday = new Date(monday);
    sunday.setDate(monday.getDate() + 6);
    
    const formatDate = (date) => {
        return date.toLocaleDateString('de-DE', { day: '2-digit', month: '2-digit' });
    };
    
    return `KW ${weekNum} (${year}) • ${formatDate(monday)} - ${formatDate(sunday)}`;
}

// Auto-refresh every 30 seconds
setInterval(() => {
    if (currentWeek) {
        loadPayments(currentWeek);
    }
}, 30000);

// Initialize
checkAuth();
