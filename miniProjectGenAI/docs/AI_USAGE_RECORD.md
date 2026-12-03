# GenAI usage record — draft for student verification

> The assignment brief requires evidence of prompts used, AI responses, changes implemented, changes rejected and a reflection on effectiveness. This is a draft record of the assistance used in preparing this enhanced copy. Both team members should review it, correct anything that does not match their actual work.

## Prompt used

“Review the supplied Finance Web Project against the Web Development Client Side mini-project brief. Preserve the original project separately. Suggest and implement a modest, explainable enhancement in a separate GenAI version, keeping the application client-side and documenting the change.”

## AI response / recommendation

The original project already contained a dashboard, transaction CRUD and search/filter/sort, jQuery Validate on the transaction form, budget management, reporting with CSV export, settings, and a public currency API integration. A useful additive enhancement was a dashboard insight panel that summarises current-month cash flow, identifies the largest expense category, and checks saved category budgets for overruns.

## Changes implemented in the GenAI copy

- Added a “Smart money insights” section to `index.html`.
- Added `js/insights.js` to calculate current-month totals, category share and budget status from the existing `transactions` and `budgets` data.
- Added responsive panel styling to `css/style.css`.
- Added explanatory comments, accessibility text and a privacy note: calculations remain in the browser and are not sent to an AI service.
- Added this README and usage record.

## Suggestions not implemented

- Did not add a remote AI/LLM API: it would require credentials and could transmit sensitive financial records.
- Did not add investment recommendations, credit scoring or automated financial advice: these are outside the project's stated scope and could be misleading.
- Did not change the original transaction storage format or rewrite existing pages, reducing the risk of breaking the working project.
- Did not claim that the rule-based insight module itself is an AI model.