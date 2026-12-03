const currencySelect = document.getElementById("currencySelect");
const convertedText = document.getElementById("convertedBalance");
const rateInfo = document.getElementById("rateInfo");
let rates = {},
    rateDate = "";
function renderSummary() {
    const totals = getTotals();
    document.getElementById("totalIncome").textContent = formatMoney(totals.income);
    document.getElementById("totalExpenses").textContent = formatMoney(totals.expenses);
    const balance = document.getElementById("totalBalance");
    balance.textContent = formatMoney(totals.balance);
    balance.classList.toggle("negative", totals.balance < 0);
    document.getElementById("savingsRate").textContent = getSavingsRate(totals) + "%";
    const prefs = getPreferences();
    document.getElementById("welcomeName").textContent = prefs.displayName || "My account";
}
function renderRecent() {
    const list = document.getElementById("recentList");
    list.innerHTML = "";
    sortTransactions(transactions, "date")
        .slice(0, 5)
        .forEach((t) => {
            const li = document.createElement("li"),
                left = document.createElement("div");
            left.className = "activity-left";
            const icon = document.createElement("span");
            icon.className = "activity-icon";
            icon.innerHTML =
                t.type === "income"
                    ? '<i class="fa-solid fa-arrow-down"></i>'
                    : '<i class="fa-solid fa-bag-shopping"></i>';
            const details = document.createElement("div"),
                name = document.createElement("div"),
                meta = document.createElement("div");
            name.className = "activity-name";
            name.textContent = t.description;
            meta.className = "activity-meta";
            meta.textContent = t.category + " · " + t.date;
            details.append(name, meta);
            left.append(icon, details);
            const amount = document.createElement("span");
            amount.className = "activity-amount " + (t.type === "income" ? "positive" : "");
            amount.textContent = (t.type === "income" ? "+" : "−") + formatMoney(t.amount);
            li.append(left, amount);
            list.appendChild(li);
        });
    if (!transactions.length)
        list.innerHTML = '<li class="empty">No transactions yet. Add your first transaction to see it here.</li>';
}
function renderCategories() {
    const list = document.getElementById("topCategories");
    list.innerHTML = "";
    const entries = Object.entries(spendingByCategory())
        .sort((a, b) => b[1] - a[1])
        .slice(0, 4);
    if (!entries.length) {
        list.innerHTML = '<li class="empty">No expenses recorded yet.</li>';
        return;
    }
    const max = entries[0][1];
    entries.forEach(([name, amount]) => {
        const li = document.createElement("li");
        li.className = "category-row";
        const label = document.createElement("div");
        label.className = "category-label";
        const a = document.createElement("span"),
            b = document.createElement("strong");
        a.textContent = name;
        b.textContent = formatMoney(amount);
        label.append(a, b);
        const track = document.createElement("div");
        track.className = "track";
        const fill = document.createElement("div");
        fill.className = "fill";
        fill.style.width = (amount / max) * 100 + "%";
        track.append(fill);
        li.append(label, track);
        list.append(li);
    });
}
function renderChart() {
    const canvas = document.getElementById("cashFlowChart"),
        ctx = canvas.getContext("2d");
    const wrap = canvas.parentElement,
        rect = wrap.getBoundingClientRect(),
        ratio = window.devicePixelRatio || 1;
    canvas.width = Math.max(300, rect.width) * ratio;
    canvas.height = 235 * ratio;
    ctx.scale(ratio, ratio);
    const w = canvas.width / ratio,
        h = 235;
    ctx.clearRect(0, 0, w, h);
    if (!transactions.length) {
        document.getElementById("chartFallback").hidden = false;
        return;
    }
    document.getElementById("chartFallback").hidden = true;
    const months = [];
    for (let i = 5; i >= 0; i--) {
        const d = new Date();
        d.setDate(1);
        d.setMonth(d.getMonth() - i);
        months.push({
            key: d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0"),
            label: d.toLocaleString("en", { month: "short" }),
            income: 0,
            expense: 0
        });
    }
    transactions.forEach((t) => {
        const m = months.find((x) => x.key === t.date.slice(0, 7));
        if (m) m[t.type] += t.amount;
    });
    const max = Math.max(1, ...months.flatMap((m) => [m.income, m.expense])) * 1.15,
        pad = 20,
        base = h - 28,
        plotH = h - 55,
        group = w / months.length,
        barW = Math.min(17, group * 0.22);
    ctx.strokeStyle = "#263951";
    ctx.fillStyle = "#8295ad";
    ctx.font = "11px DM Sans";
    for (let i = 0; i < 4; i++) {
        const y = base - (plotH / 3) * i;
        ctx.beginPath();
        ctx.moveTo(pad, y);
        ctx.lineTo(w - 8, y);
        ctx.stroke();
    }
    months.forEach((m, i) => {
        const cx = pad + group * i + group / 2;
        const ih = (m.income / max) * plotH,
            eh = (m.expense / max) * plotH;
        ctx.fillStyle = "#42e3a4";
        ctx.fillRect(cx - barW - 2, base - ih, barW, ih);
        ctx.fillStyle = "#6685ad";
        ctx.fillRect(cx + 2, base - eh, barW, eh);
        ctx.fillStyle = "#91a2b8";
        ctx.textAlign = "center";
        ctx.fillText(m.label, cx, h - 7);
    });
}
function checkResponse(r) {
    if (!r.ok) throw new Error("Currency service unavailable");
    return r.json();
}
function loadCurrencies() {
    return fetch("https://api.frankfurter.dev/v1/currencies")
        .then(checkResponse)
        .then((data) => {
            currencySelect.innerHTML = "";
            Object.keys(data).forEach((code) => {
                if (code === "EUR") return;
                const o = document.createElement("option");
                o.value = code;
                o.textContent = code + " – " + data[code];
                currencySelect.append(o);
            });
            currencySelect.value = "USD";
            currencySelect.disabled = false;
        });
}
function loadRates() {
    return fetch("https://api.frankfurter.dev/v1/latest?base=EUR")
        .then(checkResponse)
        .then((data) => {
            rates = data.rates;
            rateDate = data.date;
        });
}
function showConverted() {
    const code = currencySelect.value,
        rate = rates[code],
        value = getTotals().balance;
    if (!rate) {
        convertedText.textContent = "Rate unavailable";
        rateInfo.textContent = "Try again when connected to the internet.";
        return;
    }
    convertedText.textContent = new Intl.NumberFormat("en-IE", { style: "currency", currency: code }).format(
        value * rate
    );
    rateInfo.textContent = "Converted from EUR · 1 EUR = " + rate + " " + code + " · rates dated " + rateDate;
}
function showRateError() {
    currencySelect.innerHTML = "<option>Unavailable</option>";
    currencySelect.disabled = true;
    convertedText.textContent = "Exchange rates unavailable";
    rateInfo.textContent = "Connect to the internet to load reference rates.";
}
currencySelect.addEventListener("change", showConverted);
renderSummary();
renderRecent();
renderCategories();
renderChart();
window.addEventListener("resize", renderChart);
Promise.all([loadCurrencies(), loadRates()]).then(showConverted).catch(showRateError);