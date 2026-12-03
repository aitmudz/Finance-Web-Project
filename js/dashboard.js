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
            const li = document.createElement("li");
            const left = document.createElement("div");
            left.className = "activity-left";

            const icon = document.createElement("span");
            icon.className = "activity-icon";
            icon.innerHTML =
                t.type === "income"
                    ? '<i class="fa-solid fa-arrow-down"></i>'
                    : '<i class="fa-solid fa-bag-shopping"></i>';

            const details = document.createElement("div");
            const name = document.createElement("div");
            const meta = document.createElement("div");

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

    if (!transactions.length) {
        list.innerHTML = '<li class="empty">No transactions yet. Add your first transaction to see it here.</li>';
    }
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

        const title = document.createElement("span");
        const value = document.createElement("strong");

        title.textContent = name;
        value.textContent = formatMoney(amount);
        label.append(title, value);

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

function currentMonthKey() {
    const d = new Date();
    return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0");
}

function renderChart() {
    const canvas = document.getElementById("cashFlowChart");
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    const width = Math.max(300, canvas.parentElement.clientWidth || 300);
    const height = 250;
    const ratio = window.devicePixelRatio || 1;

    canvas.width = width * ratio;
    canvas.height = height * ratio;
    canvas.style.width = "100%";
    canvas.style.height = height + "px";

    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    ctx.clearRect(0, 0, width, height);

    const months = [];

    for (let i = 5; i >= 0; i--) {
        const d = new Date();
        d.setDate(1);
        d.setMonth(d.getMonth() - i);

        months.push({
            key: d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0"),
            label: d.toLocaleString("en-IE", { month: "short" }),
            income: 0,
            expense: 0
        });
    }

    transactions.forEach((t) => {
        const month = months.find((m) => m.key === String(t.date).slice(0, 7));

        if (month && t.type === "income") {
            month.income += Number(t.amount) || 0;
        }

        if (month && t.type === "expense") {
            month.expense += Number(t.amount) || 0;
        }
    });

    const active = months.some((m) => m.income || m.expense);
    document.getElementById("chartFallback").hidden = active;

    const insight = document.getElementById("chartInsight");

    if (!active) {
        insight.textContent = "Add transactions dated within the last six months to see your monthly money flow.";
        return;
    }

    const left = 52,
        right = 14,
        top = 18,
        bottom = 34;
    const plotW = width - left - right;
    const plotH = height - top - bottom;
    const base = top + plotH;

    const max = Math.max(1, ...months.map((m) => Math.max(m.income, m.expense))) * 1.15;
    const group = plotW / 6;
    const bar = Math.min(17, group * 0.25);

    ctx.font = "10px DM Sans,sans-serif";
    ctx.textAlign = "right";

    for (let i = 0; i <= 4; i++) {
        const value = (max * i) / 4;
        const y = base - (value / max) * plotH;

        ctx.strokeStyle = "rgba(130,149,173,.2)";
        ctx.beginPath();
        ctx.moveTo(left, y);
        ctx.lineTo(width - right, y);
        ctx.stroke();

        ctx.fillStyle = "#91a2b8";
        ctx.fillText(formatAxisMoney(value), left - 7, y + 3);
    }

    months.forEach((m, i) => {
        const x = left + group * i + group / 2;
        const incomeHeight = (m.income / max) * plotH;
        const expenseHeight = (m.expense / max) * plotH;

        ctx.fillStyle = "#25c58a";
        ctx.fillRect(x - bar - 2, base - incomeHeight, bar, incomeHeight);

        ctx.fillStyle = "#4385df";
        ctx.fillRect(x + 2, base - expenseHeight, bar, expenseHeight);

        ctx.fillStyle = "#91a2b8";
        ctx.textAlign = "center";
        ctx.fillText(m.label, x, height - 11);
    });

    const totals = months.reduce(
        (result, m) => ({
            income: result.income + m.income,
            expense: result.expense + m.expense
        }),
        { income: 0, expense: 0 }
    );

    insight.textContent =
        "Last six months: " +
        formatMoney(totals.income) +
        " income and " +
        formatMoney(totals.expense) +
        " spending. Net difference: " +
        formatMoney(totals.income - totals.expense) +
        ".";
}

function formatAxisMoney(value) {
    return value >= 1000 ? "€" + (value / 1000).toFixed(1) + "k" : "€" + Math.round(value);
}

const SAVINGS_KEY = "fintrack-monthly-savings";

function getMonthlySavings() {
    try {
        const saved = JSON.parse(localStorage.getItem(SAVINGS_KEY) || "{}");
        return Number(saved[currentMonthKey()]) || 0;
    } catch (error) {
        return 0;
    }
}

function saveMonthlySavings(value) {
    try {
        const saved = JSON.parse(localStorage.getItem(SAVINGS_KEY) || "{}");
        saved[currentMonthKey()] = value;
        localStorage.setItem(SAVINGS_KEY, JSON.stringify(saved));
        return true;
    } catch (error) {
        return false;
    }
}

function renderAllocation() {
    const canvas = document.getElementById("allocationChart");
    if (!canvas) return;

    const month = currentMonthKey();

    const items = transactions.filter((t) => String(t.date).slice(0, 7) === month);

    const income = items.filter((t) => t.type === "income").reduce((sum, t) => sum + Number(t.amount), 0);

    const expenses = items.filter((t) => t.type === "expense").reduce((sum, t) => sum + Number(t.amount), 0);

    const bills = items
        .filter((t) => t.type === "expense" && t.category === "Rent")
        .reduce((sum, t) => sum + Number(t.amount), 0);

    const spending = Math.max(0, expenses - bills);
    const savings = getMonthlySavings();
    const remaining = Math.max(0, income - expenses - savings);

    const values = [
        { name: "Savings", value: savings, color: "#25c58a" },
        { name: "Everyday spending", value: spending, color: "#4385df" },
        { name: "Bills", value: bills, color: "#e5a642" },
        { name: "Remaining", value: remaining, color: "#a78bfa" }
    ];

    const total = values.reduce((sum, item) => sum + item.value, 0);
    const ratio = window.devicePixelRatio || 1;
    const size = 190;

    canvas.width = size * ratio;
    canvas.height = size * ratio;
    canvas.style.width = size + "px";
    canvas.style.height = size + "px";

    const ctx = canvas.getContext("2d");
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    ctx.clearRect(0, 0, size, size);

    let angle = -Math.PI / 2;

    if (total > 0) {
        values.forEach((item) => {
            if (item.value <= 0) return;

            const next = angle + (item.value / total) * Math.PI * 2;

            ctx.beginPath();
            ctx.arc(size / 2, size / 2, 78, angle, next);
            ctx.arc(size / 2, size / 2, 49, next, angle, true);
            ctx.closePath();
            ctx.fillStyle = item.color;
            ctx.fill();

            angle = next;
        });
    } else {
        ctx.beginPath();
        ctx.arc(size / 2, size / 2, 78, 0, Math.PI * 2);
        ctx.arc(size / 2, size / 2, 49, 0, Math.PI * 2, true);
        ctx.fillStyle = "#34445a";
        ctx.fill();
    }

    document.getElementById("allocationTotal").textContent = formatMoney(income);

    const legend = document.getElementById("allocationLegend");
    legend.innerHTML = "";

    values.forEach((item) => {
        const row = document.createElement("div");
        const dot = document.createElement("i");
        const label = document.createElement("span");
        const amount = document.createElement("strong");

        row.className = "allocation-item";
        dot.className = "allocation-swatch";
        dot.style.background = item.color;
        label.textContent = item.name;
        amount.textContent = formatMoney(item.value);

        row.append(dot, label, amount);
        legend.append(row);
    });

    const input = document.getElementById("savingsInput");

    if (input && document.activeElement !== input) {
        input.value = savings || "";
    }

    document.getElementById("savingsMessage").textContent =
        "Savings are your explicit allocation. Remaining is income left after recorded expenses and savings.";
}

function setupSavings() {
    const button = document.getElementById("saveSavings");
    const input = document.getElementById("savingsInput");
    const message = document.getElementById("savingsMessage");

    if (!button || !input || !message) return;

    button.addEventListener("click", function () {
        const value = Number(input.value);

        if (input.value.trim() === "" || !Number.isFinite(value) || value < 0) {
            message.textContent = "Please enter a valid savings amount.";
            return;
        }

        if (saveMonthlySavings(value)) {
            renderAllocation();
            message.textContent = "Your savings allocation has been saved.";
        } else {
            message.textContent = "Could not save your allocation. Check your browser storage settings.";
        }
    });
}

renderSummary();
renderRecent();
renderCategories();
renderChart();
renderAllocation();
setupSavings();

window.addEventListener("resize", renderChart);
