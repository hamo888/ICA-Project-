/* =========================================================
   Home page (index.html)
   Owner: Youssef Essam – ID: [Youssef ID]
   ========================================================= */

// Rides that haven't left yet, earliest first
const upcoming = getAllRides()
  .filter(isUpcoming)
  .sort(function (a, b) { return (a.date + a.time).localeCompare(b.date + b.time); });

// ---------- Numbers in the hero ----------
let freeSeats = 0;
upcoming.forEach(function (r) { freeSeats += Math.max(seatsLeft(r), 0); });
document.getElementById("stat-rides").textContent = upcoming.length;
document.getElementById("stat-seats").textContent = freeSeats;
document.getElementById("stat-areas").textContent = AREAS.length;


const qsArea = document.getElementById("qs-area");
fillAreaSelect(qsArea, "Choose your area");

document.getElementById("quick-search").addEventListener("submit", function (e) {
  e.preventDefault();
  if (!setError(qsArea, qsArea.value ? "" : "Please choose your area.")) return;
  const dir = document.getElementById("qs-dir").value;
  window.location.href = "find-ride.html?area=" + qsArea.value + "&dir=" + dir;
});

// ---------- Next 3 rides with free seats ----------
const nextRides = upcoming.filter(function (r) { return seatsLeft(r) > 0; }).slice(0, 3);
document.getElementById("next-rides").innerHTML = '<div class="grid grid-3">' +
  nextRides.map(function (r) {
    return '<a class="card card-hover feature-card" href="ride.html?id=' + r.id + '">' +
             '<h3>' + routeText(r) + '</h3>' +
             '<p>' + formatDate(r.date) + ' · ' + r.time + ' · ' + escapeHtml(r.driver) + '</p>' +
             '<p style="margin-top:10px"><strong>' + r.price + ' EGP</strong> · ' +
             '<span class="badge green">' + seatsLeft(r) + ' seats left</span></p>' +
           '</a>';
  }).join("") + "</div>";
