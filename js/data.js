/* =========================================================
   data.js – shared data layer, loaded on every page.
   Transactions are an array of objects; budgets are an
   object keyed by category. Both are kept in localStorage
   so every page sees the same data.
   ========================================================= */

const TX_KEY = "fintrack-transactions";
const BUDGET_KEY = "fintrack-budgets";
const CATEGORIES = ["Food", "Rent", "Transport", "Entertainment", "Health", "Shopping", "Salary", "Other"];

/**
 * Read a saved value from localStorage.
 * Returns the fallback if nothing is saved or the data is corrupt.
 */
function loadData(key, fallback) {
    try {
        const raw = localStorage.getItem(key);
        return raw ? JSON.parse(raw) : fallback;
    } catch (e) {
        return fallback;
    }
}

/** Save any value to localStorage as JSON. */
function saveData(key, value) {
    localStorage.setItem(key, JSON.stringify(value));
}

let transactions = loadData(TX_KEY, []);
let budgets = loadData(BUDGET_KEY, {});

function addTransaction(data) {
    const item = {
        id: Date.now() + Math.floor(Math.random() * 1000),
        description: data.description.trim(),
        amount: Math.round(Number(data.amount) * 100) / 100,
        date: data.date,
        category: data.category,
        type: data.type,
        notes: (data.notes || "").trim(),
        recurring: Boolean(data.recurring)
    };
    transactions.push(item);
    saveData(TX_KEY, transactions);
    return item;
}

function deleteTransaction(id) {
    const before = transactions.length;
    transactions = transactions.filter(function (t) {
        return t.id !== id;
    });
    saveData(TX_KEY, transactions);
    return transactions.length < before;
}

function findTransaction(id) {
    return transactions.find(function (t) {
        return t.id === id;
    });
}

function searchTransactions(term, type) {
    const q = (term || "").trim().toLowerCase();
    const wanted = type || "all";

    return transactions.filter(function (t) {
        const matchesType = wanted === "all" || t.type === wanted;
        const matchesText =
            q === "" ||
            t.description.toLowerCase().includes(q) ||
            t.category.toLowerCase().includes(q) ||
            (t.notes || "").toLowerCase().includes(q);
        return matchesType && matchesText;
    });
}

function sortTransactions(list, field) {
    return list.slice().sort(function (a, b) {
        if (field === "amount") {
            return b.amount - a.amount;
        }
        return b.date.localeCompare(a.date);
    });
}

function getTotals(list) {
    const items = list || transactions;
    let income = 0;
    let expenses = 0;

    items.forEach(function (t) {
        if (t.type === "income") {
            income += t.amount;
        } else {
            expenses += t.amount;
        }
    });
    return { income: income, expenses: expenses, balance: income - expenses };
}

function getSavingsRate(totals) {
    if (totals.income <= 0) {
        return 0;
    }
    return Math.round((totals.balance / totals.income) * 100);
}

function spendingByCategory() {
    const result = {};
    transactions.forEach(function (t) {
        if (t.type === "expense") {
            result[t.category] = (result[t.category] || 0) + t.amount;
        }
    });
    return result;
}

function formatMoney(amount, currency) {
    return new Intl.NumberFormat("en-IE", {
        style: "currency",
        currency: currency || "EUR"
    }).format(amount);
}

function todayISO() {
    const d = new Date();
    d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
    return d.toISOString().slice(0, 10);
}

function fillCategorySelect(select) {
    CATEGORIES.forEach(function (c) {
        const opt = document.createElement("option");
        opt.value = c;
        opt.textContent = c;
        select.appendChild(opt);
    });
}
