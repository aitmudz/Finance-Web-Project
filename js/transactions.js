const tableBody = document.getElementById("transactionBody");
const emptyMessage = document.getElementById("emptyMessage");
const searchBox = document.getElementById("searchBox");
const typeFilter = document.getElementById("typeFilter");
const sortSelect = document.getElementById("sortSelect");
const resultSummary = document.getElementById("resultSummary");
const formMessage = document.getElementById("formMessage");
const dateInput = document.getElementById("date");

fillCategorySelect(document.getElementById("category"));
dateInput.value = todayISO();
dateInput.max = todayISO();

function getVisibleTransactions() {
  const found = searchTransactions(searchBox.value, typeFilter.value);
  return sortTransactions(found, sortSelect.value);
}

function createRow(t) {
  const row = document.createElement("tr");

  const dateCell = document.createElement("td");
  dateCell.textContent = t.date;
  row.appendChild(dateCell);

  const descCell = document.createElement("td");
  descCell.textContent = t.description;
  if (t.recurring) {
    const badge = document.createElement("span");
    badge.className = "badge";
    badge.textContent = "Monthly";
    descCell.appendChild(badge);
  }
  if (t.notes) {
    descCell.title = t.notes;
  }
  row.appendChild(descCell);

  const catCell = document.createElement("td");
  catCell.textContent = t.category;
  row.appendChild(catCell);

  const amountCell = document.createElement("td");
  amountCell.className = "num " + t.type;
  amountCell.textContent = (t.type === "income" ? "+" : "−") + formatMoney(t.amount);
  row.appendChild(amountCell);

  const actionCell = document.createElement("td");
  const btn = document.createElement("button");
  btn.type = "button";
  btn.className = "btn danger";
  btn.textContent = "Delete";
  btn.dataset.id = t.id;
  btn.setAttribute("aria-label", "Delete " + t.description);
  actionCell.appendChild(btn);
  row.appendChild(actionCell);

  return row;
}

function renderTable() {
  const items = getVisibleTransactions();
  tableBody.innerHTML = "";

  items.forEach(function (t) {
    tableBody.appendChild(createRow(t));
  });

  emptyMessage.hidden = items.length > 0;
  const net = getTotals(items).balance;
  resultSummary.textContent =
    items.length + (items.length === 1 ? " transaction" : " transactions") + " shown · net " + formatMoney(net);
}

function showMessage(text) {
  formMessage.textContent = text;
  setTimeout(function () {
    formMessage.textContent = "";
  }, 3000);
}

function daysAgo(n) {
  const d = new Date();
  d.setDate(d.getDate() - n);
  d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
  return d.toISOString().slice(0, 10);
}

tableBody.addEventListener("click", function (event) {
  const btn = event.target.closest("button.danger");
  if (!btn) {
    return;
  }
  const id = Number(btn.dataset.id);
  const item = findTransaction(id);
  if (item && confirm('Delete "' + item.description + '"?')) {
    deleteTransaction(id);
    renderTable();
  }
});

searchBox.addEventListener("input", renderTable);
typeFilter.addEventListener("change", renderTable);
sortSelect.addEventListener("change", renderTable);

document.getElementById("sampleBtn").addEventListener("click", function () {
  if (transactions.length > 0 && !confirm("You already have transactions. Add the sample ones too?")) {
    return;
  }
  addTransaction({
    description: "Salary",
    amount: 2200,
    date: daysAgo(12),
    category: "Salary",
    type: "income",
    recurring: true
  });
  addTransaction({
    description: "Rent",
    amount: 900,
    date: daysAgo(10),
    category: "Rent",
    type: "expense",
    recurring: true
  });
  addTransaction({ description: "Groceries", amount: 85.4, date: daysAgo(4), category: "Food", type: "expense" });
  addTransaction({ description: "Cinema", amount: 22, date: daysAgo(2), category: "Entertainment", type: "expense" });
  addTransaction({ description: "Bus ticket", amount: 24, date: daysAgo(1), category: "Transport", type: "expense" });
  renderTable();
});

$.validator.addMethod(
  "notFuture",
  function (value, element) {
    return this.optional(element) || value <= todayISO();
  },
  "The date can't be in the future."
);

$("#transactionForm").validate({
  rules: {
    type: { required: true },
    description: { required: true, minlength: 3, maxlength: 40 },
    amount: { required: true, number: true, min: 0.01, max: 1000000 },
    date: { required: true, notFuture: true },
    category: { required: true },
    notes: { maxlength: 200 }
  },
  messages: {
    type: "Choose income or expense.",
    description: {
      required: "Please enter a description.",
      minlength: "Use at least 3 characters.",
      maxlength: "Keep it under 40 characters."
    },
    amount: {
      required: "Please enter an amount.",
      number: "Enter a number, e.g. 12.50.",
      min: "Amount must be greater than zero.",
      max: "That amount looks too large."
    },
    date: { required: "Please choose a date." },
    category: { required: "Please choose a category." },
    notes: { maxlength: "Notes can be at most 200 characters." }
  },

  errorPlacement: function (error, element) {
    if (element.is(":radio")) {
      error.insertAfter(element.closest("fieldset"));
    } else {
      error.insertAfter(element);
    }
  },

  submitHandler: function (form) {
    const item = addTransaction({
      description: form.description.value,
      amount: form.amount.value,
      date: form.date.value,
      category: form.category.value,
      type: form.type.value,
      notes: form.notes.value,
      recurring: form.recurring.checked
    });
    form.reset();
    dateInput.value = todayISO();
    renderTable();
    showMessage("Added " + item.description + " (" + formatMoney(item.amount) + ").");
  }
});

renderTable();
