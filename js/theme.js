(function () {
    const savedTheme = localStorage.getItem("bcc-theme") || "dark";
    document.documentElement.setAttribute("data-theme", savedTheme === "light" ? "light" : "dark");})
();
