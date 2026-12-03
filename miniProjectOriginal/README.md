# Finance Web Project Structure
B&C Capital is a client-side personal finance web application. It allows users to record income and expenses, organise spending by category, set
monthly budgets, review financial summaries, and convert currencies using reference-rate data from the Frankfurter API.

This folder contains the original project code.
# Main features
-Dashboard (index.html) -- financial overview, recent activity,
savings information and a spending chart.

-Transactions (transactions.html) -- add and manage income and expense transactions, search and filter the transaction list, sort
records, and validate the transaction form using jQuery Validation.

-Budget Planner (budget-planner.html) -- create and remove monthly category budgets and view spending against each budget.

-Finance Reports (financeReport.html) -- view financial report information and export transaction data as a CSV file.

-Currency Converter (converter.html) -- convert between supported currencies using exchange-rate data from the Frankfurter
API.

-Settings (settings.html) -- manage application preferences including the colour theme.

# How to run the project
1. Download or clone the project folder.
2. Keep the css and js folders in the same directory as the HTML
   pages.
3. Open index.html in a modern web browser.
4. Use the navigation menu to open the other sections.

An internet connection is required for the externally hosted libraries/icons and the currency converter API. The other main features
use information stored in the browser.