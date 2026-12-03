const budgetForm = document.getElementById("budgetForm");
const categorySelect = document.getElementById("budgetCategory");
const budgetAmountInput = document.getElementById("budgetAmount");
const budgetList = document.getElementById("budgetList");
const budgetMessage = document.getElementById("budgetMessage");

CATEGORIES.filter(function (category) {
    return category !== "Salary";
}).forEach(function (category) {
    const option = document.createElement("option");
    option.value = category;
    option.textContent = category;
    categorySelect.appendChild(option);
});

function currentMonthKey() {
    const now = new Date();
    return now.getFullYear() + "-" + String(now.getMonth() + 1).padStart(2, "0");
}

function getCategoryMonthlySpend(category) {
    return transactions
        .filter(function (transaction) {
            return (
                transaction.type === "expense" &&
                transaction.category === category &&
                transaction.date.slice(0, 7) === currentMonthKey()
            );
        })
        .reduce(function (total, transaction) {
            return total + Number(transaction.amount);
        }, 0);
}

function renderBudgets() {
    const entries = Object.entries(budgets || {});
    const totalLimit = entries.reduce((sum, entry) => sum + Number(entry[1]), 0);
    const monthExpenses = transactions
        .filter(function (transaction) {
            return transaction.type === "expense" && transaction.date.slice(0, 7) === currentMonthKey();
        })
        .reduce((sum, transaction) => sum + Number(transaction.amount), 0);

    document.getElementById("totalBudget").textContent = formatMoney(totalLimit);
    document.getElementById("totalSpent").textContent = formatMoney(monthExpenses);
    const remaining = document.getElementById("remainingBudget");
    remaining.textContent = formatMoney(totalLimit - monthExpenses);
    remaining.classList.toggle("negative", monthExpenses > totalLimit);
    document.getElementById("budgetCount").textContent = entries.length;
    document.getElementById("budgetMonth").textContent = new Date().toLocaleDateString("en-IE", {
        month: "long",
        year: "numeric"
    });

    budgetList.innerHTML = "";
    if (!entries.length) {
        budgetList.innerHTML = '<p class="empty">No budgets created yet. Add a category limit to get started.</p>';
        return;
    }

    entries
        .sort((a, b) => a[0].localeCompare(b[0]))
        .forEach(function (entry) {
            const category = entry[0];
            const limit = Number(entry[1]);
            const spent = getCategoryMonthlySpend(category);
            const percent = limit > 0 ? (spent / limit) * 100 : 0;
            const overLimit = percent > 100;

            const item = document.createElement("div");
            item.className = "budget-item" + (overLimit ? " over" : "");
            const top = document.createElement("div");
            top.className = "budget-top";
            const title = document.createElement("strong");
            title.textContent = category;
            const figures = document.createElement("span");
            figures.textContent = formatMoney(spent) + " / " + formatMoney(limit);
            top.append(title, figures);

            const track = document.createElement("div");
            track.className = "track";
            track.setAttribute("role", "progressbar");
            track.setAttribute("aria-label", category + " budget used");
            track.setAttribute("aria-valuemin", "0");
            track.setAttribute("aria-valuemax", "100");
            track.setAttribute("aria-valuenow", Math.min(100, Math.round(percent)));
            const fill = document.createElement("div");
            fill.className = "fill";
            fill.style.width = Math.min(100, percent) + "%";
            track.appendChild(fill);

            const foot = document.createElement("div");
            foot.className = "budget-foot";
            const progress = document.createElement("span");
            progress.textContent = Math.round(percent) + "% used";
            const balance = document.createElement("span");
            balance.textContent = overLimit
                ? "Over by " + formatMoney(spent - limit)
                : formatMoney(limit - spent) + " left";
            foot.append(progress, balance);

            const remove = document.createElement("button");
            remove.type = "button";
            remove.className = "btn danger";
            remove.textContent = "Remove";
            remove.addEventListener("click", function () {
                if (confirm("Remove the " + category + " budget?")) {
                    delete budgets[category];
                    saveData(BUDGET_KEY, budgets);
                    renderBudgets();
                    budgetMessage.textContent = category + " budget removed.";
                }
            });
            item.append(top, track, foot, remove);
            budgetList.appendChild(item);
        });
}

budgetForm.addEventListener("submit", function (event) {
    event.preventDefault();
    const category = categorySelect.value;
    const amount = Number(budgetAmountInput.value);
    if (!category || !Number.isFinite(amount) || amount <= 0 || amount > 1000000) {
        budgetMessage.textContent = "Choose a category and enter a valid monthly limit.";
        return;
    }
    budgets[category] = Math.round(amount * 100) / 100;
    saveData(BUDGET_KEY, budgets);
    budgetForm.reset();
    budgetMessage.textContent = category + " budget saved successfully.";
    renderBudgets();
});

renderBudgets();