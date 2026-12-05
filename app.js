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

async function requestAccountApi(path, body) {
  let response;
  try {
    response = await fetch(path, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "same-origin",
      body: JSON.stringify(body),
    });
  } catch (error) {
    console.error("Could not reach the account service.", error);
    throw new Error("Could not reach the app server. Make sure it is running and try again.");
  }

  let result;
  try {
    result = await response.json();
  } catch (error) {
    console.error("The account service returned an unreadable response.", error);
    throw new Error("The server returned an unreadable response. Please try again.");
  }

  if (!response.ok) {
    throw new Error(result?.error || "The account request failed. Please try again.");
  }
  return result;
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
  const phone = registerForm.elements.phone.value.trim();
  const password = registerForm.elements.password.value;
  const confirmPassword = registerForm.elements.confirmPassword.value;

  if (normalizePhone(phone).length < 7 || normalizePhone(phone).length > 15) {
    setMessage("Enter a phone number with 7 to 15 digits.", "error");
    registerForm.elements.phone.focus();
    return;
  }

  if (password !== confirmPassword) {
    setMessage("Passwords do not match. Please try again.", "error");
    registerForm.elements.confirmPassword.focus();
    return;
  }

  const submitButton = registerForm.querySelector('button[type="submit"]');
  submitButton.disabled = true;
  setMessage("Creating your account...");

  try {
    const result = await requestAccountApi("/api/accounts/register", {
      name,
      email,
      phone,
      password,
    });
    registerForm.reset();
    showForm("login");
    setMessage(result.message, "success");
  } catch (error) {
    setMessage(error.message || "Account registration failed. Please try again.", "error");
  } finally {
    submitButton.disabled = false;
  }
});

loginForm.addEventListener("submit", async (event) => {
  event.preventDefault();

  if (!loginForm.checkValidity()) {
    loginForm.reportValidity();
    return;
  }

  const identifier = loginForm.elements.identifier.value.trim();
  const password = loginForm.elements.password.value;
  const submitButton = loginForm.querySelector('button[type="submit"]');
  submitButton.disabled = true;
  setMessage("Logging in...");

  try {
    await requestAccountApi("/api/accounts/login", { identifier, password });
    window.location.assign("index.html");
  } catch (error) {
    setMessage(error.message || "Login failed. Please try again.", "error");
  } finally {
    submitButton.disabled = false;
  }
});
