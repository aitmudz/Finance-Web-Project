/*
 * GenAI enhancement: explainable, rule-based dashboard insights.
 * This script does not send personal financial data to an external service.
 */
(function () {
    "use strict";

    const list = document.getElementById("smartInsights");
    if (!list) return;

    const money = (value) => formatMoney(value);

    function getCurrentMonthTransactions() {
        const now = new Date();
        const key = now.getFullYear() + "-" + String(now.getMonth() + 1).padStart(2, "0");
        return transactions.filter((item) => String(item.date).slice(0, 7) === key);
    }

    function createInsight(title, message) {
        const item = document.createElement("li");
        item.className = "insight-item";
        const heading = document.createElement("strong");
        heading.textContent = title;
        const detail = document.createElement("span");
        detail.textContent = message;
        item.append(heading, detail);
        return item;
    }

    function buildInsights() {
        const monthItems = getCurrentMonthTransactions();
        const income = monthItems
            .filter((item) => item.type === "income")
            .reduce((sum, item) => sum + Number(item.amount || 0), 0);
        const expenses = monthItems
            .filter((item) => item.type === "expense")
            .reduce((sum, item) => sum + Number(item.amount || 0), 0);
        const byCategory = {};

        monthItems.filter((item) => item.type === "expense").forEach((item) => {
            byCategory[item.category] = (byCategory[item.category] || 0) + Number(item.amount || 0);
        });

        const insights = [];
        if (!monthItems.length) {
            insights.push(["Start with this month", "Add an income or expense transaction to generate observations about your current month."]);
        } else {
            const net = income - expenses;
            if (income > 0) {
                const rate = Math.round((net / income) * 100);
                insights.push(["Monthly cash flow", net >= 0
                    ? "You have recorded " + money(net) + " more income than expenses this month (" + rate + "% of recorded income)."
                    : "Recorded expenses are " + money(Math.abs(net)) + " higher than income this month."]);
            } else {
                insights.push(["Income not recorded", "No income has been recorded for this month, so a savings rate cannot be calculated."]);
            }

            const top = Object.entries(byCategory).sort((a, b) => b[1] - a[1])[0];
            if (top) {
                const share = expenses > 0 ? Math.round((top[1] / expenses) * 100) : 0;
                insights.push(["Largest expense category", top[0] + " is your largest recorded expense category at " + money(top[1]) + " (" + share + "% of this month's expenses)."]);
            } else {
                insights.push(["No expenses recorded", "You have not recorded any expenses for the current month."]);
            }

            let savedBudgets = {};
            try { savedBudgets = JSON.parse(localStorage.getItem(BUDGET_KEY) || "{}"); } catch (error) { savedBudgets = {}; }
            const budgetChecks = Object.entries(savedBudgets).map(([category, limit]) => {
                const spent = byCategory[category] || 0;
                return { category, limit: Number(limit), spent };
            }).filter((entry) => Number.isFinite(entry.limit) && entry.limit > 0);
            const over = budgetChecks.filter((entry) => entry.spent > entry.limit);
            if (over.length) {
                const first = over.sort((a, b) => (b.spent - b.limit) - (a.spent - a.limit))[0];
                insights.push(["Budget check", first.category + " is over its saved monthly limit by " + money(first.spent - first.limit) + ". Review the budget planner for details."]);
            } else if (budgetChecks.length) {
                insights.push(["Budget check", "None of your saved category budgets are over their limits based on this month's recorded expenses."]);
            } else {
                insights.push(["Set a category budget", "Create category limits in the Budget Planner to compare planned amounts with recorded spending."]);
            }
        }

        list.replaceChildren(...insights.map(([title, message]) => createInsight(title, message)));
    }

    buildInsights();
})();
