# Little Twirls • frontend demo

Use Node.js 24. Run `npm start` from this folder after `npm ci` and `npm run build` to serve the static build at http://127.0.0.1:4173. Stop the server with Ctrl+C. For source changes run `npm ci`, then `npm run dev`. Regenerate the static out folder with `npm run build`. Use only fictional customer details.

## Client walkthrough

1. Choose Build your own. Pick Classic, select a numbered stem and choose Lilac under Ribbon rose. Add two chocolates and one lipstick. This uses all four demo gift points. Remove an item to recover space.
2. Choose paper and ribbon, add to the bag and try Edit. Prices are examples in INR. The base product determines the starting price and stock. The size adjustment and gifts change the total.
3. In checkout try PIN 110001 or 400001. Use a future date for scheduled delivery. Choose anonymous gifting and write a note. Test failure or expiry before simulating payment. The demo has one scheduled or express slot per service, PIN and date. Time is in IST.
4. Open Owner demo in the footer. Find the new order, advance its status and review it in Account. In Gifts set lipstick total units to committed quantity plus one. Save. Record a WhatsApp order with that lipstick, unpaid. Check that another lipstick is unavailable. Advance the clock 24 hours in Orders and check again.
5. Change gift limits under Sizes and check the builder. Reset demo data in the owner view between presentations. Google and OTP use the same fictional account. The test code is 123456.

## Scope

This is an interactive frontend prototype. All data stays in this browser tab's session and may be cleared when it closes. The sample owner view is open to everyone. Sign-in, payments, order tracking, holds and delivery are simulations. Chat actions copy text only. No external messages, bookings, payments or server reservations occur. Website checkout holds last only within the open checkout. Photos are generated concept imagery. Catalogue editing covers the included products and gift types. Manual entry models a preset bouquet with one optional extra and free-text notes.

Before launch connect authentication, server inventory and atomic reservations, admin permission checks, payment verification, courier availability, notifications and order storage. Replace sample products, prices, photos, contact details, service zones and limits with approved data.

## Checks

With the built demo running, set CHROME_PATH to a Chromium executable and run `npm test` after installing dependencies. The script also recognises the local Windows Playwright headless shell build 1255. It exercises mixed flowers, gift limits, checkout failures and expiry, a scheduled order, shared stock, session reload and a mobile layout. Screenshots are written to the project root.

