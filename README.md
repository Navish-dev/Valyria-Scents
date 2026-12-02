<p align="center">
  <img src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Crect width='64' height='64' rx='4' fill='%23ffffff' stroke='%23000' stroke-width='3'/%3E%3Ctext x='32' y='42' font-family='monospace' font-size='26' font-weight='900' fill='%23000000' text-anchor='middle' letter-spacing='-2'%3EVS%3C/text%3E%3C/svg%3E" width="64" height="64" alt="Valyria Scents logo">
</p>

<h1 align="center">Valyria Scents</h1>

<p align="center">
  <strong>Niche perfumery, blended to the mood inside and out.</strong><br>
  A fully static, neo-brutalist e-commerce storefront with Stripe payment integration.
</p>

<p align="center">
  <img src="https://img.shields.io/badge/stack-HTML%20%2B%20CSS%20%2B%20JS-black?style=flat-square" alt="Stack">
  <img src="https://img.shields.io/badge/backend-none-green?style=flat-square" alt="No backend">
  <img src="https://img.shields.io/badge/stripe-test%20mode-635bff?style=flat-square&logo=stripe&logoColor=white" alt="Stripe test mode">
  <img src="https://img.shields.io/badge/design-neo--brutalist-ff003c?style=flat-square" alt="Neo-brutalist">
  <img src="https://img.shields.io/badge/license-MIT-blue?style=flat-square" alt="MIT License">
</p>

<p align="center">
  <a href="https://navish-dev.github.io/Valyria-Scents/"><img src="https://img.shields.io/badge/LIVE%20DEMO-valyria--scents-ff003c?style=for-the-badge" alt="Live demo"></a>
</p>

---

## ✨ What is this?

**Valyria Scents** is a demo e-commerce website for a fictional niche fragrance house based in Bengaluru, India. The entire site is **pure static HTML/CSS/JS** — no frameworks, no build tools, no backend server. Every visual (bottles, labels, weather scenes) is generated with CSS and inline SVG. No image assets required.

It features a mood-reactive design system, an interactive scent lab, a full three-step checkout, and a working **Stripe Elements** payment gateway in test mode.

> [!NOTE]
> This is a **demo project**. No real payments are processed. The Stripe integration uses a test publishable key — no charges will ever be made.

---

## 🖥️ Pages

| Page | File | Description |
|------|------|-------------|
| **Home** | `index.html` | Hero with animated weather/mood picker, featured scents, Scent DNA archetype cards, marquee, editorial sections |
| **Shop** | `shop.html` | Filterable product grid — by family, mood, price, format. Sort by name, price, rating |
| **Product** | `product.html` | Single product detail — flavor radar, origin story, reviews, related scents, add-to-cart |
| **Scent Lab** | `lab.html` | Interactive "Find your scent" quiz, guided application timer, recipe builder with live stopwatch |
| **Checkout** | `checkout.html` | Three-step checkout (address → delivery → payment) with Stripe Elements, order summary, promo codes, confetti confirmation |

---

## 🎨 Design System

The site uses a **neo-brutalist / editorial** design language:

- **3px solid `#000` borders** everywhere — cards, buttons, inputs, sections
- **Hard box-shadow offsets** (e.g. `4px 4px 0 #000`) instead of soft blurs
- **Uppercase monospace labels** (`JetBrains Mono`) for eyebrows, badges, and micro-copy
- **No border-radius beyond `4px`** — squared-off, intentional
- **Four mood palettes** that re-skin the entire site via `data-weather` on `<html>`:

| Mood | Palette | Accent |
|------|---------|--------|
| ☀️ Sunlit | Warm white `#ffffff` | `#ff003c` red |
| 🌧️ Petrichor | Cool sage `#f1f6f5` | `#0047ff` blue |
| 🌙 Nocturne | Dusty violet `#f2f1f7` | `#7209b7` purple |
| 🍂 Slow | Parchment `#fcf5ef` | `#d95d39` burnt orange |

There is also a **dark theme** toggle (`data-theme="dark"`).

---

## 💳 Stripe Integration

The checkout page includes a fully working **Stripe Elements** card payment flow:

### How it works

1. **Stripe.js v3** is loaded from `https://js.stripe.com/v3/` in the `<head>`
2. A `CardElement` is mounted into `#stripe-card-element` with neo-brutalist styling
3. On "Place order," the card is tokenized client-side via `stripe.createPaymentMethod()`
4. The resulting PaymentMethod ID, card brand, and last4 are captured
5. The confirmation screen displays the card info (e.g. `Card (Stripe · VISA •••• 4242)`)

### Test mode

The integration uses a **Stripe test publishable key** — no real charges are ever made.

**Test card details:**

| Field | Value |
|-------|-------|
| Card number | `4242 4242 4242 4242` |
| Expiry | Any future date (e.g. `12/28`) |
| CVC | Any 3 digits (e.g. `424`) |

### Backend support (optional)

If you set `window.VALYRIA_STRIPE_ENDPOINT` to a URL before the checkout script loads, the code will:

1. POST `{ amount, currency, paymentMethodId, orderId }` to that URL
2. Expect `{ clientSecret }` in response
3. Call `stripe.confirmCardPayment(clientSecret)` to finalize

Without a backend, the demo completes the order client-side after tokenization.

### Fallback

If Stripe.js fails to load (e.g. offline, blocked), the checkout gracefully degrades to **manual card fields** (card number, expiry, CVC) for a simulated demo flow.

### Using your own Stripe key

Set `window.VALYRIA_STRIPE_KEY` before the checkout script runs:

```html
<script>
  window.VALYRIA_STRIPE_KEY = "pk_test_YOUR_KEY_HERE";
</script>
```

---

## 🚀 Getting Started

### Prerequisites

- A web browser (Chrome, Firefox, Safari, Edge)
- Any static file server — or just open `index.html` directly

### Option 1: Open directly

Double-click `index.html` in your file explorer. Everything works from `file://` — no server needed.

### Option 2: Local HTTP server (recommended)

Using **Python** (built into macOS/Linux, available on Windows):

```bash
cd valyria-scents
python -m http.server 4173
```

Then open **http://localhost:4173** in your browser.

Using **Node.js**:

```bash
npx serve valyria-scents -p 4173
```

Using **PHP**:

```bash
cd valyria-scents
php -S localhost:4173
```

Using **VS Code**: Install the [Live Server](https://marketplace.visualstudio.com/items?itemName=ritwickdey.LiveServer) extension and click "Go Live."

> [!TIP]
> A local server is recommended for the Stripe integration to work properly. `stripe.js` loads from Stripe's CDN and may be blocked on `file://` protocol.

---

## 📁 Project Structure

```
valyria-scents/
├── index.html              # Home page
├── shop.html               # Shop / product listing
├── product.html            # Single product detail
├── lab.html                # Scent Lab — quiz + timer
├── checkout.html           # Three-step checkout + Stripe
│
├── css/
│   ├── base.css            # Reset, tokens, design system, controls
│   ├── chrome.css          # Header, footer, search modal, mobile menu, toast
│   ├── home.css            # Home page sections
│   ├── shop.css            # Shop grid, filters, sort
│   ├── product.css         # Product detail page
│   ├── lab.css             # Scent Lab — quiz, timer, recipes
│   ├── checkout.css        # Checkout forms, Stripe, confirmation
│   └── responsive.css      # Breakpoints and mobile overrides
│
└── js/
    ├── boot.js             # Sync paint guard — restores theme + mood before first render
    ├── data.js             # All product data, weather configs, brew methods, reviews
    ├── app.js              # Shared app layer (MC namespace) — cart, state, header, search, theme
    ├── home.js             # Home page interactivity — weather picker, archetype cards
    ├── shop.js             # Shop filters, sort, grid rendering
    ├── product.js          # Product detail — radar chart, reviews, add-to-cart
    ├── lab.js              # Scent quiz, guided timer, recipe builder
    └── checkout.js         # Checkout flow, Stripe Elements, order confirmation
```

---

## ⚡ Features

### 🛒 E-Commerce
- Full cart system (add, remove, update quantity) persisted in `localStorage`
- Three-step checkout with real-time validation
- Three payment methods: **UPI**, **Card (Stripe)**, **Cash on Delivery**
- Promo code system (try `VALYRIA10` for 10% off)
- Delivery options: Standard (3–5 days, free over ₹999) and Express (1–2 days, ₹129)
- Order confirmation with timeline, order ID, and copy-to-clipboard
- Confetti animation on successful order 🎉

### 🌦️ Mood System
- Four weather/mood palettes that re-skin the entire site
- Animated weather scene (sun, rain, stars, clouds, mist) in the hero
- Mood persisted across page loads via `localStorage`
- Product recommendations change based on selected mood

### 🔍 Smart Search
- `⌘K` / `Ctrl+K` keyboard shortcut opens a command palette
- Fuzzy search across product names, notes, families, and moods
- Quick-jump results with keyboard navigation

### 🧪 Scent Lab
- "Find your scent" quiz — answer questions to get personalized recommendations
- Guided application timer with per-step countdown
- Recipe builder with dose ratios and grind recommendations

### 🎯 Product Detail
- SVG-generated bottle artwork (no image files)
- Flavor radar chart (acidity, body, sweetness, bitterness, aroma)
- Origin story with producer, process, and region
- Real-time review display with star ratings

### ♿ Accessibility
- Skip-to-content link on every page
- Proper ARIA labels, roles, and `aria-pressed` states
- Keyboard navigable — tab, enter, escape, arrow keys
- Respects `prefers-reduced-motion` — disables animations
- Screen-reader friendly hidden text (`.sr-only`)

### 📱 Responsive
- Fully responsive from 320px to ultrawide
- Mobile menu with slide-in drawer
- Touch-friendly tap targets (minimum 44px)
- Fluid typography with `clamp()`

---

## 🧾 Payment Methods

| Method | Behavior |
|--------|----------|
| **UPI** | Demo only — accepts any valid-looking UPI ID (e.g. `name@bank`), no real collect request is sent |
| **Card (Stripe)** | Real Stripe Elements integration — tokenizes card via `createPaymentMethod()`. Use test card `4242 4242 4242 4242` |
| **Cash on Delivery** | Adds ₹29 fee. Available on orders under ₹5,000. No real courier is dispatched |

---

## 🛠️ Configuration

All configuration is done via global `window` variables set **before** the scripts load:

| Variable | Type | Default | Description |
|----------|------|---------|-------------|
| `VALYRIA_STRIPE_KEY` | `string` | `pk_test_Tm4d...` | Stripe publishable key |
| `VALYRIA_STRIPE_ENDPOINT` | `string` | `undefined` | Backend URL for server-side PaymentIntent confirmation |

Example:

```html
<script>
  window.VALYRIA_STRIPE_KEY = "pk_test_YOUR_KEY";
  window.VALYRIA_STRIPE_ENDPOINT = "https://your-server.com/api/pay";
</script>
<script src="js/boot.js"></script>
```

---

## 🧰 Tech Stack

| Layer | Technology |
|-------|-----------|
| Markup | Semantic HTML5 |
| Styling | Vanilla CSS3 (custom properties, `clamp()`, grid, flexbox) |
| Scripting | Vanilla ES5 JavaScript (no transpiler, no bundler) |
| Fonts | [Inter](https://rsms.me/inter/) (body), [JetBrains Mono](https://www.jetbrains.com/lp/mono/) (mono) |
| Payments | [Stripe.js v3](https://stripe.com/docs/js) + Stripe Elements |
| Icons | Inline SVG (no icon library) |
| Images | None — all visuals are CSS + SVG generated |
| Build | None — zero build step, ship as-is |
| Backend | None — fully static, runs from any file server or CDN |

---

## 🚢 Deployment

Since the site is fully static, deploy it anywhere:

### GitHub Pages

```bash
# Push to GitHub, then in repo Settings → Pages → Source → main branch
```

### Netlify / Vercel

Drag and drop the `valyria-scents` folder — no build command needed.

### Cloudflare Pages

```bash
# Connect your repo → Build command: (leave empty) → Output directory: /
```

### Nginx

```nginx
server {
    listen 80;
    server_name valyriascents.com;
    root /var/www/valyria-scents;
    index index.html;

    location / {
        try_files $uri $uri/ =404;
    }
}
```

> [!IMPORTANT]
> For Stripe Elements to work in production, you must replace the test publishable key with your own **live** key from the [Stripe Dashboard](https://dashboard.stripe.com/apikeys), and set up a backend server to create PaymentIntents via `VALYRIA_STRIPE_ENDPOINT`.

---

## 📦 Product Catalog

The site ships with **8 fragrances**, all defined in `js/data.js`:

| # | Name | Price | Family | Mood |
|---|------|-------|--------|------|
| 01 | First Rain | ₹649 | Earthy, Floral | 🌧️ Petrichor |
| 02 | Sunday Sun | ₹699 | Citrus, Fresh | ☀️ Sunlit |
| 03 | Midnight Oil | ₹749 | Oriental, Woody | 🌙 Nocturne |
| 04 | Slow Morning | ₹599 | Floral, Powdery | 🍂 Slow |
| 05 | Cloud Nine | ₹679 | Floral, Clean | ☁️ Cloudy |
| 06 | Highland Mist | ₹849 | Green, Fresh | 🌫️ Mist / Slow |
| 07 | Velvet Dusk | ₹699 | Gourmand, Fruity | 🌙 Nocturne |
| 08 | Golden Hour | ₹729 | Floral, Sweet | ☀️ Sunlit / Slow |

Products can be customized by editing `js/data.js` — the entire site renders from this single data file.

---

## 🤝 Contributing

1. **Fork** the repo
2. Create a feature branch: `git checkout -b feat/my-feature`
3. Commit your changes: `git commit -m "Add my feature"`
4. Push to the branch: `git push origin feat/my-feature`
5. Open a **Pull Request**

### Code style

- No build tools — keep it vanilla HTML/CSS/JS
- CSS custom properties for all color tokens
- ES5 syntax (no arrow functions, no `let`/`const`, no template literals)
- All `<button>` elements must have a `type` attribute
- All interactive elements need ARIA labels

---

## 📜 License

This project is open source under the [MIT License](LICENSE).

---

<p align="center">
  <sub>Built with vanilla HTML, CSS, and JS. No frameworks were harmed in the making of this website.</sub><br>
  <sub>Fragrances are fictional. Moods are real. ☁️</sub>
</p>
