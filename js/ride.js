/* =========================================================
   Feature 4 – Ride Details & Booking (ride.html?id=...)
   + live weather forecast at departure (Open-Meteo API)
   Owner: Yousef Mohammed – ID: 13005454
   ========================================================= */

const rideId = new URLSearchParams(window.location.search).get("id");
const ride = getAllRides().find(function (r) { return r.id === rideId; });
const bookingBox = document.getElementById("booking-box");
let chosenSeats = 1;

// Random booking code like "MW-7KQ2D"
function makeCode() {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let code = "MW-";
  for (let i = 0; i < 5; i++) code += chars[Math.floor(Math.random() * chars.length)];
  return code;
}

// The current user's booking on this ride (or undefined)
function myBooking() {
  const user = getCurrentUser();
  if (!user) return undefined;
  return getBookings().find(function (b) { return b.rideId === ride.id && b.email === user.email; });
}

// ---------- Left card: trip information ----------
function showInfo() {
  const booking = myBooking();
  const left = seatsLeft(ride);
  const rows = [
    ["Route", routeText(ride)],
    ["Date", formatDate(ride.date)],
    ["Departure", ride.time],
    ["Driver", escapeHtml(ride.driver)],
    ["Car", escapeHtml(ride.car)],
    ["Price per seat", ride.price + " EGP"],
    ["Free seats", left > 0 ? left + " of " + ride.seats : "Full"],
    // The driver's number is only shown after booking (privacy)
    ["Driver's mobile", booking ? '<a href="tel:' + ride.phone + '">' + ride.phone + "</a>" : "Shown after booking"]
  ];
  if (ride.note) rows.push(["Note", escapeHtml(ride.note)]);

  document.getElementById("info-list").innerHTML = rows.map(function (row) {
    return "<li><span>" + row[0] + "</span><span>" + row[1] + "</span></li>";
  }).join("");
}

// ---------- Right card: booking ----------
function showBooking() {
  const booking = myBooking();
  const left = seatsLeft(ride);

  // 1) Already booked → confirmation + cancel button
  if (booking) {
    bookingBox.innerHTML =
      '<div class="message success">Your seat is booked!</div>' +
      '<p class="muted">Booking code</p><div class="booking-code">' + booking.code + '</div>' +
      '<ul class="info-list"><li><span>Seats</span><span>' + booking.seats + '</span></li>' +
      '<li><span>Total to pay the driver</span><span>' + booking.seats * ride.price + ' EGP</span></li></ul>' +
      '<button class="btn btn-outline btn-block" id="cancel-btn" style="margin-top:12px">Cancel booking</button>' +
      '<p style="margin-top:12px"><a href="my-trips.html">See all my trips →</a></p>';

    document.getElementById("cancel-btn").addEventListener("click", function () {
      const others = getBookings().filter(function (b) { return b.code !== booking.code; });
      saveData("mashwar_bookings", others);
      chosenSeats = 1;
      refresh();
    });
    return;
  }

  // 2) The ride already left
  if (!isUpcoming(ride)) {
    bookingBox.innerHTML = '<h2>Book a seat</h2>' +
      '<div class="message info">This ride has already left.</div>' +
      '<p><a href="find-ride.html">Find another ride →</a></p>';
    return;
  }

  // 3) No free seats
  if (left <= 0) {
    bookingBox.innerHTML = '<h2>Book a seat</h2>' +
      '<div class="message fail">This ride is full.</div>' +
      '<button class="btn btn-block" disabled>Book</button>' +
      '<p style="margin-top:12px"><a href="find-ride.html">Find another ride →</a></p>';
    return;
  }

  // 4) Seat picker
  if (chosenSeats > left) chosenSeats = left;
  bookingBox.innerHTML =
    '<h2>Book a seat</h2>' +
    '<label>Number of seats</label>' +
    '<div class="seat-picker">' +
      '<button type="button" id="minus" aria-label="One seat less">−</button>' +
      '<span class="seat-count" id="seat-count">' + chosenSeats + '</span>' +
      '<button type="button" id="plus" aria-label="One seat more">+</button>' +
    '</div>' +
    '<p class="error" id="seat-error"></p>' +
    '<div class="total"><span>Total</span><span id="total">' + chosenSeats * ride.price + ' EGP</span></div>' +
    '<button class="btn btn-block" id="book-btn">Book ' + (chosenSeats === 1 ? "seat" : chosenSeats + " seats") + '</button>' +
    (getCurrentUser() ? "" : '<p class="hint" style="margin-top:8px">You will be asked to log in first.</p>');

  document.getElementById("minus").addEventListener("click", function () { changeSeats(-1); });
  document.getElementById("plus").addEventListener("click", function () { changeSeats(1); });
  document.getElementById("book-btn").addEventListener("click", book);
}

function changeSeats(step) {
  const left = seatsLeft(ride);
  const wanted = chosenSeats + step;
  const seatError = document.getElementById("seat-error");

  if (wanted < 1) return;
  if (wanted > left) {
    seatError.textContent = "Only " + left + (left === 1 ? " seat is" : " seats are") + " left on this ride.";
    return;
  }
  seatError.textContent = "";
  chosenSeats = wanted;
  document.getElementById("seat-count").textContent = chosenSeats;
  document.getElementById("total").textContent = chosenSeats * ride.price + " EGP";
  document.getElementById("book-btn").textContent = "Book " + (chosenSeats === 1 ? "seat" : chosenSeats + " seats");
}

function book() {
  const user = getCurrentUser();
  if (!user) {
    // Send to login, then come back to this ride
    window.location.href = "login.html?next=" + encodeURIComponent("ride.html?id=" + ride.id);
    return;
  }
  const bookings = getBookings();
  bookings.push({ code: makeCode(), rideId: ride.id, email: user.email, seats: chosenSeats });
  saveData("mashwar_bookings", bookings);
  refresh();
}

function refresh() {
  showInfo();
  showBooking();
}

// ---------- Live weather at departure (Open-Meteo API) ----------
// Free, no API key. Docs: https://open-meteo.com/en/docs
const weatherBox = document.getElementById("weather-box");

// Pick-up point: the student's area for rides to GIU, the campus for rides from GIU
function pickupPlace() {
  return ride.direction === "to" ? findArea(ride.area) : GIU;
}

// How many days from today until the ride (0 = today)
function daysUntil(isoDate) {
  const parts = isoDate.split("-");
  const rideDay = new Date(parts[0], parts[1] - 1, parts[2]);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return Math.round((rideDay - today) / 86400000);
}

// Open-Meteo weather codes → text + icon
function describe(code) {
  if (code === 0) return { text: "Clear sky", icon: "☀️" };
  if (code <= 3) return { text: "Partly cloudy", icon: "⛅" };
  if (code === 45 || code === 48) return { text: "Fog", icon: "🌫️" };
  if (code >= 51 && code <= 57) return { text: "Drizzle", icon: "🌦️" };
  if (code >= 61 && code <= 67) return { text: "Rain", icon: "🌧️" };
  if (code >= 71 && code <= 77) return { text: "Snow", icon: "❄️" };
  if (code >= 80 && code <= 82) return { text: "Rain showers", icon: "🌧️" };
  if (code >= 95) return { text: "Thunderstorm", icon: "⛈️" };
  return { text: "Unknown", icon: "🌡️" };
}

// The API link: hourly forecast for one day at one place
function weatherUrl(place) {
  return "https://api.open-meteo.com/v1/forecast" +
    "?latitude=" + place.lat + "&longitude=" + place.lon +
    "&hourly=temperature_2m,precipitation_probability,weather_code,wind_speed_10m" +
    "&timezone=Africa%2FCairo&start_date=" + ride.date + "&end_date=" + ride.date;
}

async function loadWeather() {
  const place = pickupPlace();

  // Open-Meteo forecasts only 16 days ahead
  if (daysUntil(ride.date) > 15) {
    weatherBox.innerHTML = '<div class="message info">The forecast for this ride will be available 16 days before it leaves.</div>';
    return;
  }

  weatherBox.innerHTML = '<p class="muted"><span class="loader"></span>Loading the forecast for ' + place.name + "…</p>";

  try {
    const response = await fetch(weatherUrl(place));
    if (!response.ok) throw new Error("The server answered with status " + response.status);
    const data = await response.json();
    showWeather(data, place);
  } catch (err) {
    weatherBox.innerHTML =
      '<div class="message fail">Couldn\'t load the live weather. Check your internet connection and try again.</div>' +
      '<button class="btn btn-small" id="weather-retry">Try again</button>';
    document.getElementById("weather-retry").addEventListener("click", loadWeather);
    console.log("Weather error:", err);
  }
}

function showWeather(data, place) {
  // Find the forecast hour that matches the departure time ("07:30" → the 07:00 hour)
  const hour = ride.time.slice(0, 2);
  const i = data.hourly.time.findIndex(function (t) { return t.slice(11, 13) === hour; });
  if (i < 0) {
    weatherBox.innerHTML = '<p class="muted">No forecast found for this time.</p>';
    return;
  }

  const temp = Math.round(data.hourly.temperature_2m[i]);
  const rain = data.hourly.precipitation_probability[i] || 0;
  const wind = Math.round(data.hourly.wind_speed_10m[i]);
  const code = data.hourly.weather_code[i];
  const look = describe(code);

  weatherBox.innerHTML =
    '<div class="weather-now">' +
      '<div class="weather-icon">' + look.icon + '</div>' +
      '<div><div class="temp-big">' + temp + '°C</div>' +
      '<div>' + look.text + '</div>' +
      '<div class="muted">' + place.name + ' · ' + formatDate(ride.date) + ' at ' + hour + ':00</div></div>' +
    '</div>' +
    '<div class="weather-facts">' +
      '<div class="fact"><span>Chance of rain</span><strong>' + rain + '%</strong></div>' +
      '<div class="fact"><span>Wind</span><strong>' + wind + ' km/h</strong></div>' +
      '<div class="fact"><span>Pick-up point</span><strong>' + (ride.direction === "to" ? place.name : "GIU") + '</strong></div>' +
    '</div>' +
    '<div class="tip">' + roadTip(temp, rain, wind, code) + '</div>' +
    '<details><summary>Show the JSON the API returned</summary><pre id="weather-json"></pre></details>';

  // textContent (not innerHTML) so the JSON is shown as plain text
  document.getElementById("weather-json").textContent = JSON.stringify(data, null, 2);
}

// A short tip for the road, based on the forecast numbers
function roadTip(temp, rain, wind, code) {
  if (code >= 95) return "⛈️ Thunderstorm expected: check with the driver before you leave.";
  if (rain >= 40) return "☔ Rain is likely. Roads get slippery and traffic slows down, so be at the pick-up point 10 minutes early.";
  if (wind >= 35) return "💨 Strong wind: expect dust on the Regional Ring Road.";
  if (temp >= 35) return "🥵 Very hot: bring water and don't wait in the sun.";
  if (temp <= 12) return "🧥 Cold at departure: take a jacket.";
  return "✅ Good weather for the trip.";
}

// ---------- Start ----------
if (!ride) {
  document.getElementById("not-found").classList.remove("hidden");
} else {
  document.getElementById("ride-title").textContent = routeText(ride);
  document.getElementById("ride-subtitle").textContent =
    formatDate(ride.date) + " at " + ride.time + " with " + ride.driver;
  document.getElementById("ride-content").classList.remove("hidden");
  refresh();
  loadWeather();
}
