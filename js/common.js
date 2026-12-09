/* =========================================================
   Mashwar – shared JavaScript (used by every page)
   Owner: Youssef Essam – ID: [Youssef ID]
   Needs rides-data.js to be loaded before it.
   ========================================================= */

// ---------- 1. Saving data in the browser (localStorage) ----------
// Read a value; if it is missing or broken, return the fallback.
function loadData(key, fallback) {
  try {
    const text = localStorage.getItem(key);
    return text ? JSON.parse(text) : fallback;
  } catch (err) {
    return fallback;
  }
}

// Save any value as JSON text.
function saveData(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (err) {
    console.log("Could not save data:", err);
  }
}

// ---------- 2. Users ----------
// Returns the logged-in user object, or null if nobody is logged in.
function getCurrentUser() {
  const email = loadData("mashwar_current", null);
  if (!email) return null;
  const users = loadData("mashwar_users", []);
  return users.find(function (u) { return u.email === email; }) || null;
}

function logout() {
  localStorage.removeItem("mashwar_current");
  window.location.href = "index.html";
}

// ---------- 3. Rides & bookings ----------
// All rides = the sample rides + rides that users offered on offer-ride.html
function getAllRides() {
  const offered = loadData("mashwar_offered", []);
  return SAMPLE_RIDES.concat(offered);
}

function getBookings() {
  return loadData("mashwar_bookings", []);
}

// Seats still free = seats offered - seats taken before - seats booked in our app
function seatsLeft(ride) {
  let booked = 0;
  getBookings().forEach(function (b) {
    if (b.rideId === ride.id) booked += b.seats;
  });
  return ride.seats - (ride.taken || 0) - booked;
}

// True if the ride hasn't left yet (compares "2026-12-10T07:30" with now)
function isUpcoming(ride) {
  const now = new Date();
  const nowText = dateFromToday(0) + "T" +
    String(now.getHours()).padStart(2, "0") + ":" + String(now.getMinutes()).padStart(2, "0");
  return ride.date + "T" + ride.time > nowText;
}

function findArea(id) {
  return AREAS.find(function (a) { return a.id === id; });
}

// "Nasr City → GIU" or "GIU → Nasr City"
function routeText(ride) {
  const area = findArea(ride.area);
  const name = area ? area.name : ride.area;
  return ride.direction === "to" ? name + " → GIU" : "GIU → " + name;
}

// "2026-12-10" → "Thu 10 Dec"
function formatDate(iso) {
  const parts = iso.split("-");
  const d = new Date(parts[0], parts[1] - 1, parts[2]);
  return d.toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short" });
}

// Makes user-typed text safe to put inside innerHTML.
function escapeHtml(text) {
  const div = document.createElement("div");
  div.textContent = text;
  return div.innerHTML;
}

// Fills a <select> with all areas.
function fillAreaSelect(select, firstOptionText) {
  let html = '<option value="">' + firstOptionText + "</option>";
  AREAS.forEach(function (a) {
    html += '<option value="' + a.id + '">' + a.name + "</option>";
  });
  select.innerHTML = html;
}

// Shows or clears an error message under an input. Returns true if there is no error.
function setError(input, message) {
  const box = input.closest(".field").querySelector(".error");
  input.classList.toggle("invalid", message !== "");
  if (box) box.textContent = message;
  return message === "";
}

// ---------- 4. Navigation (runs on every page) ----------
const navToggle = document.querySelector(".nav-toggle");
const navLinks = document.querySelector(".nav-links");

// Phone menu: open / close
navToggle.addEventListener("click", function () {
  const isOpen = navLinks.classList.toggle("open");
  navToggle.setAttribute("aria-expanded", isOpen);
});

// Highlight the menu link of the current page
let currentPage = window.location.pathname.split("/").pop() || "index.html";
if (currentPage === "ride.html") currentPage = "find-ride.html";
if (currentPage === "signup.html") currentPage = "login.html";
navLinks.querySelectorAll("a").forEach(function (link) {
  if (link.getAttribute("href") === currentPage) link.classList.add("active");
});

// Show "Hi, name · Log out" instead of "Log in" when a user is logged in
const navUser = getCurrentUser();
const navAuth = document.querySelector(".nav-auth");
if (navUser && navAuth) {
  const firstName = navUser.name.split(" ")[0];
  navAuth.innerHTML = '<span class="nav-user">Hi, ' + escapeHtml(firstName) + '</span>' +
                      '<a href="#" id="logout-link">Log out</a>';
  document.getElementById("logout-link").addEventListener("click", function (e) {
    e.preventDefault();
    logout();
  });
}
