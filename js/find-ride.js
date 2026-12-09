/* =========================================================
   Feature 2 – Find a Ride (find-ride.html)
   Owner: Youssef Essam – ID: [Youssef ID]
   ========================================================= */

const areaSelect = document.getElementById("f-area");
const dirSelect = document.getElementById("f-dir");
const dateInput = document.getElementById("f-date");
const priceInput = document.getElementById("f-price");
const priceOut = document.getElementById("f-price-out");
const sortSelect = document.getElementById("f-sort");
const rideList = document.getElementById("ride-list");
const resultCount = document.getElementById("result-count");
const todayDate = dateFromToday(0);

fillAreaSelect(areaSelect, "All areas");
dateInput.min = todayDate;

// If we came from the home page search, use its choices (e.g. ?area=maadi&dir=to)
const params = new URLSearchParams(window.location.search);
if (findArea(params.get("area"))) areaSelect.value = params.get("area");
if (params.get("dir") === "to" || params.get("dir") === "from") dirSelect.value = params.get("dir");

// Builds the HTML of one ride card
function rideCard(ride) {
  const left = seatsLeft(ride);
  const badge = left > 0
    ? '<span class="badge green">' + left + (left === 1 ? " seat" : " seats") + " left</span>"
    : '<span class="badge grey">Full</span>';

  return '<article class="card card-hover ride-card">' +
           '<div>' +
             '<div class="ride-route">' + routeText(ride) + '</div>' +
             '<div class="ride-meta">' +
               '<span>📅 ' + formatDate(ride.date) + '</span>' +
               '<span>🕒 ' + ride.time + '</span>' +
               '<span>👤 ' + escapeHtml(ride.driver) + '</span>' +
               '<span>🚗 ' + escapeHtml(ride.car) + '</span>' +
             '</div>' + badge +
           '</div>' +
           '<div class="ride-price">' +
             '<strong>' + ride.price + ' EGP</strong><small>per seat</small>' +
             '<a class="btn btn-small" href="ride.html?id=' + encodeURIComponent(ride.id) + '">View ride</a>' +
           '</div>' +
         '</article>';
}

// Reads the filters, filters + sorts the rides, and shows them
function showRides() {
  const maxPrice = Number(priceInput.value);
  priceOut.textContent = maxPrice + " EGP";

  // Wrong input: a date in the past
  let dateValue = dateInput.value;
  if (dateValue && dateValue < todayDate) {
    setError(dateInput, "Choose today or a later date.");
    dateValue = "";
  } else {
    setError(dateInput, "");
  }

  let rides = getAllRides().filter(function (r) {
    return isUpcoming(r) &&                                       // hide rides that already left
           (areaSelect.value === "" || r.area === areaSelect.value) &&
           (dirSelect.value === "" || r.direction === dirSelect.value) &&
           (dateValue === "" || r.date === dateValue) &&
           r.price <= maxPrice;
  });

  rides.sort(function (a, b) {
    if (sortSelect.value === "price") return a.price - b.price;
    if (sortSelect.value === "seats") return seatsLeft(b) - seatsLeft(a);
    return (a.date + a.time).localeCompare(b.date + b.time);      // earliest first
  });

  resultCount.textContent = rides.length + (rides.length === 1 ? " ride found" : " rides found");

  if (rides.length === 0) {
    rideList.innerHTML = '<div class="card empty"><h3>No rides found</h3>' +
                         '<p>Try another area or date, or raise the max price.</p></div>';
  } else {
    rideList.innerHTML = rides.map(rideCard).join("");
  }
}

// Update the list whenever any filter changes
[areaSelect, dirSelect, dateInput, priceInput, sortSelect].forEach(function (el) {
  el.addEventListener("input", showRides);
  el.addEventListener("change", showRides);
});

document.getElementById("f-reset").addEventListener("click", function () {
  areaSelect.value = "";
  dirSelect.value = "";
  dateInput.value = "";
  priceInput.value = 150;
  sortSelect.value = "time";
  showRides();
});

showRides();
