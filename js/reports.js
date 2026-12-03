const totals = getTotals();
document.getElementById("reportBalance").textContent = formatMoney(totals.balance);
document.getElementById("reportIncome").textContent = formatMoney(totals.income);
document.getElementById("reportExpenses").textContent = formatMoney(totals.expenses);
document.getElementById("reportSavings").textContent = getSavingsRate(totals) + "%";
const categories = Object.entries(spendingByCategory()).sort((a, b) => b[1] - a[1]),
    target = document.getElementById("reportCategories");
target.innerHTML = "";
if (!categories.length) target.innerHTML = '<p class="empty">No expenses recorded yet.</p>';
const max = categories.length ? categories[0][1] : 1;
categories.forEach(([name, value]) => {
    const row = document.createElement("div");
    row.className = "category-row";
    const label = document.createElement("div");
    label.className = "category-label";
    const n = document.createElement("span"),
        v = document.createElement("strong");
    n.textContent = name;
    v.textContent = formatMoney(value);
    label.append(n, v);
    const track = document.createElement("div");
    track.className = "track";
    const fill = document.createElement("div");
    fill.className = "fill";
    fill.style.width = (value / max) * 100 + "%";
    track.append(fill);
    row.append(label, track);
    target.append(row);
});
const comparison = document.getElementById("reportComparison");
const total = totals.income + totals.expenses;
[
    ["Income", totals.income, "positive"],
    ["Expenses", totals.expenses, ""]
].forEach(([label, value, cls]) => {
    const row = document.createElement("p");
    row.innerHTML = "<span>" + label + "</span>";
    row.className = "category-label";
    const amount = document.createElement("strong");
    amount.className = cls;
    amount.textContent = formatMoney(value);
    row.append(amount);
    const track = document.createElement("div");
    track.className = "track";
    const fill = document.createElement("div");
    fill.className = "fill";
    fill.style.width = (total ? (value / total) * 100 : 0) + "%";
    track.append(fill);
    comparison.append(row, track);
});
document.getElementById("exportCsv").addEventListener("click", () => {
    const rows = [
        ["Date", "Description", "Category", "Type", "Amount", "Notes"],
        ...transactions.map((t) => [t.date, t.description, t.category, t.type, t.amount, t.notes || ""])
    ];
    const csv = rows.map((r) => r.map((v) => '"' + String(v).replace(/"/g, '""') + '"').join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8" }),
        url = URL.createObjectURL(blob),
        a = document.createElement("a");
    a.href = url;
    a.download = "bc-capital-transactions.csv";
    a.click();
    URL.revokeObjectURL(url);
    document.getElementById("exportMessage").textContent = "CSV export created.";
});
