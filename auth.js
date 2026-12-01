import { initializeApp } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js";
import {
  createUserWithEmailAndPassword,
  getAuth,
  onAuthStateChanged,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signOut,
} from "https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js";
import {
  addDoc,
  collection,
  getFirestore,
  serverTimestamp,
} from "https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js";
import { firebaseConfig } from "./firebase-config.js";

const authForm = document.querySelector("[data-auth-form]");
const authPanel = document.querySelector("[data-auth-panel]");
const accountSession = document.querySelector("[data-account-session]");
const authMessage = document.querySelector("[data-auth-message]");
const authHeading = document.querySelector("[data-auth-heading]");
const authSubmit = document.querySelector("[data-auth-submit]");
const authSwitchPrompt = document.querySelector("[data-auth-switch-prompt]");
const authSwitch = document.querySelector("[data-auth-switch]");
const passwordReset = document.querySelector("[data-password-reset]");
const signOutButton = document.querySelector("[data-sign-out]");
const signOutMessage = document.querySelector("[data-sign-out-message]");
const newsletterForm = document.querySelector("[data-newsletter-form]");
const newsletterMessage = document.querySelector("[data-newsletter-message]");
const firebaseConfigured = ["apiKey", "authDomain", "projectId", "appId"].every(
  (key) => typeof firebaseConfig[key] === "string" && firebaseConfig[key].length > 0,
);

let auth;
let db;
let authMode = "sign-in";

const displayError = (element, error) => {
  const messages = {
    "auth/invalid-credential": "The email or password is incorrect. Please try again.",
    "auth/invalid-email": "Enter a valid email address.",
    "auth/email-already-in-use": "An account already uses this email. Try signing in instead.",
    "auth/weak-password": "Choose a password with at least 6 characters.",
    "auth/too-many-requests": "Too many attempts. Please wait a moment and try again.",
    "auth/network-request-failed": "Network error. Check your connection and try again.",
    "firestore/permission-denied": "The newsletter service is not ready. Please try again later.",
  };
  element.textContent =
    messages[error.code] || "We couldn’t complete that request. Please try again.";
};

const setAuthMode = (mode) => {
  authMode = mode;
  const isSignIn = mode === "sign-in";
  authHeading.textContent = isSignIn
    ? "Sign in to your account."
    : "Create your account.";
  authSubmit.textContent = isSignIn ? "Sign in" : "Create account";
  authSwitchPrompt.textContent = isSignIn
    ? "New to Silk Route?"
    : "Already have an account?";
  authSwitch.textContent = isSignIn ? "Create an account" : "Sign in";
  passwordReset.hidden = !isSignIn;
  authForm.elements.password.autocomplete = isSignIn
    ? "current-password"
    : "new-password";
  authMessage.textContent = "";
};

if (!firebaseConfigured) {
  const setupMessage =
    "Firebase isn’t connected yet. Add your Firebase web app settings in firebase-config.js.";
  authMessage.textContent = setupMessage;
  newsletterMessage.textContent = setupMessage;
  authSubmit.disabled = true;
  passwordReset.disabled = true;
  newsletterForm.querySelector('button[type="submit"]').disabled = true;
} else {
  const app = initializeApp(firebaseConfig);
  auth = getAuth(app);
  db = getFirestore(app);

  onAuthStateChanged(auth, (user) => {
    authPanel.hidden = Boolean(user);
    accountSession.hidden = !user;
    if (user) {
      document.querySelector("[data-account-email]").textContent = user.email || "";
    }
  });

  authForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    authMessage.textContent = "";
    authSubmit.disabled = true;
    const email = authForm.elements.email.value.trim();
    const password = authForm.elements.password.value;

    try {
      if (authMode === "sign-in") {
        await signInWithEmailAndPassword(auth, email, password);
      } else {
        await createUserWithEmailAndPassword(auth, email, password);
      }
    } catch (error) {
      displayError(authMessage, error);
    } finally {
      authSubmit.disabled = false;
    }
  });

  passwordReset.addEventListener("click", async () => {
    authMessage.textContent = "";
    const email = authForm.elements.email.value.trim();
    if (!email) {
      authMessage.textContent = "Enter your email address first.";
      authForm.elements.email.focus();
      return;
    }

    passwordReset.disabled = true;
    try {
      await sendPasswordResetEmail(auth, email);
      authMessage.textContent = "If an account exists for that email, a reset link is on its way.";
    } catch (error) {
      displayError(authMessage, error);
    } finally {
      passwordReset.disabled = false;
    }
  });

  signOutButton.addEventListener("click", async () => {
    signOutMessage.textContent = "";
    signOutButton.disabled = true;
    try {
      await signOut(auth);
    } catch (error) {
      displayError(signOutMessage, error);
    } finally {
      signOutButton.disabled = false;
    }
  });

  newsletterForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    newsletterMessage.textContent = "";
    const submitButton = newsletterForm.querySelector('button[type="submit"]');
    submitButton.disabled = true;
    const email = newsletterForm.elements.email.value.trim().toLowerCase();

    try {
      await addDoc(collection(db, "newsletterSubscribers"), {
        email,
        consent: true,
        createdAt: serverTimestamp(),
      });
      newsletterForm.reset();
      newsletterMessage.textContent = "You’re subscribed! Thanks for joining our café updates list.";
    } catch (error) {
      displayError(newsletterMessage, error);
    } finally {
      submitButton.disabled = false;
    }
  });
}

authSwitch.addEventListener("click", () => {
  setAuthMode(authMode === "sign-in" ? "sign-up" : "sign-in");
});
