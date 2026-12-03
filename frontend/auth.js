
const API_BASE = "http://127.0.0.1:8000/api/auth";

// Get the currently logged-in user
async function getCurrentUser() {
  try {
    const response = await fetch(`${API_BASE}/me`, {
      method: "GET",
      credentials: "include"
    });

    if (!response.ok) return null;

    const data = await response.json();
    return data.user;
  } catch (error) {
    console.error("Authentication check failed:", error);
    return null;
  }
}

// Require login on protected pages
async function requireLogin() {
  const user = await getCurrentUser();

  if (!user) {
    window.location.replace("login.html");
    return null;
  }

  return user;
}

// Update navbar based on login status
async function updateNavigation() {
  const userName = document.getElementById("user-name");
  const authLinks = document.getElementById("auth-links");

  if (!userName && !authLinks) return;

  const user = await getCurrentUser();

  if (userName) {
    userName.textContent = user ? `Welcome, ${user.name}` : "";
  }

  if (authLinks) {
    authLinks.replaceChildren();

    if (user) {
      const button = document.createElement("button");
      button.type = "button";
      button.textContent = "Logout";
      button.className =
        "rounded-full border border-sage px-5 py-2 text-sm transition hover:bg-sage hover:text-white";

      button.addEventListener("click", logoutUser);
      authLinks.appendChild(button);
    } else {
      const link = document.createElement("a");
      link.href = "login.html";
      link.textContent = "Sign in";
      link.className =
        "rounded-full bg-forest px-5 py-2 text-sm text-white";

      authLinks.appendChild(link);
    }
  }
}

// Log out
async function logoutUser() {
  try {
    const response = await fetch(`${API_BASE}/logout`, {
      method: "POST",
      credentials: "include"
    });

    if (!response.ok) {
      alert("Logout failed. Please try again.");
      return;
    }

    window.location.replace("login.html");
  } catch (error) {
    alert("Could not connect to the server. Please try again.");
  }
}

document.addEventListener("DOMContentLoaded", updateNavigation);
