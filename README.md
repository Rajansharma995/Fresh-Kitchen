# 🍽️ Fresh Kitchen

![React](https://img.shields.io/badge/React-18-61DAFB?logo=react&logoColor=black)
![React Router](https://img.shields.io/badge/React_Router-6-CA4245?logo=reactrouter&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-5-646CFF?logo=vite&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js-Express_5-339933?logo=nodedotjs&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-Neon-4169E1?logo=postgresql&logoColor=white)
![Tests](https://img.shields.io/badge/Tests-Vitest-6E9F18?logo=vitest&logoColor=white)
[![Deployed on Vercel](https://img.shields.io/badge/Deployed_on-Vercel-000000?logo=vercel&logoColor=white)](https://fresh-kitchens.vercel.app)
![Last commit](https://img.shields.io/github/last-commit/Rajansharma995/Fresh-Kitchen)

A full-stack food-ordering web app. Customers browse the menu, save favourites, add dishes to a cart, apply promo codes, check out and follow their order's progress. Admins manage the menu and update order statuses from a dashboard.

**🔗 Live demo:** https://fresh-kitchens.vercel.app

## ✨ Features

**For customers**
- **Menu from a database:** 32 dishes in 8 categories, with a category filter, sorting (price, name) and a debounced search
- **Dish pages:** a page for every dish (`/food/:id`) with a description and related dishes
- **Accounts:** sign up and log in with hashed passwords (bcrypt) and JWT sessions that survive a refresh
- **Favourites:** save dishes to your account (♡), with a Favourites page
- **Cart:** quantity controls, subtotal, delivery fee and promo codes (`FRESH10`, `WELCOME5`), kept in the browser until checkout
- **Checkout:** validated delivery form and payment choice; the server recalculates every price, so totals can't be tampered with
- **Order tracking:** order history with a status timeline (Processing → Out for delivery → Delivered)
- **Polish:** toast notifications, loading skeletons, a 404 page, a responsive layout

**For admins** (`/admin`)
- Dashboard with revenue, order, customer and dish counts
- Orders list with a status dropdown and filter
- Add, edit, hide and delete dishes

## 🛠️ Tech stack

| Area       | Tools |
|------------|-------|
| Frontend   | React 18, React Router 6, Context API + `useReducer`, custom hooks |
| Backend    | Node.js, Express 5, REST API, JWT auth, bcrypt |
| Database   | PostgreSQL on Neon, plain SQL with the `pg` library, transactions |
| Testing    | Vitest + Supertest (unit tests and API tests against a real database) |
| Tooling    | Vite, ESLint, Git / GitHub pull requests |
| Deployment | Vercel (static site + serverless API function) |

## 🏗️ How it fits together

```
Browser (React)  ──fetch /api/...──►  Express API (Vercel serverless function)  ──SQL──►  PostgreSQL (Neon)
```

- In development, Vite (port 5173) forwards `/api` requests to the local Express server (port 5050).
- On Vercel, `api/index.js` runs the same Express app as a serverless function, and `vercel.json` sends every `/api/*` request to it.

### Database tables

| Table         | What it stores |
|---------------|----------------|
| `users`       | name, email, password hash, role (`customer` or `admin`) |
| `foods`       | the menu: name, description, price, category, image, available |
| `orders`      | who ordered, totals, promo code, payment method, address (JSONB), status |
| `order_items` | join table linking orders to dishes, with a copy of name and price at order time |
| `favorites`   | many-to-many link between users and dishes |

### API

| Method | Route | Access |
|--------|-------|--------|
| POST | `/api/auth/register`, `/api/auth/login` | public |
| GET | `/api/auth/me` | signed in |
| GET | `/api/foods`, `/api/foods/:id` | public |
| POST | `/api/orders` | signed in |
| GET | `/api/orders/mine` | signed in |
| GET / PUT / DELETE | `/api/favorites`, `/api/favorites/:foodId` | signed in |
| GET | `/api/admin/stats`, `/api/admin/orders`, `/api/admin/foods` | admin |
| POST / PUT / DELETE | `/api/admin/foods`, `/api/admin/foods/:id` | admin |
| PATCH | `/api/admin/orders/:id/status` | admin |

## 🚀 Run it locally

You need **Node.js 22.9 or newer** and a free **[Neon](https://neon.tech)** PostgreSQL database.

```bash
git clone https://github.com/Rajansharma995/Fresh-Kitchen.git
cd Fresh-Kitchen
npm install
cp .env.example .env      # then fill in DATABASE_URL, JWT_SECRET and the ADMIN_ values
npm run db:setup          # creates the tables, loads the menu and creates your admin account
npm run dev               # website on http://localhost:5173, API on http://localhost:5050
```

Other scripts:

```bash
npm test          # unit tests (add TEST_DATABASE_URL to also run the API tests)
npm run lint      # ESLint
npm run build     # production build in dist/
```

> ⚠️ The API tests **delete all data** in the database they use. Only point `TEST_DATABASE_URL` at a separate, empty test database (for example a second Neon branch), never at your real one.

## ☁️ Deploying on Vercel

In Vercel → your project → **Settings → Environment Variables**, add:

| Name | Value |
|------|-------|
| `DATABASE_URL` | your Neon connection string |
| `JWT_SECRET` | a long random string (at least 32 characters) |

Then redeploy. Run `npm run db:setup` once from your computer to create the tables in Neon.

## 📁 Project structure

```
api/index.js              Vercel serverless entry point
server/
├── app.js                Express app and error handling
├── db.js                 Postgres connection pool and transactions
├── auth.js               JWT tokens and auth middleware
├── validate.js           input validation
├── routes/               auth, foods, orders, favorites, admin
├── schema.sql            database tables
├── seed-data.json        starter menu
└── setup-db.js           `npm run db:setup`
src/
├── api/client.js         fetch wrapper for /api calls
├── Context/              store (cart reducer, auth, favourites, orders) and toasts
├── hooks/useDebounce.js
├── Components/           Navbar, FoodDisplay, FoodItems, HeartButton, LoginPopup...
└── Pages/                Home, FoodDetail, Cart, PlaceOrder, MyOrders, Favorites, Admin
tests/                    Vitest unit and API tests
```

## 💡 What I learned

- Designing a relational schema with join tables, foreign keys and constraints
- Writing parameterised SQL and using transactions so an order and its items are saved together
- Authentication with hashed passwords and JWTs, and protecting admin-only routes on the server
- Never trusting prices from the browser: the server recalculates every order
- Managing app state with Context and `useReducer`, and optimistic UI updates for favourites
- Testing APIs against a real database with Vitest and Supertest
- Deploying a React frontend and an Express API together on Vercel

## 🔮 Planned improvements

- Online payments with Stripe (test mode)
- Image uploads for dishes (e.g. Cloudinary)
- Convert to TypeScript
- Pagination for large menus and order lists

## 👤 Author

**Rajan Sharma** · [GitHub](https://github.com/Rajansharma995) · [LinkedIn](https://www.linkedin.com/in/rajan-sharma-62a882211)
