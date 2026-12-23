"use strict";

// Browser-only demo account adapter. Replace these operations with authenticated
// Flask requests and server-side sessions when the backend is available.
window.TraceAuth = (() => {
  const ACCOUNTS = "traceqa-accounts-v1";
  const SESSION = "traceqa-session-v1";
  const guest = { id: "guest", name: "Demo workspace", email: "Guest access" };
  const shell = document.querySelector("#auth-shell");
  const app = document.querySelector(".app-shell");
  const skipLink = document.querySelector("#skip-link");
  let sessionId = null;
  let activeMode = null;

  function accounts() {
    return JSON.parse(localStorage.getItem(ACCOUNTS) || "[]");
  }

  function current() {
    if (sessionId === "guest") return guest;
    try {
      const id = sessionStorage.getItem(SESSION);
      if (id === "guest") return guest;
      const account = accounts().find(item => item.id === id);
      return account ? { id: account.id, name: account.name, email: account.email } : null;
    } catch {
      return null;
    }
  }

  function openSession(id) {
    sessionStorage.setItem(SESSION, id);
    sessionId = id;
    TracePages.go("overview", true);
  }

  function signOut() {
    sessionId = null;
    try { sessionStorage.removeItem(SESSION); } catch { /* storage may be unavailable */ }
    TracePages.go("login", true);
  }

  function bytesToHex(bytes) {
    return Array.from(bytes, byte => byte.toString(16).padStart(2, "0")).join("");
  }

  async function passwordVerifier(password, salt) {
    const cryptoAPI = window.crypto;
    if (!cryptoAPI?.subtle) {
      throw new Error("Browser cryptography is unavailable. Open TraceQA in a modern browser or choose guest access.");
    }
    const encoder = new TextEncoder();
    const key = await cryptoAPI.subtle.importKey("raw", encoder.encode(password), "PBKDF2", false, ["deriveBits"]);
    const bits = await cryptoAPI.subtle.deriveBits({
      name: "PBKDF2", hash: "SHA-256", iterations: 180000,
      salt: encoder.encode(salt)
    }, key, 256);
    return bytesToHex(new Uint8Array(bits));
  }

  const logo = '<span class="brand-mark" aria-hidden="true"><svg viewBox="0 0 32 32" fill="none"><path d="M6 8h20v5H6zM6 19h13v5H6z" fill="currentColor"/><path d="m20 21 3 3 6-7" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg></span><span>Trace<span class="brand-accent">QA</span><small>Evidence-based testing</small></span>';
  const arrow = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 12h15m-6-6 6 6-6 6"/></svg>';

  function passwordField(id, label, autocomplete, hint = "") {
    return '<div class="field auth-field"><label for="' + id + '">' + label + '</label>'
      + '<div class="password-wrap"><input id="' + id + '" name="' + id + '" type="password" autocomplete="' + autocomplete + '" placeholder="Enter your password" required maxlength="128">'
      + '<button type="button" class="password-toggle" aria-label="Show ' + label.toLowerCase() + '" aria-controls="' + id + '" aria-pressed="false">Show</button></div>'
      + (hint ? '<p class="hint">' + hint + '</p>' : '') + '</div>';
  }

  function presentation() {
    return '<aside class="auth-aside" aria-label="About TraceQA">'
      + '<a class="brand auth-brand" href="#login" aria-label="TraceQA login">' + logo + '</a>'
      + '<div class="auth-intro"><p class="auth-kicker"><span></span>Automated web application testing</p>'
      + '<h2>From failed test<br>to <em>clear evidence.</em></h2>'
      + '<p>Investigate the cause of a web application failure and review diagnoses with the evidence behind them.</p>'
      + '<div class="auth-diagram" aria-label="Illustrative test workflow">'
      + '<div class="diagram-top"><span>Workflow execution</span><span class="diagram-tag"><i></i> Evidence captured</span></div>'
      + '<div class="diagram-line"><span class="diagram-icon">01</span><div><strong>Run a test</strong><small>Login / Registration workflow</small></div><span class="diagram-fail">Failed</span></div>'
      + '<div class="diagram-line"><span class="diagram-icon">02</span><div><strong>Inspect the diagnosis</strong><small>Original prediction and evidence</small></div><span class="diagram-confidence">61%</span></div>'
      + '<div class="diagram-line"><span class="diagram-icon">03</span><div><strong>Review the diagnosis</strong><small>Confidence-guided priority</small></div><span class="diagram-review">In review</span></div>'
      + '</div></div><p class="auth-aside-footer">Research prototype <span></span> Web testing &amp; diagnosis</p></aside>';
  }

  function show(mode) {
    app.hidden = true;
    document.querySelector("#main").replaceChildren();
    shell.hidden = false;
    skipLink.href = "#auth-content";
    if (activeMode === mode && shell.childElementCount) return;
    activeMode = mode;
    const registering = mode === "register";
    document.title = (registering ? "Register" : "Sign in") + " | TraceQA";
    shell.innerHTML = presentation() + '<div class="auth-pane">'
      + '<a class="brand auth-mobile-brand" href="#login" aria-label="TraceQA login">' + logo + '</a>'
      + '<div class="auth-top"><span class="auth-demo"><i></i> Demo workspace</span><span>' + (registering ? 'Already registered? <a href="#login">Sign in</a>' : 'New to TraceQA? <a href="#register">Create account</a>') + '</span></div>'
      + '<main class="auth-content" id="auth-content" tabindex="-1">'
      + '<div class="auth-heading"><h1>' + (registering ? 'Create your account' : 'Welcome back') + '</h1><p>' + (registering ? 'Set up your demo testing workspace.' : 'Sign in to your testing workspace.') + '</p></div>'
      + '<form id="auth-form" class="auth-form">'
      + (registering ? '<div class="field auth-field"><label for="full-name">Full name</label><input id="full-name" name="full-name" type="text" placeholder="Your name" autocomplete="name" minlength="2" maxlength="80" required></div>' : '')
      + '<div class="field auth-field"><label for="email">Email address</label><input id="email" name="email" type="email" placeholder="tester@example.com" autocomplete="email" maxlength="254" required></div>'
      + passwordField("password", "Password", registering ? "new-password" : "current-password", registering ? "Use at least 8 characters." : "")
      + (registering ? passwordField("confirm-password", "Confirm password", "new-password") : '')
      + '<p id="auth-error" class="auth-error" role="alert" hidden></p>'
      + '<button class="button primary auth-submit" type="submit">' + (registering ? 'Create account' : 'Sign in') + arrow + '</button>'
      + '</form><div class="auth-separator"><span></span>or<span></span></div>'
      + '<button class="button auth-guest" id="guest-access" type="button">Explore as a guest ' + arrow + '</button>'
      + '<p class="auth-local"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 10v6M12 7h.01" stroke-linecap="round"/></svg><span>Local demonstration. Use sample details and a unique demo password. Accounts are stored only in this browser.</span></p>'
      + '</main><footer class="auth-footer">TraceQA · Research prototype</footer></div>';

    shell.querySelectorAll(".password-toggle").forEach(button => {
      button.addEventListener("click", () => {
        const input = document.getElementById(button.getAttribute("aria-controls"));
        const visible = input.type === "password";
        input.type = visible ? "text" : "password";
        button.textContent = visible ? "Hide" : "Show";
        button.setAttribute("aria-pressed", String(visible));
        button.setAttribute("aria-label", (visible ? "Hide " : "Show ") + (input.id === "confirm-password" ? "confirm password" : "password"));
      });
    });
    shell.querySelector("#auth-form").addEventListener("submit", event => submit(event, registering));
    shell.querySelector("#guest-access").addEventListener("click", () => {
      try { openSession("guest"); }
      catch {
        sessionId = "guest";
        TracePages.go("overview", true);
      }
    });
  }

  async function submit(event, registering) {
    event.preventDefault();
    const form = event.currentTarget;
    const error = form.querySelector("#auth-error");
    const button = form.querySelector("button[type=submit]");
    const originalText = button.innerHTML;
    const name = registering ? form.elements["full-name"].value.trim() : "";
    const email = form.elements.email.value.trim().toLowerCase();
    const password = form.elements.password.value;
    error.hidden = true;
    button.disabled = true;
    button.textContent = registering ? "Creating account…" : "Signing in…";
    try {
      const records = accounts();
      const existing = records.find(item => item.email === email);
      if (registering) {
        if (name.length < 2) throw new Error("Enter a name with at least two characters.");
        if (password.length < 8) throw new Error("Use at least 8 characters for your password.");
        if (password !== form.elements["confirm-password"].value) throw new Error("Your passwords do not match.");
        if (existing) throw new Error("An account with this email already exists. Sign in instead.");
        if (!window.crypto?.getRandomValues) throw new Error("Browser cryptography is unavailable. Try guest access.");
        const id = bytesToHex(crypto.getRandomValues(new Uint8Array(16)));
        const salt = bytesToHex(crypto.getRandomValues(new Uint8Array(16)));
        const verifier = await passwordVerifier(password, salt);
        if (!form.isConnected) return;
        // Re-read before saving, since password verification is asynchronous.
        const latest = accounts();
        if (latest.some(item => item.email === email)) throw new Error("An account with this email already exists.");
        latest.push({ id, name, email, salt, verifier });
        localStorage.setItem(ACCOUNTS, JSON.stringify(latest));
        openSession(id);
      } else {
        if (!existing || await passwordVerifier(password, existing.salt) !== existing.verifier) {
          throw new Error("The email address or password is incorrect.");
        }
        if (!form.isConnected) return;
        openSession(existing.id);
      }
    } catch (failure) {
      if (!form.isConnected) return;
      error.textContent = failure instanceof DOMException ? "Browser storage is unavailable. Try guest access." : failure.message;
      error.hidden = false;
    } finally {
      button.disabled = false;
      button.innerHTML = originalText;
    }
  }

  function showWorkspace(account) {
    activeMode = null;
    shell.hidden = true;
    shell.replaceChildren();
    app.hidden = false;
    skipLink.href = "#main";
    document.querySelector("#account-name").textContent = account.name;
    document.querySelector("#account-email").textContent = account.email;
    document.querySelector("#account-avatar").textContent = account.id === "guest" ? "QA" :
      account.name.split(/\s+/).slice(0, 2).map(word => word[0].toUpperCase()).join("");
  }

  document.querySelector("#signout").addEventListener("click", signOut);
  return { current, show, showWorkspace, signOut };
})();

