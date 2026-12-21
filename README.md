# Shamim Zaki Store

A catalog website for a shop that sells watches, earbuds and gadgets. Customers browse the catalog, fill a cart, and send the order on WhatsApp. There is no checkout and no payment on the site.

**Live site:** https://shamim-zaki-store.vercel.app

![Scrolling through the site](docs/scroll.gif)

## What it does

- Shows more than 120 products with a photo, a price in rupees and a product code (such as `SZ-005`).
- Sorts products into six collections: gents watches, ladies watches, smart watches, sports and digital, earbuds and audio, accessories.
- Lets the customer search by name or code and filter by collection.
- Keeps the cart on the customer's phone, so it is still there on the next visit.
- Opens WhatsApp with the whole order already written: codes, quantities and the total.

## Screenshots

| Hero | New arrivals |
| --- | --- |
| ![Hero](docs/hero.jpg) | ![New arrivals](docs/new-arrivals.jpg) |

| How it works | Collections |
| --- | --- |
| ![How it works](docs/how-it-works.jpg) | ![Collections](docs/collections.jpg) |

| Featured earbuds | Catalog |
| --- | --- |
| ![Featured earbuds](docs/featured.jpg) | ![Catalog](docs/catalog.jpg) |

| Questions | Closing panel and footer |
| --- | --- |
| ![Questions](docs/faq.jpg) | ![Closing panel and footer](docs/footer.jpg) |

| Mobile |
| --- |
| <img src="docs/mobile-hero.jpg" width="230" alt="Mobile hero"> <img src="docs/mobile-catalog.jpg" width="230" alt="Mobile catalog"> |

## Admin panel

The owner signs in at `/admin.html` with a password and can add a product, change one, or delete one. The shop reads its products from the server, so a change shows on the site as soon as it is saved.

- A new product gets the next free code. A deleted product's code is never used again.
- A photo chosen in the panel is cut to a square and made smaller before it is uploaded.
- On Vercel the catalog and uploaded photos are kept in a Blob store. The password is the `ADMIN_PASSWORD` setting of the Vercel project.

## How it is built

Plain HTML, CSS and JavaScript, with no framework and no build step. One small server function handles the catalog.

- **Three.js** draws the wristwatch in the hero. It shows the visitor's own time, tilts with the pointer, spins when dragged and turns as the page scrolls.
- **Motion** (the plain JavaScript build of Framer Motion) runs the animations: the hero text coming in, sections rising on scroll, the progress line and the photo parallax.
- Fonts are Newsreader for headings and Hanken Grotesk for text.
- Both libraries load from a CDN. If they fail to load, the page still shows everything, with a photo in place of the 3D watch.

| File | What it holds |
| --- | --- |
| `index.html` | The page |
| `css/styles.css` | Shop styles |
| `js/products.js` | The collections, and the code that loads the products |
| `js/app.js` | Catalog grid, search, filters, cart and the WhatsApp order message |
| `js/hero3d.js` | The 3D hero watch, built with Three.js |
| `js/motion.js` | Page animations, built with Motion |
| `admin.html`, `js/admin.js`, `css/admin.css` | The admin panel |
| `api/products.js` | Reads the catalog and saves changes from the admin panel |
| `api/_store.js` | Where the catalog is kept: Vercel Blob online, a local folder on your computer |
| `data/products.json` | The starting catalog |
| `images/products/` | Product photos that ship with the site |

## Run it on your computer

```bash
ADMIN_PASSWORD=choose-a-test-password node dev-server.mjs
```

Then open http://localhost:4174 for the shop and http://localhost:4174/admin.html for the admin panel. Changes made here are saved in the `.local-store` folder and do not touch the live site.
