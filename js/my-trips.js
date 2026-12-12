/* =========================================================
   Feature 6 – My Trips (my-trips.html)
   Owner: Youssef Yasser – ID: [Youssef Yasser ID]
   Shows the logged-in student's bookings (made on ride.html),
   split into upcoming and past trips.
   ========================================================= */

const tripUser = getCurrentUser();
const upcomingBox = document.getElementById("t-upcoming");
const pastBox = document.getElementById("t-past");

if (!tripUser) {
  document.getElementById("trips-login").classList.remove("hidden");
} else {
  document.getElementById("trips-area").classList.remove("hidden");
  showTrips();
}

// Builds the HTML of one booked trip
function tripCard(booking, ride, isPast) {
  const total = booking.seats * ride.price;
  const actions = isPast
    ? '<span class="badge grey">Completed</span>'
    : '<div class="trip-actions" data-code="' + booking.code + '">' +
        '<a class="btn btn-small" href="ride.html?id=' + encodeURIComponent(ride.id) + '">View ride</a> ' +
        '<button class="btn btn-outline btn-small" data-action="ask">Cancel</button>' +
      '</div>';

  return '<article class="card ride-card">' +
           '<div>' +
             '<div class="ride-route">' + routeText(ride) + '</div>' +
             '<div class="ride-meta">' +
               '<span>📅 ' + formatDate(ride.date) + '</span>' +
               '<span>🕒 ' + ride.time + '</span>' +
               '<span>👤 ' + escapeHtml(ride.driver) + '</span>' +
               '<span>💺 ' + booking.seats + (booking.seats === 1 ? " seat" : " seats") + '</span>' +
             '</div>' +
             '<span class="booking-code" style="font-size:0.95rem;margin:0">' + booking.code + '</span>' +
           '</div>' +
           '<div class="ride-price"><strong>' + total + ' EGP</strong><small>total</small>' + actions + '</div>' +
         '</article>';
}

// Card for a booking whose ride was deleted by the driver
function removedCard(booking) {
  return '<article class="card ride-card">' +
           '<div><div class="ride-route">Ride removed</div>' +
           '<p class="muted">The driver deleted this ride. Booking code ' + booking.code + '.</p></div>' +
           '<div class="ride-price trip-actions" data-code="' + booking.code + '">' +
             '<button class="btn btn-outline btn-small" data-action="remove">Remove</button>' +
           '</div>' +
         '</article>';
}

function showTrips() {
  const rides = getAllRides();
  const myBookings = getBookings().filter(function (b) { return b.email === tripUser.email; });

  const upcoming = [];
  const past = [];
  const removed = [];

  // Sort each booking into upcoming, past, or removed
  myBookings.forEach(function (b) {
    const ride = rides.find(function (r) { return r.id === b.rideId; });
    if (!ride) removed.push(b);
    else if (isUpcoming(ride)) upcoming.push({ booking: b, ride: ride });
    else past.push({ booking: b, ride: ride });
  });

  // Soonest first for upcoming, newest first for past
  upcoming.sort(function (a, b) { return (a.ride.date + a.ride.time).localeCompare(b.ride.date + b.ride.time); });
  past.sort(function (a, b) { return (b.ride.date + b.ride.time).localeCompare(a.ride.date + a.ride.time); });

  // Summary numbers (upcoming trips only)
  let seats = 0;
  let total = 0;
  upcoming.forEach(function (t) {
    seats += t.booking.seats;
    total += t.booking.seats * t.ride.price;
  });
  document.getElementById("t-count").textContent = upcoming.length;
  document.getElementById("t-seats").textContent = seats;
  document.getElementById("t-total").textContent = total + " EGP";

  // Upcoming list
  if (upcoming.length === 0 && removed.length === 0) {
    upcomingBox.innerHTML = '<div class="card empty"><h3>No upcoming trips</h3>' +
      '<p>Book a seat and it will show up here.</p>' +
      '<p style="margin-top:14px"><a href="find-ride.html" class="btn">Find a ride</a></p></div>';
  } else {
    upcomingBox.innerHTML =
      upcoming.map(function (t) { return tripCard(t.booking, t.ride, false); }).join("") +
      removed.map(removedCard).join("");
  }

  // Past list
  pastBox.innerHTML = past.length === 0
    ? '<p class="muted">No past trips yet.</p>'
    : past.map(function (t) { return tripCard(t.booking, t.ride, true); }).join("");
}

// Deletes one booking by its code
function deleteBooking(code) {
  const rest = getBookings().filter(function (b) { return b.code !== code; });
  saveData("mashwar_bookings", rest);
  showTrips();
}

// One click listener for all buttons in the list (event delegation)
upcomingBox.addEventListener("click", function (e) {
  const button = e.target.closest("button");
  if (!button) return;
  const box = button.closest(".trip-actions");
  const code = box.dataset.code;
  const action = button.dataset.action;

  if (action === "ask") {
    // Ask on the page instead of a pop-up
    box.innerHTML = '<p class="cancel-question">Cancel this booking?</p>' +
      '<button class="btn btn-small" data-action="yes">Yes, cancel</button> ' +
      '<button class="btn btn-outline btn-small" data-action="no">Keep it</button>';
  } else if (action === "yes" || action === "remove") {
    deleteBooking(code);
  } else if (action === "no") {
    showTrips();
  }
});
