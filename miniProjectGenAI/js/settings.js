const settingsForm = document.getElementById("settingsForm");
const displayNameInput = document.getElementById("displayName");
const currencySelect = document.getElementById("preferredCurrency");
const themeSelect = document.getElementById("themePreference");
const settingsMessage = document.getElementById("settingsMessage");

function applyAppearance(theme) {
    const selected = theme === "light" ? "light" : "dark";
    document.documentElement.setAttribute("data-theme", selected);
    localStorage.setItem("bcc-theme", selected);
}

function loadSettings() {
    const preferences = getPreferences();
    displayNameInput.value = preferences.displayName || "";
    currencySelect.value = preferences.currency || "EUR";
    themeSelect.value = preferences.theme || localStorage.getItem("bcc-theme") || "dark";
    applyAppearance(themeSelect.value);
}

themeSelect.addEventListener("change", function () {
    applyAppearance(themeSelect.value);
});

settingsForm.addEventListener("submit", function (event) {
    event.preventDefault();
    const preferences = {
        displayName: displayNameInput.value.trim(),
        currency: currencySelect.value,
        theme: themeSelect.value
    };
    saveData("fintrack-preferences", preferences);
    applyAppearance(preferences.theme);
    settingsMessage.textContent = "Your settings have been saved.";
});

loadSettings();
