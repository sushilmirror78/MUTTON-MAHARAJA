# Mutton Maharaja — Restaurant Website

Premium responsive restaurant website built with React + Vite (frontend), Node.js + Express (backend), and MongoDB (database). Includes the restaurant landing page, menu search/category filters, cart, pickup/delivery checkout, server-side price validation, order summary, and WhatsApp handoff.

## Requirements
- Node.js 20.6+
- MongoDB local instance or MongoDB Atlas connection string

## Setup
1. Install dependencies from the project root:
   ```bash
   npm run setup
   ```
2. Copy `backend/.env.example` to `backend/.env` and set `MONGODB_URI`.
3. Copy `frontend/.env.example` to `frontend/.env`.
4. Seed the actual menu and prices:
   ```bash
   npm run seed
   ```
5. Start both servers:
   ```bash
   npm run dev
   ```
6. Open http://localhost:5173. API runs at http://localhost:5000/api/v1.

## Menu data
The seed file `backend/menu.json` contains the provided Mutton Maharaja menu and prices. Mutton and Chicken Thali rice/roti variants are separate selectable cart items at the same listed thali price. Extra Mutton (₹80) and Extra Chicken (₹45) are separate add-on items.

The menu seeder upserts products by name. It does not delete existing products. Update `backend/menu.json` and run `npm run seed` to apply changes.

## WhatsApp ordering
Checkout validates the customer details and asks the backend to verify current product availability and prices. The backend creates an order record and returns a formatted message. The customer chooses one of the restaurant WhatsApp numbers and must press Send in WhatsApp. Opening WhatsApp does not mean the order was sent or accepted. Delivery charges are left for the restaurant to confirm because no delivery fee was supplied.

## Notes before production
- Replace demo food photography with the restaurant's own approved photos where available.
- Verify all menu items, portions, and prices with the restaurant owner before launch.
- Set the production frontend origin in `CLIENT_URL` and configure HTTPS, MongoDB backups, and production secrets.
- The current project includes the public website and ordering workflow. A secure admin dashboard/authentication module is not included in this phase.
