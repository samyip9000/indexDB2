let db;
let currentTab = 'entry';

document.addEventListener('DOMContentLoaded', async () => {
    db = new TransactionDB();
    await db.init();
    
    // Set up event listeners
    setupEventListeners();
    
    // Load initial transactions
    if (currentTab === 'report') {
        loadTransactions();
    }
});

function setupEventListeners() {
    // Tab switching
    document.querySelectorAll('.tab-btn').forEach(button => {
        button.addEventListener('click', (e) => {
            const tab = e.target.dataset.tab;
            switchTab(tab);
        });
    });

    // Form submission
    document.getElementById('transaction-form').addEventListener('submit', async (e) => {
        e.preventDefault();
        await saveTransaction();
    });
}

function switchTab(tab) {
    currentTab = tab;
    
    // Update button states
    document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.classList.toggle('active', btn.dataset.tab === tab);
    });

    // Update content visibility
    document.querySelectorAll('.tab-content').forEach(content => {
        content.classList.remove('active');
    });

    // Show the correct content based on tab
    if (tab === 'entry') {
        document.getElementById('entry-form').classList.add('active');
    } else if (tab === 'report') {
        document.getElementById('report-view').classList.add('active');
        loadTransactions();
    }
}

async function saveTransaction() {
    const transaction = {
        date: document.getElementById('date').value,
        description: document.getElementById('description').value,
        amount: parseFloat(document.getElementById('amount').value),
        department: document.getElementById('department').value,
        party_name: document.getElementById('party_name').value
    };

    try {
        await db.addTransaction(transaction);
        document.getElementById('transaction-form').reset();
        alert('Transaction saved successfully!');
    } catch (error) {
        console.error('Error saving transaction:', error);
        alert('Error saving transaction');
    }
}

async function loadTransactions() {
    try {
        const transactions = await db.getAllTransactions();
        displayTransactions(transactions);
    } catch (error) {
        console.error('Error loading transactions:', error);
        alert('Error loading transactions');
    }
}

function displayTransactions(transactions) {
    const container = document.getElementById('transactions-list');
    container.innerHTML = '';

    // Create table
    const table = document.createElement('table');
    table.className = 'transaction-table';

    // Add header row
    const headerRow = document.createElement('tr');
    const headers = ['Date', 'Description', 'Amount', 'Department', 'Party Name'];
    headers.forEach(headerText => {
        const th = document.createElement('th');
        th.textContent = headerText;
        headerRow.appendChild(th);
    });
    table.appendChild(headerRow);

    // Sort and add transaction rows
    transactions
        .sort((a, b) => new Date(b.date) - new Date(a.date))
        .forEach(transaction => {
            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td>${transaction.date}</td>
                <td>${transaction.description}</td>
                <td class="${transaction.amount >= 0 ? 'positive' : 'negative'}">
                    ${transaction.amount >= 0 ? '+' : ''}${transaction.amount.toFixed(2)}
                </td>
                <td>${transaction.department}</td>
                <td>${transaction.party_name}</td>
            `;
            table.appendChild(tr);
        });

    container.appendChild(table);
} 