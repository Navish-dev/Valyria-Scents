# -*- coding: utf-8 -*-
"""Chapters 4 to 6, appendix and references."""
from report_lib import ReportBuilder

ASSETS = r"D:\valyria-scents\report_assets"


def chapter4(b):
    b.h1("CHAPTER 4: IMPLEMENTATION", page_break=True)
    b.h2("4.1 Module Description")
    b.p("The application is divided into the modules listed in Table 4.1. Figure 4.1 shows how the files relate to one another and where the shared layer sits.")
    b.table_caption("4.1", "Module description")
    b.table(
        ["Module", "Files", "Purpose", "Input \u2192 Output"],
        [
            ["Shared shell", "js/app.js, js/boot.js", "Header, footer, drawers, cart, promo, search, theme and mood", "Events \u2192 shared UI"],
            ["Design system", "css/base.css \u2026 responsive.css", "Tokens, chrome, page styles and breakpoints", "Tokens \u2192 rendered layout"],
            ["Catalogue", "shop.html, js/shop.js", "Filters, sort, quick view and empty state", "Query + filters \u2192 grid"],
            ["Smart search", "js/app.js, js/shop.js", "Intent scoring, chips and command palette", "Text \u2192 ranked products"],
            ["Product detail", "product.html, js/product.js", "SVG bottle, radar, reviews and related scents", "Product id \u2192 detail page"],
            ["Scent Lab", "lab.html, js/lab.js", "Quiz, guided timer and recipe builder", "Answers \u2192 archetype + recipe"],
            ["Checkout", "checkout.html, js/checkout.js", "Validation, delivery, promo, Stripe and order", "Form \u2192 order + confirmation"],
            ["Persistence", "localStorage via js/app.js", "Cart, wishlist, mood, theme, quiz and last order", "State \u2194 browser storage"],
        ],
        widths=[1.08, 1.48, 2.00, 1.21],
        font_size=9,
    )
    b.figure(ASSETS + r"\fig41.png", 5.45, "4.1", "Module map of the static site")
    b.p("Table 4.2 maps the topics taught in the course to where each is applied in Valyria Scents.")
    b.table_caption("4.2", "Mapping of course topics to their implementation")
    b.table(
        ["Course topic", "Where it is used in Valyria Scents"],
        [
            ["HTML5 semantics and forms", "header/nav/main/section/article/footer, labelled inputs, fieldsets, the three checkout forms"],
            ["CSS Flexbox, Grid, media queries, custom properties", "Product grids, filter rail, checkout columns, four mood palettes and a dark theme via [data-theme]"],
            ["CSS animations and transitions", "Hero weather scenes, card reveals, marquee, drawer slide, toast and confetti"],
            ["DOM events", "click, input, submit, keydown, drag-and-drop, touch and scroll listeners"],
            ["Conditionals, loops, arrays, objects", "map, filter, reduce, sort, Object.keys and Set in the catalogue, cart and quiz"],
            ["Functions, closures, higher-order functions", "money(), esc(), clamp(), the MC namespace and event handlers that capture product ids"],
            ["Objects, prototypes and modules", "PRODUCTS, WEATHERS and REVIEWS objects; the MC module pattern; small constructors in lab.js"],
            ["Asynchronous JavaScript, Fetch, promises", "Stripe.js loading, createPaymentMethod(), clipboard writes and the order confirmation delay"],
            ["Validation, timers, Date", "Email, phone and PIN checks; setInterval for the dry-down timer; order timestamps"],
            ["SVG and generated graphics", "Bottle artwork, glyphs, radar chart, weather scenes and the performance chart"],
            ["localStorage and JSON", "Cart, wishlist, mood, theme, quiz result and last order, all guarded by try/catch"],
        ],
        widths=[2.05, 3.72],
        font_size=9,
    )

    b.h2("4.2 User Interface Design")
    b.p("The interface follows the neo-brutalist identity described in Chapter 2: 3 px black borders, hard offset shadows, monospaced micro-labels, four-pixel radii and a paper-like background. Colour is carried by the active mood and used sparingly, so meaning never depends on hue alone.")
    b.figure(ASSETS + r"\home-light.png", 4.65, "4.2", "Home page: hero, house words and the mood window")
    b.p("The home page opens with a split hero. On the left, a short editorial statement, the house words \u201cFire and fragrance\u201d and two calls to action; on the right, an animated weather window that doubles as the mood picker. Below the fold, a featured shelf, an origin trail and a Scent DNA teaser lead into the catalogue and the Lab.")
    b.figure(ASSETS + r"\home-dark.png", 4.65, "4.3", "Home page in the Nocturne mood with the dark theme")
    b.p("Mood and theme are independent. Choosing Nocturne changes the accent, surface and scene, while the dark theme inverts the paper and ink tokens. Both are written to localStorage by app.js and restored by boot.js before the first paint, so there is no flash of the wrong palette.")
    b.figure(ASSETS + r"\shop.png", 4.65, "4.4", "Shop page with the filter rail and smart search")
    b.p("The shop page pairs a sticky filter rail with a responsive product grid. Filters cover family, mood, price and format; active filters appear as removable chips. The search field accepts full sentences such as \u201csomething woody for evenings under \u20b9700\u201d, shows the recognised intent and ranks the catalogue. Quick view opens a compact buy panel without leaving the grid.")
    b.figure(ASSETS + r"\product.png", 4.65, "4.5", "Product detail page with the SVG bottle and radar chart")
    b.p("Each product page is generated from the same data record. The bottle, label and stage are inline SVG tinted by the product palette; the radar chart plots acidity, body, sweetness, bitterness and aroma; the origin block names the producer, process and varietal; and the review list is filtered by product name.")
    b.figure(ASSETS + r"\lab-quiz.png", 4.65, "4.6", "Scent Lab quiz in progress")
    b.p("The Scent Lab turns the catalogue into a set of tools. The quiz asks six questions, averages the chosen option scores into a five-axis profile, and picks the nearest archetype by Manhattan distance. The same page hosts a guided dry-down timer with per-step countdowns and a recipe builder that recalculates ratios as the strength changes.")
    b.figure(ASSETS + r"\checkout.png", 4.65, "4.7", "Three-step checkout with the Stripe CardElement mounted")
    b.p("Checkout is split into address, delivery and payment. Each step validates before it advances, the order summary stays visible, and the promo field accepts VALYRIA10 for a ten per cent discount. Choosing Card mounts a Stripe CardElement in test mode; the page never sees the card number, only the returned PaymentMethod identifier.")
    b.figure(ASSETS + r"\home-mobile.png", 2.10, "4.8", "Home page at 390 px")
    b.p("On phones the navigation collapses into a drawer, the hero becomes a single column, secondary header controls are hidden and the product grid drops to one or two columns. Tap targets remain at least 44 px, and the layout is tested from 320 px upwards.")

    b.h2("4.3 Key Algorithms / Code Snippets")
    b.h3("4.3.1 Cart normalisation and pricing")
    b.code([
        "function normalizeCart(raw) {",
        "  if (!Array.isArray(raw)) return [];",
        "  return raw.map(function (line) {",
        "    var p = productById(line.id);",
        "    if (!p) return null;",
        "    var grind = GRINDS.indexOf(line.grind) !== -1 ? line.grind : GRINDS[0];",
        "    return { id: p.id, grind: grind, sub: !!line.sub,",
        "             qty: clamp(Number(line.qty) || 1, 1, 12) };",
        "  }).filter(Boolean);",
        "}",
        "",
        "function unitPrice(line) {",
        "  var p = productById(line.id);",
        "  if (!p) return 0;",
        "  return line.sub ? Math.round(p.price * (1 - SUB_DISCOUNT)) : p.price;",
        "}",
    ])
    b.p("A stored cart is untrusted input: it may come from an older version of the catalogue or from a hand-edited localStorage entry. normalizeCart() rebuilds every line from the current product record, drops unknown ids, falls back to the first application format and clamps the quantity. The subscription price is derived by unitPrice() rather than stored, so a change to the discount rate applies everywhere at once.")

    b.h3("4.3.2 Natural-language search scoring")
    b.code([
        "var scored = PRODUCTS.map(function (p) {",
        "  var score = 0;",
        "  intent.families.forEach(function (f) {",
        "    if (p.families.indexOf(f) !== -1) score += 3;",
        "  });",
        "  intent.methods.forEach(function (m) {",
        "    if (p.methods.indexOf(m) !== -1) score += 4;",
        "  });",
        "  if (intent.weather && p.weather.indexOf(intent.weather) !== -1) score += 2;",
        "  intent.tokens.forEach(function (t) {",
        "    if (haystack(p).indexOf(t) !== -1) score += 1.5;",
        "  });",
        "  if (intent.maxPrice && p.price > intent.maxPrice) score -= 100;",
        "  return { product: p, score: score };",
        "}).sort(function (a, b) { return b.score - a.score; });",
    ])
    b.p("The search does not attempt to understand grammar. It extracts a small intent object \u2014 families, application methods, concentration, weather, strength, time of day, gift flag, price ceiling and free tokens \u2014 and then scores every product against it. Families add three points, methods four, a mood match two, each token one and a half, and an over-budget product is pushed to the bottom. The result is deterministic, explainable and fast enough to run on every keystroke.")

    b.h3("4.3.3 Checkout validation and card tokenisation")
    b.code([
        "function validateStep1(form) {",
        "  var errors = {};",
        "  if (!/^[^@\\s]+@[^@\\s]+\\.[^@\\s]+$/.test(form.email)) {",
        "    errors.email = \"Enter a valid email address.\";",
        "  }",
        "  if (!/^[6-9]\\d{9}$/.test(form.phone)) {",
        "    errors.phone = \"Enter a 10-digit Indian mobile number.\";",
        "  }",
        "  if (!/^\\d{6}$/.test(form.pin)) {",
        "    errors.pin = \"Enter a 6-digit PIN code.\";",
        "  }",
        "  return errors;",
        "}",
        "",
        "window.stripe.createPaymentMethod({",
        "  type: \"card\", card: window.cardElement, billing_details: billing",
        "}).then(function (result) {",
        "  if (result.error) { setError(\"stripe\", result.error.message); return; }",
        "  completeOrder(result.paymentMethod.id, result.paymentMethod.card.brand,",
        "                result.paymentMethod.card.last4);",
        "});",
    ])
    b.p("Validation is deliberately small and local. Each field has one rule, one message and one place in the errors object, so the renderer can attach the message to the input that caused it. Card data never enters the page: Stripe.js collects it inside an iframe and returns a PaymentMethod, whose id, brand and last four digits are stored with the order. If the Stripe script is unavailable, the page falls back to manual card fields so the demo flow still works offline.")


def chapter5(b):
    b.h1("CHAPTER 5: TESTING & RESULTS", page_break=True)
    b.h2("5.1 Testing Strategy")
    b.p("The layered strategy from Section 8 of the SRS was followed:")
    b.bullets([
        [("Functional testing: ", "b"), ("fourteen complete flows scripted with Playwright against the static site served on localhost: mood selection, filtering, sorting, search, add to bag, persistence, promo, validation, checkout steps, Stripe mount, command palette, mobile menu, quiz completion and reduced motion.", "")],
        [("Responsive testing: ", "b"), ("1280 px and 390 px widths, with the mobile drawer, single-column grids and hidden secondary controls checked at each breakpoint.", "")],
        [("Accessibility testing: ", "b"), ("keyboard-only navigation, visible focus, ARIA state changes, skip link and the prefers-reduced-motion media query.", "")],
        [("Performance testing: ", "b"), ("five cold loads per page in headless Microsoft Edge at 1440 \u00d7 1100, recording first contentful paint, DOMContentLoaded, load, transfer size, request count, DOM node count and heap size.", "")],
    ])

    b.h2("5.2 Test Cases")
    b.table_caption("5.1", "Functional test cases and results")
    b.table(
        ["TC ID", "Test Description", "Input", "Expected Output", "Status"],
        [
            ["TC01", "Mood picker re-skins the storefront", "Click Petrichor in the mood window", "data-weather changes sunny \u2192 rainy; palette updates", "Pass"],
            ["TC02", "Family filter narrows the catalogue", "Filter family = citrus", "8 products \u2192 1 (Sunday Sun)", "Pass"],
            ["TC03", "Price sort orders the grid", "Sort = price low \u2192 high", "\u20b9599, \u20b9649, \u20b9679, \u20b9699, \u20b9699 \u2026", "Pass"],
            ["TC04", "Natural-language ask", "Search \u201crainy\u201d", "First Rain ranked first; intent chips shown", "Pass"],
            ["TC05", "Add to bag", "Add Sunday Sun", "Header count 0 \u2192 1", "Pass"],
            ["TC06", "Bag persistence", "Reload the product page", "Header count remains 1", "Pass"],
            ["TC07", "Promo code", "Apply VALYRIA10 to a \u20b91,298 bag", "10% discount line; total reduced", "Pass"],
            ["TC08", "Empty address block", "Submit step 1 with no fields", "11 inline errors; stays on step 1", "Pass"],
            ["TC09", "Three-step checkout", "Valid address \u2192 continue \u2192 payment", "Step 2 then step 3 active", "Pass"],
            ["TC10", "Stripe CardElement", "Choose Card (Stripe)", "Card iframe mounted in test mode", "Pass"],
            ["TC11", "Command palette", "Ctrl+K on the home page", "Dialog visible and focusable", "Pass"],
            ["TC12", "Mobile menu", "390 px, tap the menu button", "Drawer opens; aria-expanded = true", "Pass"],
            ["TC13", "Scent DNA quiz", "Start and answer all questions", "Result card with archetype and radar", "Pass"],
            ["TC14", "Reduced motion", "Emulate prefers-reduced-motion", "Animation duration \u2248 0 s", "Pass"],
        ],
        widths=[0.55, 1.45, 1.42, 1.90, 0.45],
        font_size=8.5,
    )

    b.h2("5.3 Results and Discussion")
    b.figure(ASSETS + r"\fig51.png", 5.45, "5.1", "Page load timings (average of five cold loads)")
    b.p("All fourteen system test cases passed, and no page or console errors were recorded. The mood picker changed the palette without a reload, the filter and sort operations returned the expected products, and the cart survived a full page reload. The checkout rejected an empty address block with eleven field-level messages, advanced through all three steps with valid data, and mounted the Stripe CardElement in test mode. The quiz produced a complete archetype and radar, and reduced motion removed the transitions.")
    b.p("Table 5.2 summarises how the SRS modules were covered.")
    b.table_caption("5.2", "Coverage of the SRS functional modules")
    b.table(
        ["SRS module", "Requirements", "Status in the final system"],
        [
            ["3.1 Catalogue and filters", "FR-CAT-01..04", "All implemented; 8 products, 11 families, 4 moods and a price cap"],
            ["3.2 Smart search", "FR-SEARCH-01..04", "All implemented; ranked intent scoring and a Ctrl+K palette"],
            ["3.3 Product detail", "FR-PROD-01..05", "All implemented; SVG bottle, radar, notes, origin and reviews"],
            ["3.4 Cart and wishlist", "FR-CART-01..05", "All implemented; localStorage, quantity 1\u201312, subscription price"],
            ["3.5 Checkout and payment", "FR-PAY-01..07", "All implemented; UPI, Stripe test mode, COD and VALYRIA10"],
            ["3.6 Scent Lab", "FR-LAB-01..06", "All implemented; quiz, dry-down timer and recipe builder"],
            ["3.7 Mood, theme and persistence", "FR-UI-01..05", "All implemented; four moods, dark theme and restore"],
            ["3.8 Accessibility", "FR-A11Y-01..04", "All implemented; skip link, ARIA, keyboard and reduced motion"],
        ],
        widths=[1.55, 1.25, 2.97],
        font_size=9,
    )

    b.h2("5.4 Performance Evaluation")
    b.p("The figures below are averages of five cold loads in headless Microsoft Edge against the static site; transfer size is the sum of resource transferSize values.")
    b.table_caption("5.3", "Performance measurements")
    b.table(
        ["Metric", "Result", "Target / comment"],
        [
            ["First contentful paint, content pages", "418\u2013712 ms", "NFR-PERF-01: under 3 s \u2014 met"],
            ["First contentful paint, checkout", "982 ms", "Includes Stripe.js; under 3 s \u2014 met"],
            ["Full load, content pages", "723\u2013959 ms", "Static assets and two web fonts"],
            ["Full load, checkout", "3,959 ms", "Stripe.js dominates; the form is usable before load"],
            ["Command palette open", "395 ms", "Ctrl+K to visible dialog"],
            ["Add to bag", "145 ms", "Click to updated header count"],
            ["Theme toggle", "97 ms", "Light/dark repaint"],
            ["Checkout step advance", "256 ms", "Step 1 validation to step 2"],
            ["Quiz start", "907 ms", "Start button to first question"],
            ["Transfer per page", "270\u2013307 kB", "11\u201313 requests; no image assets"],
            ["DOM nodes per page", "511\u2013998", "Home 991, shop 845, product 998, lab 609, checkout 511"],
        ],
        widths=[2.15, 1.20, 2.42],
        font_size=9,
    )
    b.p("Every first-paint target is met with a wide margin. The content pages are small because there are no image files: bottles, icons, scenes and charts are drawn with SVG and CSS. Checkout is the outlier at 3.96 s for the full load event, almost entirely because Stripe.js is fetched from a third-party CDN; the form itself paints in under a second and remains usable while the script finishes. Interactions are comfortably below the one-second target, and the DOM stays below one thousand nodes on every page.")


def chapter6(b):
    b.h1("CHAPTER 6: CONCLUSION & FUTURE SCOPE", page_break=True)
    b.h2("6.1 Conclusion")
    b.p("Valyria Scents turns a catalogue of eight fragrances into a mood-reactive storefront that can be opened from any static host. Built without a framework or backend, it accepts a mood, filters and ranks the catalogue, renders a product from a single data record, teaches through a quiz and a dry-down timer, and completes a three-step checkout with a real Stripe test-mode card element.")
    b.p("All six objectives were achieved: existing storefronts were analysed, a layered static architecture was designed and implemented, the commerce path was completed end to end, the Scent Lab was added, and fourteen scripted tests passed with every first-paint target met. The project also applies most of the Frontend Development course in one product, from semantic HTML and CSS custom properties to closures, asynchronous code, SVG and localStorage.")

    b.h2("6.2 Limitations")
    b.bullets([
        [("There is no backend, so orders exist only in the browser that placed them and cannot be fulfilled.", "")],
        [("Stripe runs in test mode; a production deployment would need a server-side PaymentIntent and a live publishable key.", "")],
        [("The catalogue is fixed at eight products in one JavaScript file; adding a product requires editing that file and redeploying.", "")],
        [("localStorage holds only a few megabytes and is cleared when the customer clears browser data.", "")],
        [("The quiz is rule-based and the recommendations are deterministic; there is no learning from real customer behaviour.", "")],
    ])

    b.h2("6.3 Future Scope")
    b.bullets([
        [("A small Node or serverless backend for orders, inventory and Stripe PaymentIntents, with an admin view for stock and fulfilment.", "")],
        [("Customer accounts and a cloud database so carts, wishlists and order history follow the customer across devices.", "")],
        [("A content layer that loads products from JSON or a headless CMS, so the house can add scents without a code change.", "")],
        [("Real payment and delivery integrations, including webhook handling, refunds and tracking.", "")],
        [("A/B testing of mood palettes and recommendation copy, with privacy-preserving analytics.", "")],
        [("Component and visual-regression tests, plus automated accessibility checks in the deployment pipeline.", "")],
    ])


def appendix(b):
    b.h1("APPENDIX (If Applicable)", page_break=True)
    b.h2("Appendix A: Installation and setup guide")
    b.bullets([
        [("Install Python 3.10 or newer (or Node.js 18+) and open the valyria-scents folder in a terminal.", "")],
        [("Run ", ""), ("python -m http.server 8080", ""), (" and open ", ""), ("http://localhost:8080", ""), (" in a browser.", "")],
        [("No build step is required. The site also works from ", ""), ("file://", ""), (", but a local server is recommended so Stripe.js can load.", "")],
        [("Use test card ", ""), ("4242 4242 4242 4242", ""), (", any future expiry and any three-digit CVC. Promo code ", ""), ("VALYRIA10", ""), (" gives ten per cent off.", "")],
        [("To run the report tests, install Playwright and execute the scripted flows against the same local server.", "")],
    ])
    b.h2("Appendix B: Product and order data")
    b.p("A product record in js/data.js uses the following shape (abridged):")
    b.code([
        "{",
        "  id: \"first-rain\", name: \"First Rain\", price: 649, weight: \"50 ml\",",
        "  roast: \"Eau de Parfum\", roastLevel: 4, caffeine: \"Regular\",",
        "  origin: { region: \"Grasse\", state: \"Provence, France\", altitude: 350,",
        "            producer: \"Elodie Moreau\", process: \"Maceration\" },",
        "  notes: [\"Petrichor\", \"Violet\", \"Wet stone\"],",
        "  families: [\"earthy\", \"floral\"], methods: [\"Fresh\", \"Floral\"],",
        "  weather: [\"rainy\"], flavor: { acidity: 2, body: 4, sweetness: 3,",
        "            bitterness: 3, aroma: 4 },",
        "  rating: 4.8, reviewCount: 214, stock: 84,",
        "  palette: { bottle: \"#2f4b50\", label: \"#f2e8d5\", accent: \"#0047ff\" },",
        "  glyph: \"rain\"",
        "}",
    ])
    b.p("An order stored in localStorage adds the form, delivery choice, payment method, promo, totals, line-item snapshot, Stripe PaymentMethod id and creation date. The key prefix is mc_ (mc_cart, mc_wishlist, mc_weather, mc_theme, mc_quiz, mc_order), so the site can be cleared without touching unrelated browser data.")
    b.h2("Appendix C: Source code")
    b.p("The complete source code is in the valyria-scents folder submitted with this report: index.html, shop.html, product.html, lab.html and checkout.html; css (base, chrome, home, shop, product, lab, checkout and responsive); and js (boot, data, app, home, shop, product, lab and checkout). All fragrances, producers and reviews are fictional.")


def references(b):
    b.h1("REFERENCES", page_break=True)
    refs = [
        "Aesop 2024, Aesop online store, viewed 20 November 2026, (https://www.aesop.com).",
        "Byredo 2024, Byredo, viewed 20 November 2026, (https://www.byredo.com).",
        "Cleveland, WS & McGill, R 1984, 'Graphical perception: theory, experimentation, and application to the development of graphical methods', Journal of the American Statistical Association, vol. 79, no. 387, pp. 531\u2013554.",
        "Frain, B 2022, Responsive Web Design with HTML5 and CSS, 4th edn, Packt Publishing, Birmingham.",
        "Google 2024, Web Vitals, viewed 20 November 2026, (https://web.dev/vitals/).",
        "IEEE 1998, IEEE Std 830-1998: IEEE Recommended Practice for Software Requirements Specifications, IEEE, New York.",
        "Krug, S 2014, Don't Make Me Think, Revisited: A Common Sense Approach to Web Usability, 3rd edn, New Riders, Berkeley.",
        "Luckyscent 2024, Luckyscent \u2014 niche perfume and samples, viewed 20 November 2026, (https://www.luckyscent.com).",
        "Mozilla 2024, Window.localStorage \u2014 MDN Web Docs, viewed 20 November 2026, (https://developer.mozilla.org/en-US/docs/Web/API/Window/localStorage).",
        "Nielsen, J 2020, 10 Usability Heuristics for User Interface Design, Nielsen Norman Group, viewed 20 November 2026, (https://www.nngroup.com/articles/ten-usability-heuristics/).",
        "Nykaa 2024, Nykaa beauty, viewed 20 November 2026, (https://www.nykaa.com).",
        "Sephora 2024, Sephora, viewed 20 November 2026, (https://www.sephora.com).",
        "Stripe 2024, Stripe.js and Elements documentation, viewed 20 November 2026, (https://stripe.com/docs/js).",
        "Tufte, ER 2001, The Visual Display of Quantitative Information, 2nd edn, Graphics Press, Cheshire.",
        "W3C 2018, Web Content Accessibility Guidelines (WCAG) 2.1, W3C Recommendation, viewed 20 November 2026, (https://www.w3.org/TR/WCAG21/).",
        "W3C 2023, CSS Custom Properties for Cascading Variables Module Level 1, W3C Candidate Recommendation, viewed 20 November 2026, (https://www.w3.org/TR/css-variables-1/).",
    ]
    for i, text in enumerate(refs, 1):
        b.ref_line("%d. %s" % (i, text))
