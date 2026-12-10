/* =========================================================
   Mashwar – shared data (areas + sample rides)
   Owner: Yousef Mohammed – ID: 13005454
   Loaded first on every page, before common.js.
   ========================================================= */

// GIU campus location (approximate coordinates, used for the weather forecast)
const GIU = { name: "GIU Campus (New Capital)", lat: 30.0175, lon: 31.709 };

// Areas students commute from.
// km  = approximate one-way road distance to GIU
// lat/lon = approximate area centre (for the live weather forecast on ride.html)
const AREAS = [
  { id: "nasr-city", name: "Nasr City", km: 45, lat: 30.0561, lon: 31.3301 },
  { id: "heliopolis", name: "Heliopolis", km: 50, lat: 30.0911, lon: 31.3225 },
  { id: "new-cairo", name: "New Cairo (5th Settlement)", km: 30, lat: 30.03, lon: 31.47 },
  { id: "rehab", name: "El Rehab", km: 30, lat: 30.059, lon: 31.493 },
  { id: "madinaty", name: "Madinaty", km: 25, lat: 30.107, lon: 31.638 },
  { id: "el-shorouk", name: "El Shorouk", km: 25, lat: 30.143, lon: 31.615 },
  { id: "obour", name: "El Obour", km: 35, lat: 30.228, lon: 31.477 },
  { id: "maadi", name: "Maadi", km: 50, lat: 29.9602, lon: 31.2569 },
  { id: "mokattam", name: "Mokattam", km: 45, lat: 30.013, lon: 31.302 },
  { id: "downtown", name: "Downtown Cairo", km: 55, lat: 30.0444, lon: 31.2357 },
  { id: "sheikh-zayed", name: "Sheikh Zayed", km: 85, lat: 30.04, lon: 30.98 },
  { id: "october", name: "6th of October", km: 80, lat: 29.97, lon: 30.95 }
];

// Default fuel price: 92-octane petrol, EGP per litre (price set in March 2026).
// Change this number if the government changes the price.
const FUEL_PRICE = 22.25;

// Returns a date "n" days from today as "YYYY-MM-DD" (local time).
function dateFromToday(n) {
  const d = new Date();
  d.setDate(d.getDate() + n);
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return d.getFullYear() + "-" + month + "-" + day;
}

// Sample rides. Dates are relative to today, so the demo never looks out of date.
// direction: "to" = to GIU, "from" = from GIU back home
// seats = seats offered, taken = seats already taken before our app
const SAMPLE_RIDES = [
  { id: "r1", driver: "Ahmed Hassan", car: "Hyundai Elantra", area: "nasr-city", direction: "to", date: dateFromToday(0), time: "07:30", seats: 3, taken: 1, price: 60, phone: "01000000001", note: "Pick-up near Abbas El Akkad St." },
  { id: "r2", driver: "Mariam Adel", car: "Kia Cerato", area: "new-cairo", direction: "to", date: dateFromToday(0), time: "08:00", seats: 4, taken: 1, price: 40, phone: "01000000002", note: "Pick-up at the 90th Street service road." },
  { id: "r3", driver: "Hassan Tarek", car: "Chevrolet Optra", area: "nasr-city", direction: "from", date: dateFromToday(0), time: "16:30", seats: 3, taken: 0, price: 60, phone: "01000000003", note: "Drop-offs along Makram Ebeid." },
  { id: "r4", driver: "Omar Khaled", car: "Toyota Corolla", area: "heliopolis", direction: "to", date: dateFromToday(1), time: "07:15", seats: 3, taken: 1, price: 65, phone: "01000000004", note: "Can stop at Korba." },
  { id: "r5", driver: "Nour El Din Samy", car: "Nissan Sunny", area: "maadi", direction: "to", date: dateFromToday(1), time: "07:00", seats: 3, taken: 0, price: 70, phone: "01000000005", note: "Leaves on time, please be ready." },
  { id: "r6", driver: "Salma Ibrahim", car: "MG ZS", area: "madinaty", direction: "to", date: dateFromToday(1), time: "08:30", seats: 2, taken: 0, price: 30, phone: "01000000006", note: "Meeting point: Madinaty Gate 1." },
  { id: "r7", driver: "Farida Mostafa", car: "Hyundai Tucson", area: "rehab", direction: "from", date: dateFromToday(1), time: "15:45", seats: 3, taken: 1, price: 40, phone: "01000000007", note: "Girls only." },
  { id: "r8", driver: "Karim Wael", car: "Skoda Octavia", area: "sheikh-zayed", direction: "to", date: dateFromToday(2), time: "06:30", seats: 3, taken: 1, price: 110, phone: "01000000008", note: "Long ride, leaves early." },
  { id: "r9", driver: "Habiba Sherif", car: "Renault Logan", area: "el-shorouk", direction: "from", date: dateFromToday(2), time: "14:30", seats: 4, taken: 2, price: 30, phone: "01000000009", note: "" },
  { id: "r10", driver: "Ziad Ashraf", car: "Peugeot 301", area: "mokattam", direction: "to", date: dateFromToday(2), time: "07:20", seats: 3, taken: 3, price: 65, phone: "01000000010", note: "Usually full, book early." },
  { id: "r11", driver: "Laila Fawzy", car: "Kia Sportage", area: "heliopolis", direction: "from", date: dateFromToday(3), time: "17:00", seats: 3, taken: 0, price: 65, phone: "01000000011", note: "" },
  { id: "r12", driver: "Mostafa Gamal", car: "Toyota Yaris", area: "october", direction: "to", date: dateFromToday(3), time: "06:15", seats: 3, taken: 1, price: 110, phone: "01000000012", note: "Via the Ring Road." }
];
