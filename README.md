# ConfyBNB — Kenya BNB discovery platform

A full-stack starter with a colorful responsive public website, separate admin panel, Express API, SQLite database and automatic image resizing.

## Run locally
1. Install Node.js 20+.
2. Open a terminal in `backend/`.
3. Run `npm install`.
4. Copy `.env.example` to `.env` and change `JWT_SECRET` and the admin password.
5. Run `npm start`.
6. Open `http://localhost:3000` (website) or `http://localhost:3000/admin` (separate admin panel).

Default development login: `admin` / `ChangeMe123!` (change it in `.env` before deployment).

## Data and sources
The starter database is seeded with public listing examples discovered from Kenyan accommodation directories (source links are stored per listing). Public web listings do not always expose reusable property-photo URLs, exact host contact details or official Google Maps pins. Therefore, no unrelated photograph or invented contact number is attached to a property. Add verified property photos, contacts, exact map links and updated prices through the admin panel. The website uses a clearly illustrative fallback image until real images are uploaded.

Sources used for the initial sample listings:
- https://bnb.app.ke/stays
- https://bnb.co.ke/
- https://www.bnbkenya.com/
- https://tkadventures.co.ke/airbnbs/
- https://www.yetubnb.com/

Prices and availability change; verify directly with each host before booking. Listings are discovery references, not confirmed booking inventory.

## Deployment
Deploy the backend as a Node web service with persistent disk storage. Set `PORT`, `JWT_SECRET`, `ADMIN_USERNAME`, and `ADMIN_PASSWORD`. Keep `backend/data/` and `backend/uploads/` on persistent storage. The app uses same-origin API requests by default.
