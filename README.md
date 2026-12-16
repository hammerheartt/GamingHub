# GamingHub

GamingHub is a reservation system for a computer gaming club.  
The club has PC and console rooms, every room has stations, and people can book a station for a time slot.
Admins manage rooms, stations and games, members book stations, guests can just look around.

**Full description (requirements, architecture, UI, API specification):** [docs/DetailedDescription.pdf](docs/DetailedDescription.pdf)

| Part | Technology | Folder |
|---|---|---|
| API | ASP.NET Core 8, Entity Framework Core, MySQL 8.4 | `GamingHub.Api/` |
| WEB | React 19, TypeScript, Vite | `GamingHub.Web/` |

---

# Features

- PC and console rooms with their own hourly rates, stations with specs and installed games
- Booking from 30 minutes to 12 hours, no overlaps, max 2 active reservations per member, price calculated by the server
- Guests browse, members book and cancel, admins manage everything in an admin panel
- JWT login with rotating refresh tokens in an HttpOnly cookie
- Pagination and filters on lists
- Responsive web app that works on phones, tablets and desktops

---

# How to run

You need [Docker Desktop](https://www.docker.com/products/docker-desktop) and [Node.js](https://nodejs.org).

```bash
git clone https://github.com/hammerheartt/GamingHub.git
cd GamingHub

# API + database
docker compose up --build

# web app (in another terminal)
cd GamingHub.Web
npm install
npm run dev
```

- Website: `http://localhost:5173`
- API: `http://localhost:5177`
- Admin login: `admin` / `Admin123!`

Tables, roles and the admin account are created on first start. The database starts empty, add rooms, stations and games in the admin panel.

---

# Testing

Import `postman/GamingHub.postman_collection.json` and `postman/GamingHub.postman_environment.json`, set `baseUrl` to `http://localhost:5177` and run the whole collection.

---

# Configuration

Dev settings are in `GamingHub.Api/appsettings.Development.json`. On a real server use environment variables with strong values instead:
`ConnectionStrings__GamingHub`, `Jwt__Secret`, `Admin__UserName`, `Admin__Email`, `Admin__Password`.