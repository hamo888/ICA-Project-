# Mashwar – GIU student carpooling

**BINF 301 – Information & Communication Architecture · GIU · Winter 2026**
**Team ID:** [Team ID]

| Member | Student ID | Features |
|---|---|---|
| Youssef Essam | 16001942 | 1. Login & Sign-up · 2. Find a Ride · Home page · shared CSS & JS |
| Yousef Mohammed | 13005454 | 3. Offer a Ride · 4. Ride Details & Booking with the live weather forecast · shared ride data |
| Youssef Yasser | [Youssef Yasser ID] | 5. Fare Splitter · 6. My Trips |

## The idea (PD1 summary)

GIU is in the New Administrative Capital, 25–85 km from where most students live. Many students drive to campus alone with empty seats, while others without a car pay a lot for ride-hailing or depend on fixed bus routes. **Mashwar** lets GIU students who drive post their empty seats, and lets other GIU students find a ride from their area, book a seat and split the fuel cost fairly. Accounts need a GIU email, so students only ride with other GIU students.

**Target users:** GIU students who drive (drivers) and GIU students without a car (passengers).

**User stories:** 12 (2 per feature), each with 4–6 acceptance criteria, in the PD1 document.

## Pages

| Page | Feature | Owner |
|---|---|---|
| `index.html` | Home: hero, quick search, next rides, feature cards | Youssef Essam |
| `login.html`, `signup.html` | 1 – Login & Sign-up | Youssef Essam |
| `find-ride.html` | 2 – Find a Ride (filters, sort) | Youssef Essam |
| `offer-ride.html` | 3 – Offer a Ride (form + validation) | Yousef Mohammed |
| `ride.html?id=…` | 4 – Ride Details & Booking + **live weather API** | Yousef Mohammed |
| `fare.html` | 5 – Fare Splitter (live calculator) | Youssef Yasser |
| `my-trips.html` | 6 – My Trips (bookings, history, cancel) | Youssef Yasser |

## Live API

**Open-Meteo forecast API** (free, no key): `https://api.open-meteo.com/v1/forecast`

`ride.js` asks for the hourly temperature, chance of rain, weather code and wind on the ride's date, at the pick-up point (the student's area for rides to GIU, the GIU campus for rides from GIU). The ride page shows the forecast for the departure hour, a tip for the road, and the raw JSON the API returned.

## How to run

Open `index.html` in a browser (Chrome is best). No installation is needed. The weather forecast needs an internet connection.

Accounts, offered rides and bookings are saved in the browser's `localStorage` (this is a front-end project with no server). To reset everything, clear the site data in the browser.

## Folder structure

```
mashwar/
├── index.html, login.html, signup.html, find-ride.html   (Youssef)
├── offer-ride.html, ride.html                            (Yousef Mohammed)
├── fare.html, my-trips.html                              (Youssef Yasser)
├── css/style.css            shared stylesheet (Youssef)
└── js/
    ├── rides-data.js        shared areas + sample rides (Yousef Mohammed)
    ├── common.js            shared helpers + menu (Youssef)
    ├── home.js, auth.js, find-ride.js                    (Youssef)
    ├── offer-ride.js, ride.js                            (Yousef Mohammed)
    └── fare.js, my-trips.js                              (Youssef Yasser)
```

Every page loads `rides-data.js`, then `common.js`, then its own script.
