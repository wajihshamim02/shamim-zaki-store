# Shamim Zaki Store

A catalog website for a shop that sells watches, earbuds and gadgets. Customers browse the catalog, fill a cart, and send the order on WhatsApp. There is no checkout and no payment on the site.

**Live site:** https://shamim-zaki-store.vercel.app

![Scrolling through the site](docs/scroll.gif)

## What it does

- Shows 127 products with a photo, a price in rupees and a product code (such as `SZ-005`).
- Sorts products into six shelves: gents watches, ladies watches, smart watches, sports and digital, earbuds and audio, accessories.
- Lets the customer search by name or code and filter by shelf.
- Keeps the cart on the customer's phone, so it is still there on the next visit.
- Opens WhatsApp with the whole order already written: codes, quantities and the total.

## Screenshots

| Hero | Shelves |
| --- | --- |
| ![Hero](docs/hero.jpg) | ![Shelves](docs/shelves.jpg) |

| Featured earbuds | Catalog |
| --- | --- |
| ![Featured earbuds](docs/featured.jpg) | ![Catalog](docs/catalog.jpg) |

| How it works | Questions |
| --- | --- |
| ![How it works](docs/how-it-works.jpg) | ![Questions](docs/faq.jpg) |

| Footer | Mobile |
| --- | --- |
| ![Footer](docs/footer.jpg) | <img src="docs/mobile-hero.jpg" width="230" alt="Mobile hero"> <img src="docs/mobile-catalog.jpg" width="230" alt="Mobile catalog"> |

## How it is built

Plain HTML, CSS and JavaScript. There is no framework and no build step.

| File | What it holds |
| --- | --- |
| `index.html` | The page, including the hero watch drawn in SVG |
| `css/styles.css` | All styles |
| `js/products.js` | The catalog: name, price, shelf and photo for each product |
| `js/app.js` | Catalog grid, search, filters, cart and the WhatsApp order message |
| `js/hero.js` | The hero watch, which shows the real time and changes as you scroll |
| `images/products/` | Product photos |

## Run it on your computer

```bash
python3 -m http.server 4173
```

Then open http://localhost:4173.

## Change the catalog

Each product is one row in `js/products.js`:

```js
['Ladies fashion watch', 1250, 'L', 'SZ-004'],
```

The product code comes from the row's position, so add new products at the end of the list. To remove a product, replace its row with `null` so the other codes stay the same.
