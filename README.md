# Nova Store

An online computer shop built with Angular 20 as a class project. It sells laptops, mice, keyboards,
headsets and accessories.
It has its own REST API, made with Node.js and Express, in the `api` folder.

## Run it

You need [Node.js](https://nodejs.org) 20.19 or newer.

```bash
npm install
npm start
```

`npm start` runs two programs. Keep the terminal open.

| Address | What it is |
|---|---|
| http://localhost:4200 | The website |
| http://localhost:3000/api/products | The API (JSON data) |
| http://localhost:3000/swagger | The Swagger page: every address of the API, with a test button |

## How it works

```text
Website (Angular)  ->  API (Express)  ->  api/data/db.json
```

The API makes `db.json` the first time it starts, with 32 products and no accounts. This file is not on GitHub,
because it holds the accounts and the orders. To start again from zero, stop the program and delete `db.json`.

## The API

| Method | Address | Who can use it | What it does |
|---|---|---|---|
| POST | `/api/auth/register` | Everybody | Create an account and get a token |
| POST | `/api/auth/login` | Everybody | Log in and get a token |
| GET | `/api/auth/me` | Logged in | Show my email and role |
| GET | `/api/products` | Everybody | List the products (`?type=laptop`, `?search=asus`) |
| GET | `/api/products/:id` | Everybody | Show one product |
| POST | `/api/products` | Admin | Add a product |
| PUT | `/api/products/:id` | Admin | Edit a product |
| DELETE | `/api/products/:id` | Admin | Delete a product |
| POST | `/api/products/reset` | Admin | Put back the products the shop started with |
| GET | `/api/orders` | Logged in | Admin: all orders. Customer: own orders |
| POST | `/api/orders` | Customer | Place an order |
| PUT | `/api/orders/:invoiceNo/status` | Admin | Change the status: Confirmed, Shipped, Delivered |
| GET | `/api/users` | Admin | List the users |
| DELETE | `/api/users/:id` | Admin | Delete a customer account |

## Who can do what

| Action | Visitor | Customer | Admin |
|---|---|---|---|
| Browse and search products | Yes | Yes | Yes |
| Use the cart and check out | No | Yes | No |
| See orders | No | Own orders | All orders |
| Add, edit and delete products | No | No | Yes |
| Change the status of an order | No | No | Yes |
| See users and delete customers | No | No | Yes |

New accounts are customers. An account made with an email in the `ADMIN_EMAILS` list in
`api/routes/auth.routes.js` is an Admin. On a real website the owner must also check that the email
belongs to the person.

## Where the code is

| Part | File |
|---|---|
| Start the API | `api/server.js` |
| Read and save the data | `api/database.js` |
| Authentication (401) and authorization (403) | `api/middleware/auth.middleware.js` |
| Register, login and token | `api/routes/auth.routes.js` |
| Products: check, add, edit, delete | `api/routes/product.routes.js` |
| Orders: check the stock, work out the price, change the status | `api/routes/order.routes.js`, `api/price.js` |
| The Swagger page | `api/swagger.json` |
| The address of the API in the website | `src/app/services/api.config.ts` |
| Ask the API for products, orders and users | `product.services.ts`, `order.service.ts`, `user.service.ts` in `src/app/services` |
| Send the token with each request | `src/app/services/auth.interceptor.ts` |
| The groups in the menu | `src/app/models/product-types.ts` |
| Admin Dashboard | `src/app/admin.component` |
| Protect the pages | `auth.guard.ts`, `admin.guard.ts`, `customer.guard.ts` in `src/app/services` |
| Cart (saved in the browser) | `src/app/services/cart.service.ts` |

## Good to know

- Passwords are saved as a bcrypt hash, so nobody can read them in `db.json`.
- "Remember my password" keeps the password in the browser without encryption. This is for a class demo only.
- The API works out the price of an order itself, so nobody can change a price in the browser.
- No payment is taken.
- The menu shows a group only when it has a product. Add the first custom PC, and **Custom PC** appears.
- The prices and the stock are examples for a class demo.

## Photo sources

The product photos show products of ASUS, MSI and ADATA. The photos and the brand names belong to their owners.
We use them only for this class project.
