# Nova Store

An online computer shop built with Angular 20 as a class project. It sells laptops, tablets and
accessories, and uses the free fake API [DummyJSON](https://dummyjson.com) for login tokens, categories and online products.

## Run it

You need [Node.js](https://nodejs.org) 20.19 or newer.

```bash
npm install
npm start
```

Then open http://localhost:4200

## Features

| Feature                                                                            | Where the code is                                                    |
| ---------------------------------------------------------------------------------- | -------------------------------------------------------------------- |
| Log in with a DummyJSON account and get a token (API)                              | `loginWithApi()` in `services/auth.service.ts`                       |
| Create a customer account                                                          | `services/account-store.service.ts`, `login.component`               |
| Keep the Admin's changes to online items                                           | `services/local-changes.service.ts`                                  |
| Remember accounts on this computer                                                 | `login.component`                                                    |
| Send the login token with each API request                                         | `services/auth.interceptor.ts`                                       |
| Authentication: only logged-in people use the cart, order or open the Account page | `services/auth.guard.ts`, `cart.component`                           |
| Authorization: only Admins open Add item or see the edit and delete buttons        | `services/admin.guard.ts`, `isAdmin()` in `services/auth.service.ts` |
| Account page with the role                                                         | `account.component`                                                  |
| List categories (API), add, edit and delete them (this browser)                    | `services/category-api.service.ts`, `categories.component`           |
| List, search, page, add, edit and delete online products (API)                     | `services/product-api.service.ts`, `online.component`                |
| Shop catalogue saved in local storage                                              | `services/product.services.ts`                                       |
| Search, brand and price filters, sorting, pages                                    | `products/product.list`                                              |
| Cart with stock check, VAT and delivery                                            | `services/cart.service.ts`, `cart.component`                         |
| Order history: customers see their own orders, Admins see all                      | `services/order.service.ts`, `orders.component`                      |
| Checkout with delivery details and a payment choice                                | `checkout.component`                                                 |
| Admin page: totals, users, low stock                                               | `admin.component`, `services/user-list.service.ts`                   |
| Sale discount in percent                                                           | `priceOf()` in `services/product.services.ts`                        |
| Up to 5 photos per item, made smaller before saving                                | `shared/photo-picker`, `services/photo.helper.ts`                    |
| Keep the Admin out of the cart                                                     | `services/customer.guard.ts`                                         |
| Print an invoice, a spec sheet or the price list                                   | `@media print` in `styles.css`                                       |

All paths start from `src/app/`, except `styles.css`, which is in `src/`.

## Who can do what

| Action                                 | Visitor | Customer   | Admin      |
| -------------------------------------- | ------- | ---------- | ---------- |
| Browse and search products             | Yes     | Yes        | Yes        |
| Use the cart and check out             | No      | Yes        | No         |
| See orders                             | No      | Own orders | All orders |
| Add, edit, delete items and categories | No      | No         | Yes        |
| Open the Admin page                    | No      | No         | Yes        |

A person is an Admin when the API says their role is `admin`, or when their email is in the `ADMIN_EMAILS` list in
`src/app/services/auth.service.ts`. Every account has its own cart. Hiding buttons only controls this
website. In a real shop the server must check the role too.

## API

We use [DummyJSON](https://dummyjson.com), a free fake API for practice projects
([documentation](https://dummyjson.com/docs), [source code](https://github.com/Ovi/DummyJSON)).

| Method      | Endpoint                                                            | Used for                                   |
| ----------- | ------------------------------------------------------------------- | ------------------------------------------ |
| POST        | `/auth/login`                                                       | Log in with a username and get a token     |
| GET         | `/auth/me`                                                          | Send the token, get the email and the role |
| GET         | `/products/categories`                                              | List the categories                        |
| GET         | `/products/category/laptops` (also `tablets`, `mobile-accessories`) | List the online products                   |
| POST        | `/products/add`                                                     | Add a product                              |
| PUT, DELETE | `/products/{id}`                                                    | Edit and delete a product                  |

A fake API gives real answers but does not keep changes. That is why:

- new customer accounts are saved in the browser (`services/account-store.service.ts`),
- changes to online products and categories are saved in the browser and put on top of the API's list
  (`services/local-changes.service.ts`).

DummyJSON lists its public test accounts at https://dummyjson.com/users. For example, `emilys` with the
password `emilyspass` has the role `admin`, and `averyp` with `averyppass` has the role `user`.

Customer passwords, and passwords saved with "Remember my password", are stored in the browser without
encryption. This is for a class demo only. A real website must not do this.

## Good to know

- The shop catalogue, the carts and the orders live in the browser. The Online and Categories pages and the DummyJSON login need the internet.
- No order is sent to a server and no payment is taken.
- New accounts are customers.
- The 22 shop products come from DummyJSON and are saved in the code.
- The Online and Categories pages are not in the menu. Open them at http://localhost:4200/online and
  http://localhost:4200/categories
- The product photos are in `public/assets`, so they work without the internet. A photo may show a similar
  model. To change one, replace the file and keep the same name.

## Photo sources

The photos come from [Wikimedia Commons](https://commons.wikimedia.org). We cropped them to fit. The licences
ask us to name the photographers.

| File                                   | Original photo                                                           | Photographer       | Licence         |
| -------------------------------------- | ------------------------------------------------------------------------ | ------------------ | --------------- |
| `laptops/macbook-pro-14.jpg`           | MacBook Pro (14-inch, M5, Space Black).jpg                               | AzureSaturn        | CC0             |
| `laptops/asus-zenbook-duo.jpg`         | ASUS ZenBook Duo UX481FL.jpg                                             | KKPCW              | CC BY-SA 4.0    |
| `laptops/huawei-matebook.jpg`          | Huawei MateBook 14 OLED (Oct 1, 2025).jpg                                | 茅野ふたば         | CC BY-SA 4.0    |
| `laptops/lenovo-yoga.jpg`              | Lenovo Yoga 13 2 in 1 convertible PC.jpg                                 | Intel Free Press   | CC BY-SA 2.0    |
| `laptops/dell-xps-13.jpg`              | Dell XPS 13 (2018).png                                                   | AnVuong1222004     | CC BY-SA 4.0    |
| `tablets/ipad-mini.jpg`                | IPad Mini 6 - 1.jpg                                                      | Kyu3a              | CC BY-SA 4.0    |
| `tablets/samsung-galaxy-tab-s8.jpg`    | Samsung Galaxy Tab S8.jpg                                                | Hajoon0102         | CC BY-SA 4.0    |
| `tablets/samsung-galaxy-tab.jpg`       | Samsung Galaxy Tab S2 displaying Android lock screen.jpg                 | Gannu03            | CC BY-SA 4.0    |
| `accessories/amazon-echo-plus.jpg`     | Amazon Echo Plus.jpg                                                     | Asivechowdhury     | CC BY-SA 4.0    |
| `accessories/apple-airpods.jpg`        | AirPods (cropped).jpg                                                    | Maurizio Pesce     | CC BY 2.0       |
| `accessories/airpods-max.jpg`          | Apple airpods max 3.jpg                                                  | Arne Müseler       | CC BY-SA 3.0 DE |
| `accessories/wireless-charger.jpg`     | Wireless Charger white front.jpg                                         | 茅野ふたば         | CC BY-SA 4.0    |
| `accessories/homepod-mini.jpg`         | Apple HomePod mini.jpg                                                   | Arne Müseler       | CC BY-SA 3.0 DE |
| `accessories/iphone-charger.jpg`       | Apple 5W USB Power Adapter (4937).jpg                                    | Gregory Varnum     | CC BY-SA 4.0    |
| `accessories/battery-pack.jpg`         | USB power bank.jpg                                                       | Ronggy             | Public domain   |
| `accessories/apple-watch-4.jpg`        | Apple Watch Series 4 Extract.png                                         | Janothan Parker    | CC BY-SA 4.0    |
| `accessories/beats-headphones.jpg`     | BEATS BY DR.DRE SOLO HD MONSTER HEADPHONE.jpg                            | Dinkun Chen        | CC BY-SA 4.0    |
| `accessories/iphone-silicone-case.jpg` | Apple iPhone 17 Silicone Case (Black).jpg                                | 茅野ふたば         | CC BY-SA 4.0    |
| `accessories/monopod.jpg`              | Monopod, selfi tayoqchasi, shtativ, masofadan boshqarish pulti bilan.jpg | Solijon Solayev    | CC BY-SA 4.0    |
| `accessories/ring-light.jpg`           | Ring Light 25280737679.jpg                                               | Serhan Meewisse    | CC0             |
| `accessories/selfie-stick.jpg`         | 2026-10-04 Selfie-Stick Insta360 X6 HOF9298-HDR RAW-Export.png           | PantheraLeo1359531 | CC BY-SA 4.0    |
| `accessories/camera-tripod.jpg`        | Camera tripod.jpg                                                        | deavmi             | CC BY-SA 4.0    |
