/* =========================================================
   Feature 5 – Fare Splitter (fare.html)
   Owner: Youssef Yasser – ID: [Youssef Yasser ID]
   Formula:
     total km   = one-way km × (1 or 2)
     litres     = total km × consumption ÷ 100
     total cost = litres × fuel price
     per person = total cost ÷ people in the car
   ========================================================= */

const areaSel = document.getElementById("fa-area");
const kmIn = document.getElementById("fa-km");
const tripSel = document.getElementById("fa-trip");
const peopleIn = document.getElementById("fa-people");
const fuelIn = document.getElementById("fa-fuel");
const consIn = document.getElementById("fa-cons");
const daysIn = document.getElementById("fa-days");

fillAreaSelect(areaSel, "Other (type the distance)");
areaSel.value = "nasr-city";
fuelIn.value = FUEL_PRICE;

// Choosing an area fills in its distance
areaSel.addEventListener("change", function () {
  const area = findArea(areaSel.value);
  if (area) kmIn.value = area.km;
  calculate();
});

// Checks that a number input is inside its range; shows an error if not.
// Returns the number, or null if it is wrong.
function checkRange(input, min, max, label) {
  const value = Number(input.value);
  const ok = input.value !== "" && value >= min && value <= max;
  setError(input, ok ? "" : label + " must be between " + min + " and " + max + ".");
  return ok ? value : null;
}

// 20.025 → "20.03 EGP"
function egp(amount) {
  return amount.toFixed(2) + " EGP";
}

function calculate() {
  const km = checkRange(kmIn, 1, 200, "Distance");
  const people = checkRange(peopleIn, 2, 5, "People");
  const fuel = checkRange(fuelIn, 1, 100, "Fuel price");
  const cons = checkRange(consIn, 3, 25, "Consumption");
  const days = checkRange(daysIn, 1, 6, "Days");
  const ids = ["fa-share", "fa-dist", "fa-litres", "fa-total", "fa-week"];

  // Any wrong input → clear the results
  if ([km, people, fuel, cons, days].includes(null)) {
    ids.forEach(function (id) { document.getElementById(id).textContent = "–"; });
    document.getElementById("fa-saving").textContent = "Fix the highlighted fields to see the result.";
    return;
  }

  const totalKm = km * Number(tripSel.value);
  const litres = totalKm * cons / 100;
  const totalCost = litres * fuel;
  const share = totalCost / people;

  document.getElementById("fa-share").textContent = egp(share);
  document.getElementById("fa-dist").textContent = totalKm + " km";
  document.getElementById("fa-litres").textContent = litres.toFixed(1) + " L";
  document.getElementById("fa-total").textContent = egp(totalCost);
  document.getElementById("fa-week").textContent = egp(share * days);
  document.getElementById("fa-saving").textContent =
    "Sharing saves the driver " + egp(totalCost - share) + " per trip compared with driving alone.";
}

// Recalculate whenever any input changes
[kmIn, tripSel, peopleIn, fuelIn, consIn, daysIn].forEach(function (el) {
  el.addEventListener("input", calculate);
});

calculate();
