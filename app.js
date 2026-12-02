const ACCOUNT_STORAGE_KEY = "account-portal-users";

const loginLink = document.querySelector("#login-link");
const registerLink = document.querySelector("#register-link");
const loginForm = document.querySelector("#login-form");
const registerForm = document.querySelector("#register-form");
const message = document.querySelector("#message");

function normalizeEmail(email) {
  return email.trim().toLowerCase();
}

function normalizePhone(phone) {
  return phone.replace(/\D/g, "");
}

function getAccounts() {
  try {
    return JSON.parse(localStorage.getItem(ACCOUNT_STORAGE_KEY)) || [];
  } catch {
    return [];
  }
}

function saveAccounts(accounts) {
  localStorage.setItem(ACCOUNT_STORAGE_KEY, JSON.stringify(accounts));
}

function setMessage(text, type = "") {
  message.textContent = text;
  message.className = `message ${type}`.trim();
}

function showForm(formName) {
  const isLogin = formName === "login";

  loginForm.classList.toggle("active", isLogin);
  registerForm.classList.toggle("active", !isLogin);
  setMessage("");

  const firstInput = (isLogin ? loginForm : registerForm).querySelector("input");
  firstInput.focus();
}

function bytesToHex(bytes) {
  return Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join(
    "",
  );
}

async function hashPassword(password, salt) {
  const encoder = new TextEncoder();
  const keyMaterial = await crypto.subtle.importKey(
    "raw",
    encoder.encode(password),
    "PBKDF2",
    false,
    ["deriveBits"],
  );
  const bits = await crypto.subtle.deriveBits(
    {
      name: "PBKDF2",
      salt: encoder.encode(salt),
      iterations: 100000,
      hash: "SHA-256",
    },
    keyMaterial,
    256,
  );

  return bytesToHex(new Uint8Array(bits));
}

loginLink.addEventListener("click", () => showForm("login"));
registerLink.addEventListener("click", () => showForm("register"));

const initialMode = new URLSearchParams(window.location.search).get("mode");
if (initialMode === "login") {
  showForm("login");
}

document.querySelectorAll(".password-toggle").forEach((button) => {
  button.addEventListener("click", () => {
    const input = document.querySelector(`#${button.dataset.target}`);
    const showPassword = input.type === "password";
    input.type = showPassword ? "text" : "password";
    button.setAttribute("aria-label", showPassword ? "Hide password" : "Show password");
    button.classList.toggle("visible", showPassword);
  });
});

registerForm.addEventListener("submit", async (event) => {
  event.preventDefault();

  if (!registerForm.checkValidity()) {
    registerForm.reportValidity();
    return;
  }

  const name = registerForm.elements.name.value.trim();
  const email = normalizeEmail(registerForm.elements.email.value);
  const phone = normalizePhone(registerForm.elements.phone.value);
  const password = registerForm.elements.password.value;
  const confirmPassword = registerForm.elements.confirmPassword.value;
  const accounts = getAccounts();

  if (phone.length < 7 || phone.length > 15) {
    setMessage("Enter a phone number with 7 to 15 digits.", "error");
    registerForm.elements.phone.focus();
    return;
  }

  if (password !== confirmPassword) {
    setMessage("Passwords do not match. Please try again.", "error");
    registerForm.elements.confirmPassword.focus();
    return;
  }

  if (accounts.some((account) => account.email === email)) {
    setMessage("An account with this email already exists.", "error");
    return;
  }

  if (
    accounts.some(
      (account) => account.phone && normalizePhone(account.phone) === phone,
    )
  ) {
    setMessage("An account with this phone number already exists.", "error");
    return;
  }

  const salt = crypto.randomUUID();
  const passwordHash = await hashPassword(password, salt);

  accounts.push({ name, email, phone, salt, passwordHash });
  saveAccounts(accounts);
  registerForm.reset();
  showForm("login");
  setMessage("Account registered successfully. You can now log in.", "success");
});

loginForm.addEventListener("submit", async (event) => {
  event.preventDefault();

  if (!loginForm.checkValidity()) {
    loginForm.reportValidity();
    return;
  }

  const identifier = loginForm.elements.identifier.value.trim();
  const normalizedEmail = normalizeEmail(identifier);
  const normalizedPhone = normalizePhone(identifier);
  const password = loginForm.elements.password.value;
  const account = getAccounts().find(
    (item) =>
      item.email === normalizedEmail ||
      (item.phone && normalizePhone(item.phone) === normalizedPhone),
  );

  if (!account) {
    setMessage("Email or password is incorrect.", "error");
    return;
  }

  const passwordHash = await hashPassword(password, account.salt);
  if (passwordHash !== account.passwordHash) {
    setMessage("Email or password is incorrect.", "error");
    return;
  }

  localStorage.setItem(
    "account-portal-session",
    JSON.stringify({ name: account.name, email: account.email }),
  );
  window.location.assign("index.html");
});
