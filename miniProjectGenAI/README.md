# B&C Capital — GenAI-enhanced version

This folder is the enhanced copy of the original client-side finance project. The original source folder is kept separate and unchanged.

## Run the application

1. Keep the folder structure intact.
2. Open `index.html` in a modern browser. For the most reliable local testing, use a simple local development server (for example, VS Code Live Server).
3. The currency converter requires an internet connection to contact the public Frankfurter API. Other finance data is stored in this browser using `localStorage`.

## Pages

- `index.html` — dashboard, cash-flow visualisations, savings allocation and smart insights.
- `transactions.html` — add, search, filter, sort and delete transactions.
- `budget-planner.html` — create and review monthly category budgets.
- `financeReport.html` — spending report and CSV export.
- `converter.html` — currency conversion using the Frankfurter public API.
- `settings.html` — account display preferences and appearance.

## GenAI enhancement

The added `js/insights.js` module creates explainable, rule-based observations from the current month's transactions and saved category budgets. It reports cash flow, the largest expense category and budget overruns. It does not call an AI service and does not transmit financial data; all calculations run in the browser. The enhancement is deliberately transparent and should not be described as personalised financial advice.

See `docs/AI_USAGE_RECORD.md` for the prompt, implementation summary, items not changed and reflection notes to complete.
