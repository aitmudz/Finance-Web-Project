const API_BASE = "https://api.frankfurter.dev/v2";
const fromSelect = document.getElementById("fromCurrency");
const toSelect = document.getElementById("toCurrency");
const amountInput = document.getElementById("amountInput");
const form = document.getElementById("converterForm");
const statusText = document.getElementById("converterStatus");
const resultText = document.getElementById("conversionResult");
const caption = document.getElementById("conversionCaption");
const rateDetails = document.getElementById("rateDetails");
const rateDate = document.getElementById("rateDate");
const convertButton = document.getElementById("convertButton");
let currencyNames = {};

function formatCurrency(value, code) {
 return new Intl.NumberFormat("en-IE", { style: "currency", currency: code, maximumFractionDigits: 2 }).format(value);
}
function setStatus(message, isError = false) {
 statusText.textContent = message;
 statusText.classList.toggle("negative", isError);
 statusText.classList.toggle("positive", !isError);
}
async function loadCurrencies() {
 try {
  const response = await fetch("https://api.frankfurter.dev/v1/currencies");
  if (!response.ok) throw new Error(`Currency list request failed (${response.status})`);
  const data = await response.json();
  currencyNames = data;
  const codes = Object.keys(data).sort();
  [fromSelect, toSelect].forEach((select) => {
   select.innerHTML = "";
   codes.forEach((code) => {
    const option = document.createElement("option");
    option.value = code;
    option.textContent = `${code} — ${data[code]}`;
    select.appendChild(option);
   });
  });
  fromSelect.value = "EUR";
  toSelect.value = "USD";
  setStatus(`${codes.length} currencies available. Enter an amount and convert.`);
 } catch (error) {
  setStatus("Could not load currencies. Check your internet connection and refresh the page.", true);
  fromSelect.innerHTML = '<option value="EUR">EUR — Euro</option>';
  toSelect.innerHTML = '<option value="USD">USD — US Dollar</option>';
  fromSelect.value = "EUR";
  toSelect.value = "USD";
 }
}
async function convertCurrency(event) {
 if (event) event.preventDefault();
 const amount = Number(amountInput.value),
  from = fromSelect.value,
  to = toSelect.value;
 if (!Number.isFinite(amount) || amount <= 0) {
  setStatus("Please enter an amount greater than zero.", true);
  amountInput.focus();
  return;
 }
 if (!from || !to) {
  setStatus("Please select both currencies.", true);
  return;
 }
 convertButton.disabled = true;
 convertButton.textContent = "Getting rate…";
 setStatus("Fetching the latest available reference rate…");
 try {
  if (from === to) {
   resultText.textContent = formatCurrency(amount, to);
   caption.textContent = `${formatCurrency(amount, from)} equals`;
   rateDetails.textContent = `1 ${from} = 1 ${to}`;
   rateDate.textContent = "No exchange needed because both currencies are the same.";
   setStatus("Conversion complete.");
   return;
  }
  const response = await fetch(`${API_BASE}/rate/${encodeURIComponent(from)}/${encodeURIComponent(to)}`);
  if (!response.ok) {
   let message = `Exchange rate request failed (${response.status}).`;
   try {
    const detail = await response.json();
    if (detail.message) message = detail.message;
   } catch (e) {}
   throw new Error(message);
  }
  const data = await response.json();
  if (typeof data.rate !== "number" || !Number.isFinite(data.rate))
   throw new Error("The API returned an invalid exchange rate.");
  const converted = amount * data.rate;
  caption.textContent = `${formatCurrency(amount, from)} equals`;
  resultText.textContent = formatCurrency(converted, to);
  rateDetails.textContent = `1 ${from} = ${new Intl.NumberFormat("en-IE", { maximumSignificantDigits: 8 }).format(data.rate)} ${to}`;
  rateDate.textContent = `Rate date: ${data.date}. Source: Frankfurter API (daily reference rate).`;
  setStatus("Conversion complete.");
 } catch (error) {
  setStatus(`${error.message} Please try again later.`, true);
  resultText.textContent = "—";
  rateDetails.textContent = "A conversion could not be calculated.";
  rateDate.textContent = "";
 } finally {
  convertButton.disabled = false;
  convertButton.innerHTML = '<i class="fa-solid fa-calculator"></i> Convert';
 }
}
form.addEventListener("submit", convertCurrency);
document.getElementById("swapCurrencies").addEventListener("click", () => {
 const previous = fromSelect.value;
 fromSelect.value = toSelect.value;
 toSelect.value = previous;
 convertCurrency();
});
amountInput.addEventListener("input", () => {
 if (amountInput.value && Number(amountInput.value) > 0) setStatus("Ready to convert.");
});
loadCurrencies();