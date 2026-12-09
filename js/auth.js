/* =========================================================
   Feature 1 – Login & Sign-up (login.html, signup.html)
   Owner: Youssef Essam – ID: [Youssef ID]
   Note: this is a front-end demo, so accounts are saved in
   the browser's localStorage (there is no server).
   ========================================================= */

// Accepts GIU emails only, e.g. name@student.giu-uni.de or name@giu-uni.de
function isGiuEmail(email) {
  return /^[^\s@]+@([a-z0-9-]+\.)*giu-uni\.de$/i.test(email);
}

// Shows a coloured message box (type = "success", "fail" or "info")
function showMessage(box, type, text) {
  box.className = "message " + type;
  box.textContent = text;
}

// After logging in, go back to the page that sent the user here (only our own pages).
function pageAfterLogin() {
  const next = new URLSearchParams(window.location.search).get("next");
  const isSafe = next && /^[a-z-]+\.html(\?[a-z0-9=&-]*)?$/i.test(next);
  return isSafe ? next : "find-ride.html";
}

// ---------- Sign-up page ----------
const signupForm = document.getElementById("signup-form");

if (signupForm) {
  const nameInput = document.getElementById("su-name");
  const emailInput = document.getElementById("su-email");
  const passInput = document.getElementById("su-password");
  const confirmInput = document.getElementById("su-confirm");
  const signupMessage = document.getElementById("signup-message");

  signupForm.addEventListener("submit", function (e) {
    e.preventDefault(); // stop the page from reloading

    const name = nameInput.value.trim();
    const email = emailInput.value.trim().toLowerCase();
    const password = passInput.value;
    const confirm = confirmInput.value;

    // Check every field (each line shows or clears one error)
    let ok = true;
    ok = setError(nameInput, name.length >= 3 ? "" : "Enter your full name.") && ok;
    ok = setError(emailInput, email === "" ? "Enter your email." :
                              isGiuEmail(email) ? "" : "Use your GIU email (ending in giu-uni.de).") && ok;
    ok = setError(passInput, password.length >= 8 ? "" : "Password must be at least 8 characters.") && ok;
    ok = setError(confirmInput, confirm === "" ? "Confirm your password." :
                                confirm === password ? "" : "Passwords don't match.") && ok;
    if (!ok) return;

    const users = loadData("mashwar_users", []);
    const exists = users.some(function (u) { return u.email === email; });
    if (exists) {
      setError(emailInput, "An account with this email already exists. Log in instead.");
      return;
    }

    users.push({ name: name, email: email, password: password });
    saveData("mashwar_users", users);
    saveData("mashwar_current", email); // log the new user in

    showMessage(signupMessage, "success", "Account created! Taking you to the rides…");
    signupForm.querySelector("button").disabled = true;
    setTimeout(function () { window.location.href = "find-ride.html"; }, 1200);
  });
}

// ---------- Login page ----------
const loginForm = document.getElementById("login-form");

if (loginForm) {
  const emailInput = document.getElementById("login-email");
  const passInput = document.getElementById("login-password");
  const loginMessage = document.getElementById("login-message");

  // Already logged in? Say so.
  const user = getCurrentUser();
  if (user) {
    showMessage(loginMessage, "info", "You are logged in as " + user.name + ".");
  }

  loginForm.addEventListener("submit", function (e) {
    e.preventDefault();
    const email = emailInput.value.trim().toLowerCase();
    const password = passInput.value;

    let ok = true;
    ok = setError(emailInput, email === "" ? "Enter your email." : "") && ok;
    ok = setError(passInput, password === "" ? "Enter your password." : "") && ok;
    if (!ok) return;

    const users = loadData("mashwar_users", []);
    const found = users.find(function (u) { return u.email === email && u.password === password; });

    if (!found) {
      showMessage(loginMessage, "fail", "Wrong email or password.");
      return;
    }

    saveData("mashwar_current", found.email);
    showMessage(loginMessage, "success", "Welcome back, " + found.name + "!");
    setTimeout(function () { window.location.href = pageAfterLogin(); }, 800);
  });

  // Forgot password (simulated – no emails are really sent)
  document.getElementById("forgot-link").addEventListener("click", function (e) {
    e.preventDefault();
    const email = emailInput.value.trim();
    if (!isGiuEmail(email)) {
      setError(emailInput, "Type your GIU email first, then click \"Forgot password?\".");
      return;
    }
    setError(emailInput, "");
    showMessage(loginMessage, "info", "If an account exists for " + email + ", a reset link has been sent.");
  });
}
