# Fresh Kitchen

A food-ordering web app built with **React 18**, **React Router 6** and **Vite**.

## Features

- **Menu browsing** – 32 dishes in 8 categories, with a category filter (tap again to clear)
- **Search** – the search icon in the navbar filters dishes by name or category
- **Shared cart** – add/remove from any food card; the navbar badge shows the item count
- **Cart page** – quantity controls, remove item, subtotal, delivery fee and promo codes (`FRESH10`, `WELCOME5`)
- **Checkout** – delivery form with validation, payment-method choice, order confirmation
- **Sign in / Sign up popup** – with a profile menu (Orders, Logout)
- **My Orders** – a history of the signed-in user's orders
- **Persistence** – cart, user and orders are saved in `localStorage`, so they survive a refresh
- **Responsive** – works on desktop, tablet and mobile

> Note: this is a frontend-only project. Sign-in and orders are stored in the browser, and no payment is taken.
> The `StoreContext` is the single place to swap in API calls when a backend is added.

## Getting started

```bash
npm install
npm run dev       # start the dev server at http://localhost:5173
npm run build     # production build in dist/
npm run preview   # serve the production build
npm run lint      # ESLint
```

## Project structure

```
src/
├── App.jsx                 routes + login popup + footer
├── Context/StoreContext.jsx  cart, search, user and orders state
├── utils/promo.js          promo codes and money formatting
├── Components/
│   ├── Navbar/  Header/  ExploreMenu/  FoodDisplay/  FoodItems/
│   ├── AppDownload/  Footer/  LoginPopup/
└── Pages/
    ├── Home/  Cart/  PlaceOrder/  MyOrders/  NotFound/
```

## Routes

| Path        | Page                     |
|-------------|--------------------------|
| `/`         | Home (menu)              |
| `/cart`     | Cart                     |
| `/order`    | Checkout                 |
| `/myorders` | Order history            |
| `*`         | 404                      |
