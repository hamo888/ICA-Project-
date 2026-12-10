/* =========================================================
   Feature 4 – Offer a Ride (offer-ride.html)
   Owner: Yousef Mohammed – ID: 13005454
   Saved rides appear on find-ride.html for everyone.
   ========================================================= */

const user = getCurrentUser();
const form = document.getElementById("offer-form");
const offerMessage = document.getElementById("offer-message");

const fields = {
  area: document.getElementById("o-area"),
  dir: document.getElementById("o-dir"),
  date: document.getElementById("o-date"),
  time: document.getElementById("o-time"),
  seats: document.getElementById("o-seats"),
  price: document.getElementById("o-price"),
  car: document.getElementById("o-car"),
  phone: document.getElementById("o-phone"),
  note: document.getElementById("o-note")
};

const todayStr = dateFromToday(0);
const lastDay = dateFromToday(30);

// Only logged-in users can offer rides
if (!user) {
  document.getElementById("login-needed").classList.remove("hidden");
} else {
  document.getElementById("offer-area").classList.remove("hidden");
  fillAreaSelect(fields.area, "Choose your area");
  fields.date.min = todayStr;
  fields.date.max = lastDay;
  showMyRides();
}

// Suggested price = this car's fuel cost for the trip, split between 4 people (8 L/100 km)
fields.area.addEventListener("change", function () {
  const area = findArea(fields.area.value);
  const hint = document.getElementById("price-hint");
  if (!area) {
    hint.textContent = "Choose your area to see a suggested price.";
    return;
  }
  const suggested = Math.round((area.km * 8 / 100) * FUEL_PRICE / 4);
  hint.textContent = "Suggested: about " + suggested + " EGP per seat (" + area.km + " km).";
});

// Live character counter for the note
fields.note.addEventListener("input", function () {
  document.getElementById("note-count").textContent = fields.note.value.length;
});

// Checks every field. Returns true only if all are valid.
function validate() {
  const seats = Number(fields.seats.value);
  const price = Number(fields.price.value);
  const phone = fields.phone.value.replace(/\s/g, "");
  let ok = true;

  ok = setError(fields.area, fields.area.value ? "" : "Choose your area.") && ok;
  ok = setError(fields.date,
        fields.date.value === "" ? "Choose a date." :
        fields.date.value < todayStr ? "The date can't be in the past." :
        fields.date.value > lastDay ? "You can offer rides up to 30 days ahead." : "") && ok;
  ok = setError(fields.time, fields.time.value ? "" : "Choose a departure time.") && ok;
  ok = setError(fields.seats,
        Number.isInteger(seats) && seats >= 1 && seats <= 4 ? "" : "Seats must be a whole number from 1 to 4.") && ok;
  ok = setError(fields.price,
        fields.price.value === "" ? "Enter a price." :
        price >= 10 && price <= 200 ? "" : "Price must be between 10 and 200 EGP.") && ok;
  ok = setError(fields.car, fields.car.value.trim().length >= 2 ? "" : "Enter your car model.") && ok;
  ok = setError(fields.phone,
        /^01[0125][0-9]{8}$/.test(phone) ? "" : "Enter a valid Egyptian mobile (11 digits, starts with 010, 011, 012 or 015).") && ok;
  return ok;
}

form.addEventListener("submit", function (e) {
  e.preventDefault();
  if (!validate()) {
    offerMessage.className = "message fail";
    offerMessage.textContent = "Please fix the highlighted fields.";
    return;
  }

  const newRide = {
    id: "u" + Date.now(),           // unique id from the current time
    driver: user.name,
    ownerEmail: user.email,
    car: fields.car.value.trim(),
    area: fields.area.value,
    direction: fields.dir.value,
    date: fields.date.value,
    time: fields.time.value,
    seats: Number(fields.seats.value),
    taken: 0,
    price: Number(fields.price.value),
    phone: fields.phone.value.replace(/\s/g, ""),
    note: fields.note.value.trim()
  };

  const offered = loadData("mashwar_offered", []);
  offered.push(newRide);
  saveData("mashwar_offered", offered);

  offerMessage.className = "message success";
  offerMessage.innerHTML = "Your ride is posted! <a href=\"ride.html?id=" + newRide.id + "\">See how passengers see it →</a>";

  form.reset();
  document.getElementById("note-count").textContent = "0";
  document.getElementById("price-hint").textContent = "Choose your area to see a suggested price.";
  showMyRides();
});

// List of rides the logged-in user has posted, with a Delete button
function showMyRides() {
  const box = document.getElementById("my-rides");
  const mine = loadData("mashwar_offered", []).filter(function (r) { return r.ownerEmail === user.email; });

  if (mine.length === 0) {
    box.innerHTML = '<p class="muted">You haven\'t offered any rides yet.</p>';
    return;
  }

  box.innerHTML = mine.map(function (r) {
    return '<div class="my-ride">' +
             '<div><strong>' + routeText(r) + '</strong><br>' +
             '<span class="muted">' + formatDate(r.date) + ' · ' + r.time + ' · ' + seatsLeft(r) + '/' + r.seats + ' seats free</span></div>' +
             '<button class="btn btn-outline btn-small" data-id="' + r.id + '">Delete</button>' +
           '</div>';
  }).join("");

  box.querySelectorAll("button").forEach(function (btn) {
    btn.addEventListener("click", function () {
      const rest = loadData("mashwar_offered", []).filter(function (r) { return r.id !== btn.dataset.id; });
      saveData("mashwar_offered", rest);
      showMyRides();
    });
  });
}
