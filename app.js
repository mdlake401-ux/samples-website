// Paitu 420 - shared site interactions
function changeLanguage(lang) {
  document.documentElement.lang = lang === "en" ? "en" : "bn";
  localStorage.setItem("paitu_lang", lang);
  showToast(lang === "en" ? "Language preference saved" : "ভাষার পছন্দ সেভ হয়েছে");
}
function changeTheme(theme) {
  if (!["dark", "light", "royal"].includes(theme)) return;
  document.documentElement.dataset.theme = theme;
  localStorage.setItem("paitu_theme", theme);
}
function toggleMenu() {
  document.getElementById("main-nav")?.classList.toggle("open");
}
function showToast(message) {
  let toast = document.getElementById("toast");
  if (!toast) {
    toast = document.createElement("div");
    toast.id = "toast";
    document.body.appendChild(toast);
  }
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(window.__paituToastTimer);
  window.__paituToastTimer = setTimeout(() => toast.classList.remove("show"), 2200);
}
document.addEventListener("DOMContentLoaded", () => {
  const theme = localStorage.getItem("paitu_theme") || "dark";
  document.documentElement.dataset.theme = theme;
  const themeSelect = document.getElementById("theme-switcher");
  if (themeSelect) themeSelect.value = theme;
  const lang = localStorage.getItem("paitu_lang") || "bn";
  const langSelect = document.getElementById("lang-switcher");
  if (langSelect) langSelect.value = lang;
});

// Safe arithmetic parser: supports numbers, + - * / % and parentheses.
// No eval() or Function() execution.
function safeCalculate(input) {
  const tokens = input.match(/\d+(?:\.\d+)?|[()+\-*/%]/g);
  if (!tokens || tokens.join("") !== input.replace(/\s+/g, "")) throw new Error("Invalid expression");
  let i = 0;
  function expression() {
    let value = term();
    while (tokens[i] === "+" || tokens[i] === "-") {
      const op = tokens[i++];
      const rhs = term();
      value = op === "+" ? value + rhs : value - rhs;
    }
    return value;
  }
  function term() {
    let value = factor();
    while (["*", "/", "%"].includes(tokens[i])) {
      const op = tokens[i++];
      const rhs = factor();
      if ((op === "/" || op === "%") && rhs === 0) throw new Error("Division by zero");
      value = op === "*" ? value * rhs : op === "/" ? value / rhs : value % rhs;
    }
    return value;
  }
  function factor() {
    if (tokens[i] === "+" || tokens[i] === "-") {
      const sign = tokens[i++] === "-" ? -1 : 1;
      return sign * factor();
    }
    if (tokens[i] === "(") {
      i++;
      const value = expression();
      if (tokens[i++] !== ")") throw new Error("Missing parenthesis");
      return value;
    }
    const token = tokens[i++];
    if (!token || !/^\d+(?:\.\d+)?$/.test(token)) throw new Error("Expected number");
    return Number(token);
  }
  const result = expression();
  if (i !== tokens.length || !Number.isFinite(result)) throw new Error("Invalid result");
  return Number(result.toFixed(10));
}
