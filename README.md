# 🍽️ Fresh Kitchen

![React](https://img.shields.io/badge/React-18-61DAFB?logo=react&logoColor=black)
![React Router](https://img.shields.io/badge/React_Router-6-CA4245?logo=reactrouter&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-5-646CFF?logo=vite&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-ES6+-F7DF1E?logo=javascript&logoColor=black)
![CSS](https://img.shields.io/badge/CSS3-1572B6?logo=css3&logoColor=white)
[![Deployed on Vercel](https://img.shields.io/badge/Deployed_on-Vercel-000000?logo=vercel&logoColor=white)](https://fresh-kitchens.vercel.app)
![Last commit](https://img.shields.io/github/last-commit/Rajansharma995/Fresh-Kitchen)

A responsive food-ordering web app built with **React 18**, **React Router 6** and **Vite**. Browse dishes, filter by category, search, add to cart, apply promo codes and place an order.

**🔗 Live demo:** https://fresh-kitchens.vercel.app

## ✨ Features

- **Menu browsing** – 32 dishes in 8 categories, with a category filter (tap again to clear)
- **Search** – the search icon in the navbar filters dishes by name or category
- **Shared cart** – add/remove from any food card; the navbar badge shows the item count
- **Cart page** – quantity controls, remove item, subtotal, delivery fee and promo codes (try `FRESH10` or `WELCOME5`)
- **Checkout** – delivery form with validation, payment-method choice and order confirmation
- **Sign in / Sign up popup** – with a profile menu (Orders, Logout)
- **My Orders** – a history of the signed-in user's orders
- **Persistence** – cart, user and orders are saved in `localStorage`, so they survive a refresh
- **Responsive** – works on desktop, tablet and mobile

> **Note:** this is currently a frontend-only project. Sign-in and orders are stored in the browser, and no payment is taken. `StoreContext` is the single place to swap in API calls when a backend is added.

## 🛠️ Tech stack

| Area       | Tools                                   |
|------------|-----------------------------------------|
| Frontend   | React 18, React Router 6, Context API   |
| Build tool | Vite                                    |
| Styling    | CSS (Flexbox, Grid, media queries)      |
| Linting    | ESLint                                  |
| Deployment | Vercel                                  |

## 🚀 Getting started

```bash
git clone https://github.com/Rajansharma995/Fresh-Kitchen.git
cd Fresh-Kitchen
npm install
npm run dev       # start the dev server at http://localhost:5173
```

Other scripts:

```bash
npm run build     # production build in dist/
npm run preview   # serve the production build
npm run lint      # run ESLint
```

## 📁 Project structure

```
src/
├── App.jsx                   routes + login popup + footer
├── Context/StoreContext.jsx  cart, search, user and orders state
├── utils/promo.js            promo codes and money formatting
├── Components/
│   ├── Navbar/  Header/  ExploreMenu/  FoodDisplay/  FoodItems/
│   └── AppDownload/  Footer/  LoginPopup/
└── Pages/
    └── Home/  Cart/  PlaceOrder/  MyOrders/  NotFound/
```

## 🧭 Routes

| Path        | Page          |
|-------------|---------------|
| `/`         | Home (menu)   |
| `/cart`     | Cart          |
| `/order`    | Checkout      |
| `/myorders` | Order history |
| `*`         | 404           |

## 💡 What I learned

- Managing shared state across components with the **Context API**
- Client-side routing with **React Router**, and fixing refresh 404s on Vercel with rewrites
- Building controlled forms with validation
- Saving data across refreshes with **localStorage** and `useEffect`
- Deploying a Vite app to **Vercel** with automatic deploys from GitHub

## 🔮 Planned improvements

- Backend with **Node.js, Express and PostgreSQL (Neon)**
- Real authentication with **JWT** and hashed passwords
- Admin dashboard to manage dishes and orders
- Online payments with Stripe (test mode)

## 👤 Author

**Rajan Sharma** · [GitHub](https://github.com/Rajansharma995) · [LinkedIn](https://www.linkedin.com/in/your-profile)
