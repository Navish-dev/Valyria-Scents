# Valyria Scents

A static storefront for a fictional niche fragrance house in Bengaluru. Five HTML pages share a mood-reactive design system, a cart, a scent quiz and a three-step checkout. Everything is plain HTML, CSS and JavaScript: no framework, no build step and no backend.

[Open the live site](https://navish-dev.github.io/Valyria-Scents/)

> This is a demo project. Card checkout uses Stripe test mode, UPI is simulated and no real order is fulfilled.

## Pages

| Page | File | What it covers |
| --- | --- | --- |
| Home | `index.html` | Mood picker, featured scents, scent profiles and editorial sections |
| Shop | `shop.html` | Product grid with family, mood, price and format filters |
| Product | `product.html` | Scent notes, bottle artwork, reviews and add-to-cart |
| Scent Lab | `lab.html` | Scent quiz, application timer and recipe builder |
| Checkout | `checkout.html` | Address, delivery and payment steps with an order summary |

## Run locally

The site works from `file://`, but a local server is better for the external Stripe script:

```sh
python -m http.server 4173
```

Open `http://localhost:4173`. Any static server works; there is nothing to install or build.

## Checkout

The checkout supports three payment methods:

- **Card** uses Stripe Elements in test mode. Use card `4242 4242 4242 4242`, any future expiry date and any three-digit CVC.
- **UPI** accepts a valid-looking ID such as `name@bank` for the demo and sends no collect request.
- **Cash on delivery** adds a ₹29 fee. No courier is dispatched.

Promo code `VALYRIA10` gives 10% off.

Stripe and the payment endpoint can be configured with globals set before `js/checkout.js` loads:

```html
<script>
  window.VALYRIA_STRIPE_KEY = "pk_test_YOUR_KEY";
  window.VALYRIA_STRIPE_ENDPOINT = "https://your-server.example/api/pay";
</script>
```

Without `VALYRIA_STRIPE_ENDPOINT`, the demo completes the order in the browser after `stripe.createPaymentMethod()`. With an endpoint, it sends `{ amount, currency, paymentMethodId, orderId }` and expects `{ clientSecret }`, then calls `stripe.confirmCardPayment()`. If Stripe.js is blocked or offline, the form falls back to manual card fields for a simulated order.

## Design

- Four mood palettes switch through `data-weather` on `<html>`: Sunlit, Petrichor, Nocturne and Slow. A separate dark theme uses `data-theme="dark"`.
- Borders, hard shadows and uppercase monospace labels give the pages a neo-brutalist look.
- Bottles, labels and weather scenes are drawn with CSS and inline SVG.
- Cart and mood choices persist in `localStorage`.
- Pages include skip links, labelled controls, keyboard navigation and reduced-motion rules.

## Project structure

```text
.
├── index.html, shop.html, product.html, lab.html, checkout.html
├── css/
│   ├── base.css         design tokens, reset and controls
│   ├── chrome.css       header, footer, search and mobile menu
│   ├── home.css, shop.css, product.css, lab.css, checkout.css
│   └── responsive.css   breakpoints and mobile overrides
├── js/
│   ├── boot.js          restores theme and mood before first paint
│   ├── data.js          products, moods, quiz data and reviews
│   ├── app.js           shared state, cart, search, header and theme
│   └── home.js, shop.js, product.js, lab.js, checkout.js
├── report_assets/       screenshots used in the project report
└── build_report.py, report_*.py
```

`build_report.py` and the `report_*.py` scripts generate the written project report; they are not needed to run the storefront.

## License

[MIT](LICENSE). Fragrances are fictional; any resemblance to a real perfume is accidental.
