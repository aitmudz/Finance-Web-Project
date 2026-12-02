const API_BASE = "https://api.frankfurter.dev/v1";
const currencySelect = document.getElementById("currencySelect");
const convertedText = document.getElementById("convertedBalance");
const rateInfo = document.getElementById("rateInfo");

let rates = {};
let rateDate = "";

function renderSummary() {
    const totals = getTotals();
    const balanceEl = document.getElementById("totalBalance");

    document.getElementById("totalIncome").textContent = formatMoney(totals.income);
    document.getElementById("totalExpenses").textContent = formatMoney(totals.expenses);
    balanceEl.textContent = formatMoney(totals.balance);
    document.getElementById("savingsRate").textContent = getSavingsRate(totals) + "%";

    balanceEl.classList.toggle("expense", totals.balance < 0);
}

function renderRecent() {
    const list = document.getElementById("recentList");
    list.innerHTML = "";
    const recent = sortTransactions(transactions, "date").slice(0, 5);

    if (recent.length === 0) {
        list.appendChild(createEmptyItem("No transactions yet. Add some on the Transactions page."));
        return;
    }
    
    recent.forEach(function (t) {
        const li = document.createElement("li");

        const left = document.createElement("span");
        left.textContent = t.date + " · " + t.description + " (" + t.category + ")";

        const right = document.createElement("span");
        right.className = t.type;
        right.textContent = (t.type === "income" ? "+" : "−") + formatMoney(t.amount);

        li.appendChild(left);
        li.appendChild(right);
        list.appendChild(li);
    });
}

function renderTopCategories() {
    const list = document.getElementById("topCategories");
    list.innerHTML = "";

    const entries = Object.entries(spendingByCategory())
        .sort(function (a, b) {
            return b[1] - a[1];
        })
        .slice(0, 4);

    if (entries.length === 0) {
        list.appendChild(createEmptyItem("No expenses yet."));
        return;
    }

    const biggest = entries[0][1];
    entries.forEach(function (entry) {
        list.appendChild(createBar(entry[0], entry[1], biggest));
    });
}

function createBar(name, amount, max) {
    const li = document.createElement("li");
    li.className = "bar-row";

    const label = document.createElement("div");
    label.className = "bar-label";
    const nameSpan = document.createElement("span");
    nameSpan.textContent = name;
    const amountSpan = document.createElement("span");
    amountSpan.textContent = formatMoney(amount);
    label.appendChild(nameSpan);
    label.appendChild(amountSpan);

    const track = document.createElement("div");
    track.className = "bar-track";
    const fill = document.createElement("div");
    fill.className = "bar-fill";
    fill.style.width = (amount / max) * 100 + "%";
    track.appendChild(fill);

    li.appendChild(label);
    li.appendChild(track);
    return li;
}

function createEmptyItem(text) {
    const li = document.createElement("li");
    li.className = "muted";
    li.textContent = text;
    return li;
}

function checkResponse(response) {
    if (!response.ok) {
        throw new Error("Request failed with status " + response.status);
    }
    return response.json();
}

function loadCurrencies() {
    return fetch(API_BASE + "/currencies")
        .then(checkResponse)
        .then(function (currencies) {
            currencySelect.innerHTML = "";
            Object.keys(currencies).forEach(function (code) {
                if (code === "EUR") {
                    return;
                }
                const opt = document.createElement("option");
                opt.value = code;
                opt.textContent = code + " – " + currencies[code];
                currencySelect.appendChild(opt);
            });
            currencySelect.value = "USD";
            currencySelect.disabled = false;
        });
}

function loadRates() {
    return fetch(API_BASE + "/latest?base=EUR")
        .then(checkResponse)
        .then(function (data) {
            rates = data.rates;
            rateDate = data.date;
        });
}

function convertFromEuro(amount, code) {
    const rate = rates[code];
    return rate ? amount * rate : null;
}

function showConverted() {
    const code = currencySelect.value;
    const converted = convertFromEuro(getTotals().balance, code);

    if (converted === null) {
        convertedText.textContent = "No exchange rate available for " + code + ".";
        rateInfo.textContent = "";
        return;
    }
    convertedText.textContent = "Your balance is about " + formatMoney(converted, code);
    rateInfo.textContent = "1 EUR = " + rates[code] + " " + code + " · rates published " + rateDate;
}

function showRateError() {
    currencySelect.innerHTML = "<option>Unavailable</option>";
    currencySelect.disabled = true;
    convertedText.textContent = "Couldn't load exchange rates. Check your connection and refresh the page.";
    rateInfo.textContent = "";
}

currencySelect.addEventListener("change", showConverted);

renderSummary();
renderRecent();
renderTopCategories();

Promise.all([loadCurrencies(), loadRates()]).then(showConverted).catch(showRateError);
