# Coral Owl Supply Co. — a fictional class store for ISM 4420/6555

A small static website that looks and behaves like an online store, so students can watch real GA4 and Microsoft Clarity data arrive. Nothing is for sale, no payment is taken, and no personal information is collected.

## What's in it

| File | What it does |
|---|---|
| `index.html` | Home page: featured products and a pretend newsletter form |
| `shop.html` | Catalog with category filters and site search (`?q=`) |
| `product.html?id=…` | Product page with quantity and Add to cart |
| `cart.html` | Cart with quantity changes and Remove |
| `checkout.html` | Two-step fake checkout: shipping tier and coupon, then a demo payment choice |
| `thankyou.html` | Order confirmation with the transaction ID |
| `privacy.html` | Plain-language privacy notice (part of the lesson) |
| `config.js` | **The only file you edit:** your GA4 Measurement ID and Clarity Project ID |
| `assets/` | Styles, the product list and the store's script |

Every page has a consent banner. GA4 and Clarity load only after a visitor selects **Accept analytics**.

## Setup (about 30 minutes)

1. **Host it on GitHub Pages.**
   - Create a public repository and upload every file and the `assets` folder, keeping the folder structure.
   - In the repository, go to **Settings > Pages**, choose **Deploy from a branch**, select `main` and `/ (root)`, and save.
   - After a minute or two, the site is at `https://<account>.github.io/<repository>/`.
2. **Create the GA4 property.**
   - In Google Analytics, open **Admin > Create > Account**, then create a property named *Coral Owl Supply Co.* with the time zone *America/New_York* and the currency *USD*.
   - When asked about business objectives, choosing baseline reports gives you the same Life cycle report menu as the Google demo account.
   - Add a **Web** data stream with the site's GitHub Pages address. Leave Enhanced measurement on: it records page views, scrolls, outbound clicks, site search (the `q` parameter) and form interactions automatically.
   - Copy the stream's **Measurement ID** (it starts with `G-`).
3. **Paste the ID into `config.js`** (`GA_MEASUREMENT_ID`), then upload the changed file to GitHub.
4. **Keep the data for the whole semester.** GA4 keeps detailed event data for 2 months by default, so set **Admin > Data collection and modification > Data retention** to 14 months.
5. **Mark the key events.**
   - Place one test order and submit the newsletter form first, so the events exist.
   - Then go to **Admin > Data display > Key events** and make sure `purchase` and `generate_lead` are both marked as key events.
6. **Optional: Microsoft Clarity.** Create a free project for the same address, copy its **Project ID** into `config.js` (`CLARITY_PROJECT_ID`), and upload the file again. Clarity's settings can also connect it to your GA4 property.
7. **Test it.**
   - Open the site with `?debug=1` at the end of the address, accept analytics, and place an order.
   - A dark panel lists every event as it fires.
   - In GA4, **Admin > DebugView** shows the same events in real time, and **Reports > Realtime** shows the visit.
   - Standard reports fill in over the next 24 to 48 hours.
8. **Give students access, if they'll analyze it themselves.** Add their Google accounts as *Viewer* under **Admin > Property access management**. Otherwise, demo from your own screen.

Students can turn the event panel on with `?debug=1` and off with `?debug=0`, or with the link at the bottom of every page.

## Events the store sends (GA4 recommended ecommerce events)

| Event | When it fires | Key parameters |
|---|---|---|
| `view_item_list` | A product grid shows (home, category, search results) | `item_list_id`, `item_list_name`, `items` |
| `select_item` | A product is clicked in a grid | `item_list_id`, `items` |
| `view_item` | A product page opens | `value`, `items` |
| `add_to_cart` | Add to cart, or a cart quantity goes up | `value`, `items` |
| `remove_from_cart` | Remove, or a cart quantity goes down | `value`, `items` |
| `view_cart` | The cart page opens with items in it | `value`, `items` |
| `begin_checkout` | Check out is clicked | `value`, `items` |
| `add_shipping_info` | Step 1 of checkout is completed | `shipping_tier`, `items` |
| `add_payment_info` | Place demo order is clicked | `payment_type`, `items` |
| `purchase` | The demo order is placed | `transaction_id`, `value`, `tax`, `shipping`, `coupon`, `items` |
| `search` | A search is run | `search_term` |
| `generate_lead` | The newsletter form is submitted | `lead_source` (no email is sent) |

`value` is the item total after the coupon. Tax and shipping are sent separately, as Google recommends. The coupon code `OWLS10` takes 10% off.

## Ideas for class, by module

- **Module 2:** have the class click Add to cart while you watch GA4 Realtime or DebugView. Data arrives in seconds.
- **Module 3:** each student builds UTM links, for example `…/index.html?utm_source=instagram&utm_medium=social&utm_campaign=spring_sale`, and visits through them. A week later, look at their campaigns in Traffic acquisition.
- **Module 4:** use the Landing page and Pages and screens reports, plus the `search_term` values students typed.
- **Module 5:** use the Purchase journey and Ecommerce purchases reports, revenue by item, and the coupon's effect.
- **Modules 6 and 8:** use Clarity heatmaps of the product and checkout pages, and recordings of real class sessions. Turn what you see into test hypotheses (for example, “Moving the coupon field will raise completed checkouts”).
- **Module 7:** build a funnel exploration in Explore from `view_item` through `add_to_cart`, `begin_checkout`, `add_shipping_info`, `add_payment_info` and `purchase`.
- **6555:** link the property to BigQuery and query the raw events alongside Google's public sample.

## Privacy and good practice

- No names, emails, addresses or payment details are collected. The newsletter field and checkout keep nothing.
- Clarity masks page text and typed input by default. Keep it that way.
- Microsoft says Clarity shouldn't be used on sites aimed at people under 18. This store is for college students.
- Tell students the store is a class exercise and that their clicks (not their identities) become class data.
- To start over in a browser, clear the site's storage. The cart, consent choice and event log live in local storage.

## Changing products

Edit `assets/products.js`. Each product needs an `id`, `name`, `category`, `price`, `color` and a drawing `shape` (`mug`, `tumbler`, `tote`, `sleeve`, `cap`, `hoodie`, `notebook` or `stickers`).
