// ======================
// CONFIG
// ======================
const ADMIN_PASSWORD = "2792"; // Change this to your own password!

// ======================
// STORAGE HELPERS
// ======================
function getCodes() {
  try {
    return JSON.parse(localStorage.getItem("redirectCodes") || "{}");
  } catch {
    return {};
  }
}

function saveCodes(codes) {
  localStorage.setItem("redirectCodes", JSON.stringify(codes));
}

// ======================
// PUBLIC PAGE (index.html)
// ======================
const codeForm = document.getElementById("codeForm");
if (codeForm) {
  codeForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const input = document.getElementById("codeInput");
    const errorMsg = document.getElementById("errorMsg");
    const code = input.value.trim().toUpperCase();

    if (!code) return;

    const codes = getCodes();
    const url = codes[code];

    if (url) {
      // Valid code → redirect
      window.location.href = url;
    } else {
      errorMsg.textContent = "Invalid code. Please try again.";
      errorMsg.classList.remove("hidden");
      input.value = "";
      input.focus();
      setTimeout(() => errorMsg.classList.add("hidden"), 3000);
    }
  });
}

// ======================
// ADMIN PAGE (admin.html)
// ======================
const loginForm = document.getElementById("loginForm");
const adminSection = document.getElementById("adminSection");
const loginSection = document.getElementById("loginSection");

if (loginForm) {
  // Check if already unlocked this session
  if (sessionStorage.getItem("adminUnlocked") === "true") {
    showAdmin();
  }

  loginForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const password = document.getElementById("passwordInput").value;
    const loginError = document.getElementById("loginError");

    if (password === ADMIN_PASSWORD) {
      sessionStorage.setItem("adminUnlocked", "true");
      showAdmin();
    } else {
      loginError.classList.remove("hidden");
      setTimeout(() => loginError.classList.add("hidden"), 2500);
    }
  });
}

function showAdmin() {
  if (loginSection) loginSection.classList.add("hidden");
  if (adminSection) {
    adminSection.classList.remove("hidden");
    renderCodesList();
  }
}

// Add new code
const addForm = document.getElementById("addForm");
if (addForm) {
  addForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const codeInput = document.getElementById("newCode");
    const urlInput = document.getElementById("newUrl");

    const code = codeInput.value.trim().toUpperCase();
    let url = urlInput.value.trim();

    if (!code || !url) return;

    // Auto-add https:// if missing
    if (!/^https?:\/\//i.test(url)) {
      url = "https://" + url;
    }

    const codes = getCodes();
    codes[code] = url;
    saveCodes(codes);

    codeInput.value = "";
    urlInput.value = "";
    codeInput.focus();
    renderCodesList();
  });
}

// Render list of codes
function renderCodesList() {
  const list = document.getElementById("codesList");
  if (!list) return;

  const codes = getCodes();
  const entries = Object.entries(codes);

  if (entries.length === 0) {
    list.innerHTML = `<div class="empty-state">No codes yet. Add your first one above.</div>`;
    return;
  }

  list.innerHTML = entries
    .map(
      ([code, url]) => `
      <div class="code-item">
        <div class="code-info">
          <div class="code-name">${escapeHtml(code)}</div>
          <div class="code-url" title="${escapeHtml(url)}">${escapeHtml(url)}</div>
        </div>
        <button class="delete-btn" data-code="${escapeHtml(code)}">Delete</button>
      </div>
    `
    )
    .join("");

  // Attach delete handlers
  list.querySelectorAll(".delete-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const code = btn.dataset.code;
      const codes = getCodes();
      delete codes[code];
      saveCodes(codes);
      renderCodesList();
    });
  });
}

// Clear all
const clearAllBtn = document.getElementById("clearAllBtn");
if (clearAllBtn) {
  clearAllBtn.addEventListener("click", () => {
    if (confirm("Are you sure you want to delete ALL codes?")) {
      localStorage.removeItem("redirectCodes");
      renderCodesList();
    }
  });
}

// Helper to prevent XSS
function escapeHtml(text) {
  const div = document.createElement("div");
  div.textContent = text;
  return div.innerHTML;
}
