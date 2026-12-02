# -*- coding: utf-8 -*-
"""Chapters 1 to 3 of the Valyria Scents report."""
from report_lib import ReportBuilder

ASSETS = r"D:\valyria-scents\report_assets"


def chapter1(b):
    b.h1("CHAPTER 1: INTRODUCTION")
    b.h2("1.1 Background and Motivation")
    b.p("Online retail has matured to the point where a product page is expected to answer most questions before a customer speaks to anyone. For books, electronics or groceries, a photograph, a specification table and a price are usually enough. Fragrance is different. The product is invisible, the vocabulary is specialised, and the decision is strongly tied to mood, memory and occasion (Krug 2014; Nielsen 2020). A customer does not simply choose a scent; they choose how they want to feel, where they imagine wearing it, and which version of themselves they want to present.")
    b.p("At the same time, independent perfume houses have become more visible online. Aesop and Byredo have shown that a storefront can carry a distinct editorial voice, and that restrained art direction can communicate quality as effectively as a dense specification sheet (Aesop 2024; Byredo 2024). Marketplace listings, by contrast, optimise for catalogue size and price comparison, and a small house can disappear among thousands of similar bottles.")
    b.p("Web design has also moved back towards strong, legible surfaces. The neo-brutalist style \u2014 heavy black borders, offset shadows, monospaced labels and flat colour \u2014 gives small brands a visual language that is inexpensive to produce, fast to load and easy to recognise. Because every element is drawn with CSS or inline SVG, the style also avoids the stock photography that makes many fragrance sites look interchangeable.")
    b.p("Valyria Scents takes this direction and adds two ideas. The first is a mood system: four worlds (Sunlit, Petrichor, Nocturne and Slow) that re-skin the site and change which scents are recommended. The second is a light Game of Thrones flavour \u2014 a flame mark, the house name and the words \u201cFire and fragrance\u201d \u2014 used as branding rather than as a theme overhaul. The layout, typography and interaction patterns stay the same; the reference gives the house a story and a little atmosphere.")
    b.p("From a Frontend Development perspective, the project is deliberately broad. It uses semantic HTML and forms, CSS custom properties, grid and flexbox, responsive breakpoints, DOM events, array and object methods, closures, classes, asynchronous code, the Fetch API, localStorage, SVG and a third-party payment SDK. It is therefore a single product in which most of the course can be seen working together.")

    b.h2("1.2 Problem Statement")
    b.p("A small fragrance house that wants to sell online faces two unsatisfactory options. It can join a marketplace, where it gains traffic but loses control of presentation, customer data and brand voice. Or it can buy a generic template, where the catalogue is a grid of bottles and the only differentiator is a hero image. Neither option explains how a scent might be worn, and neither makes mood part of the shopping experience.")
    b.p("Existing tools also stop short at the moment of payment. Many student and small-business storefronts implement a cart but simulate the final step, so the payment flow is never tested. A credible demonstration should show validation, delivery options, a discount code, a real card-element integration in test mode, and a confirmation state that survives a refresh.")
    b.p("This project builds a fast, responsive, client-side storefront that treats mood as a first-class part of the catalogue. It accepts no server-side data, runs from any static host, and demonstrates the complete path from discovery to a confirmed order without pretending to be a production payment system.")

    b.h2("1.3 Objectives")
    b.numbers([
        [("To study existing fragrance, beauty and lifestyle storefronts and identify what they do not offer a small independent house.", "")],
        [("To specify the system in an IEEE 830 style SRS and design a layered, static, multi-page architecture.", "")],
        [("To develop five responsive pages in vanilla HTML, CSS and JavaScript with one shared design system and mood engine.", "")],
        [("To implement the commerce path: catalogue, filters, natural-language search, cart, wishlist, promo code and a three-step checkout with Stripe test-mode card payment.", "")],
        [("To build a Scent Lab with a recommendation quiz, a guided dry-down timer and a recipe builder, all driven by the same product data.", "")],
        [("To test the system with documented browser tests and measure its loading and interaction performance.", "")],
    ])

    b.h2("1.4 Scope")
    b.p([("Included in scope:", "b")], space_after=2)
    b.bullets([
        [("Five pages: ", ""), ("index.html", ""), (" (home), ", ""), ("shop.html", ""), (", ", ""), ("product.html", ""), (", ", ""), ("lab.html", ""), (" and ", ""), ("checkout.html", ""), (".", "")],
        [("Eight fragrances with notes, families, moods, origins, prices and reviews, all defined in one data file.", "")],
        [("Four mood palettes and a dark theme, both persisted across pages.", "")],
        [("Filtering, sorting, natural-language search and a keyboard command palette.", "")],
        [("Cart, wishlist, promo code, delivery options and a three-step checkout with inline validation.", "")],
        [("UPI, Stripe test-mode card payment and cash on delivery, ending in a confirmation page.", "")],
        [("Scent DNA quiz, guided application timer and recipe builder in the Scent Lab.", "")],
    ])
    b.p([("Out of scope:", "b")], space_after=2)
    b.bullets([
        [("A real backend, user accounts, inventory service or order database.", "")],
        [("Live payment capture; Stripe runs in test mode and no money is ever charged.", "")],
        [("Native mobile applications; the system is a responsive web application.", "")],
    ])

    b.h2("1.5 Organization of the Report")
    b.p("The remainder of this report is organized as follows. Chapter 2 reviews related work in e-commerce usability, brand-led retail, mood and visual design. Chapter 3 covers requirements, architecture, data flow and the technology stack. Chapter 4 explains the implementation, including the module structure, interface design and three key algorithms. Chapter 5 presents the testing strategy, test cases and performance results. Chapter 6 concludes with a summary, limitations and future scope.")


def chapter2(b):
    b.h1("CHAPTER 2: LITERATURE REVIEW", page_break=True)
    b.h2("2.1 Overview of Related Work")
    b.p([("E-commerce usability. ", "b"), ("Krug (2014) argues that a page should explain itself without requiring thought, and that every unnecessary choice adds friction. Nielsen (2020) makes the same point through heuristics: visibility of system status, clear error messages, recognition rather than recall, and a minimalist surface. Valyria Scents applies these ideas through a persistent header and cart count, inline validation, explicit empty states and a checkout that shows one step at a time.", "")])
    b.p([("Brand-led commerce. ", "b"), ("Aesop (2024) and Byredo (2024) treat the storefront as an editorial object: short ingredient stories, restrained palettes and generous typography carry more weight than a long specification table. The lesson is not to copy their look but to give every section a reason to exist. Valyria Scents borrows the editorial rhythm \u2014 eyebrow, headline, short copy, product shelf \u2014 while keeping its own neo-brutalist surface.", "")])
    b.p([("Mood and context. ", "b"), ("Fragrance is worn in a situation, and the same scent can feel different on a cold morning and a late night. Mood-based recommendation is therefore a useful navigation device, not merely decoration. The four worlds in this project act as a small controlled vocabulary: each has a palette, a scene, a temperature, a time of day and a recommended scent. Selecting a world changes both the visual system and the products that are surfaced.", "")])
    b.p([("Visual design and data ink. ", "b"), ("Tufte (2001) recommends removing non-data ink and letting the data carry the composition. Cleveland and McGill (1984) show that people compare lengths on a common baseline more accurately than angles or areas. These principles shape the radar chart and the performance chart in this report: direct labels, a single accent colour and no decorative grid beyond what is needed. The neo-brutalist frame supplies personality without obscuring the content.", "")])
    b.p([("Payments and accessibility. ", "b"), ("Stripe (2024) documents a client-side Elements flow in which card data is collected in an iframe and exchanged for a PaymentMethod identifier, so the merchant page never handles the raw card number. The checkout in this project follows that pattern in test mode. Accessibility guidance from W3C (2018) informs the skip link, ARIA states, keyboard navigation and the reduced-motion media query that disables the interface\u2019s larger animations.", "")])

    b.h2("2.2 Comparative Analysis")
    b.table_caption("2.1", "Comparison of existing fragrance and beauty storefronts")
    b.table(
        ["Author (Year)", "Method / System", "Strengths", "Limitations"],
        [
            ["Nykaa (2024)", "Multi-brand beauty marketplace", "Wide catalogue, offers, logistics and a familiar checkout", "Template listings; little scent education; brand voice diluted"],
            ["Sephora (2024)", "Global beauty retailer", "Strong search, reviews, samples and loyalty", "Marketplace scale; niche houses are hard to discover; generic product pages"],
            ["Aesop (2024)", "Brand-led storefront", "Editorial copy, restrained design and clear ingredient stories", "Few interactive tools; fixed identity; no mood personalisation"],
            ["Byredo (2024)", "Luxury fragrance house", "Strong art direction and storytelling", "Sparse product guidance; no quiz or application help"],
            ["Luckyscent (2024)", "Niche perfume retailer", "Deep niche catalogue and sample programme", "Dense lists; little visual storytelling; no guided discovery"],
        ],
        widths=[1.05, 1.55, 1.62, 1.55],
    )

    b.h2("2.3 Gap Analysis")
    b.p("The review shows four gaps that Valyria Scents addresses:")
    b.bullets([
        [("Template sameness. ", "b"), ("Marketplace and template storefronts present every house in the same grid. Valyria Scents gives the house a consistent editorial voice and a recognisable visual system.", "")],
        [("Mood is not part of the catalogue. ", "b"), ("Most sites let a customer filter by family or price but not by how they want to feel. The four mood worlds turn an abstract preference into a visible change of palette and recommendation.", "")],
        [("The payment step is often simulated. ", "b"), ("The checkout here mounts a real Stripe CardElement in test mode, validates each step and keeps an order record in localStorage, so the complete flow can be demonstrated and tested.", "")],
        [("Discovery stops at the product page. ", "b"), ("The Scent Lab adds a quiz, a dry-down timer and a recipe builder, giving a customer a reason to return after the first purchase.", "")],
    ])


def chapter3(b):
    b.h1("CHAPTER 3: SYSTEM ANALYSIS & DESIGN", page_break=True)
    b.h2("3.1 Requirement Analysis")
    b.p("The requirements below are condensed from the Valyria Scents Software Requirements Specification (version 1.0, August 2026), which follows IEEE Std 830-1998; the SRS identifiers are given in brackets.")
    b.h3("3.1.1 Functional Requirements")
    b.bullets([
        [("FR1 (FR-CAT-01..04): ", "b"), ("The system shall present eight fragrances and allow filtering by family, mood, price and format, with sorting by rating, price and name.", "")],
        [("FR2 (FR-SEARCH-01..04): ", "b"), ("The system shall interpret a natural-language request, show the recognised intent and rank matching products; a command palette shall open with Ctrl+K.", "")],
        [("FR3 (FR-PROD-01..05): ", "b"), ("The system shall render a product page with an SVG bottle, a five-axis radar chart, notes, origin, story, reviews and related scents.", "")],
        [("FR4 (FR-CART-01..05): ", "b"), ("The system shall add, remove and update cart lines, support a 15% subscription price, and persist the cart and wishlist in localStorage.", "")],
        [("FR5 (FR-PAY-01..07): ", "b"), ("The system shall provide a three-step checkout with inline validation, standard and express delivery, a promo code, UPI, Stripe test-mode card payment and cash on delivery.", "")],
        [("FR6 (FR-UI-01..05): ", "b"), ("The system shall offer four mood palettes and a dark theme, apply them to every page, and remember the last choice.", "")],
        [("FR7 (FR-LAB-01..06): ", "b"), ("The system shall provide a Scent DNA quiz, a guided application timer and a recipe builder with live ratios.", "")],
        [("FR8 (FR-CONT-01..03): ", "b"), ("The system shall include editorial home sections, a house story, a review wall and an origin trail.", "")],
        [("FR9 (FR-A11Y-01..04): ", "b"), ("The system shall be keyboard operable, expose ARIA states, respect reduced motion and remain usable from 320 px upwards.", "")],
    ])
    b.h3("3.1.2 Non-Functional Requirements")
    b.bullets([
        [("Performance: ", "b"), ("first contentful paint under 3 s on a local static server, interactions under 1 s, and no layout shift caused by late images.", "")],
        [("Usability: ", "b"), ("the first product must be reachable within two clicks; every form error must name the field and the fix.", "")],
        [("Accessibility: ", "b"), ("WCAG 2.1 AA contrast in both themes, visible focus, labelled controls and a reduced-motion path.", "")],
        [("Reliability: ", "b"), ("empty, partial or malformed localStorage must never crash a page; the site must fall back to defaults.", "")],
        [("Security and privacy: ", "b"), ("no card data is handled by the page; the Stripe iframe returns only a PaymentMethod identifier; no data leaves the browser except the optional Stripe call.", "")],
        [("Maintainability and portability: ", "b"), ("one data file, one shared app layer and one CSS token set; the output is a folder of static files that runs on any host.", "")],
    ])

    b.h2("3.2 System Architecture")
    b.p("Valyria Scents is a front-end-only multi-page application: the deliverable is a set of static files, and all processing happens in the browser. The code is organised in four layers, shown in Figure 3.1:")
    b.bullets([
        [("Presentation layer: ", "b"), ("five HTML pages and eight stylesheets. The pages carry semantic structure; the stylesheets hold design tokens, chrome, page-specific rules and responsive overrides.", "")],
        [("Shared application layer: ", "b"), ("js/app.js exposes an MC namespace with state, storage, money formatting, the chrome builder, cart maths, promo codes, search and the theme/mood engine.", "")],
        [("Page controllers: ", "b"), ("home.js, shop.js, product.js, lab.js and checkout.js translate page events into calls on MC and render the results.", "")],
        [("Data and external services: ", "b"), ("js/data.js holds products, moods, origins and reviews; localStorage persists state; Stripe.js provides the card element; a static host serves the files.", "")],
    ])
    b.p("Data flows in one direction. boot.js restores the theme and mood before the first paint, app.js builds the header, footer and drawers, and each controller renders its own region. User events update MC state, which writes to localStorage and re-renders the affected region. There is no server round trip and no build step.")
    b.figure(ASSETS + r"\fig31.png", 5.45, "3.1", "System architecture of Valyria Scents")

    b.h2("3.3 Data Flow / Use Case Diagrams")
    b.figure(ASSETS + r"\fig32.png", 5.45, "3.2", "Use case diagram")
    b.p("The single human actor, the Customer, can browse the catalogue (UC1), filter or sort it (UC2), ask the counter in natural language (UC3), open a product (UC4), add it to the bag (UC5), save it (UC6), take the Scent DNA quiz (UC7), use the dry-down timer (UC8), check out (UC9), pay by UPI, card or cash (UC10), change mood or theme (UC11) and view the confirmation (UC12). Browser APIs, Stripe.js and the static host act as supporting system actors.")
    b.figure(ASSETS + r"\fig33.png", 5.45, "3.3", "Level-1 data flow diagram")
    b.p("A query, filter set or product choice enters process 1.0, which reads the catalogue in D1 and returns ranked results. Selected lines move to process 2.0, which normalises them and writes the bag to D2. Process 3.0 validates the address, delivery choice and promo code, and process 4.0 tokenises the card through D3 before writing the order to D2 and rendering the confirmation. Every flow is client-side except the optional Stripe call.")

    b.h2("3.4 Database Design")
    b.p("Valyria Scents does not use a server-side database, because the SRS requires all data to stay in the browser. The data is still structured, so it is modelled below as entities in an ER-style diagram (Figure 3.4).")
    b.figure(ASSETS + r"\fig34.png", 5.45, "3.4", "Data model of the storefront entities")
    b.bullets([
        [("PRODUCT: ", "b"), ("the catalogue record \u2014 id, name, tagline, price, weight, concentration, families, methods, moods, notes, flavour profile, rating, stock, origin, palette and glyph. One product appears in many cart lines.", "")],
        [("CART_LINE: ", "b"), ("a product id, an application format, a subscription flag and a quantity from 1 to 12. The unit price is derived rather than stored.", "")],
        [("ORDER: ", "b"), ("a snapshot of the form, delivery choice, payment method, promo, totals and line items, plus the Stripe PaymentMethod id and a creation date.", "")],
        [("QUIZ_RESULT: ", "b"), ("the answers, the five-axis profile, the matched archetype and the top product ids produced by the Scent Lab.", "")],
        [("USER_PREFS and MOOD_WORLD: ", "b"), ("the small key-value store for mood, theme, wishlist and promo, and the configuration for each mood world (palette, scene, copy, recommendation).", "")],
    ])

    b.h2("3.5 Technology Stack")
    b.table_caption("3.1", "Technology stack and justification")
    b.table(
        ["Layer / Component", "Technology Used", "Justification / Remarks"],
        [
            ["Markup", "Semantic HTML5", "Landmarks, headings, forms and labels give structure and accessibility without a framework."],
            ["Styling", "CSS3: custom properties, Grid, Flexbox, clamp(), media queries", "One token set drives four moods and a dark theme; no preprocessor or build step."],
            ["Scripting", "Vanilla JavaScript (ES5 syntax)", "Runs directly in the browser, keeps the bundle tiny and makes the DOM behaviour explicit."],
            ["Data", "js/data.js with eight products, four moods, four origins and six reviews", "A single source of truth; every page renders from the same objects."],
            ["Graphics", "Inline SVG and CSS shapes", "Bottles, glyphs, the radar chart and the weather scenes need no image files."],
            ["Motion", "CSS keyframes and transitions", "Cheap to run and easy to disable through prefers-reduced-motion."],
            ["Payments", "Stripe.js v3 and Stripe Elements (test mode)", "Card data stays inside Stripe\u2019s iframe; the page receives only a PaymentMethod id."],
            ["Persistence", "localStorage", "Cart, wishlist, mood, theme, quiz and last order survive a refresh without a server."],
            ["Fonts and icons", "Google Fonts (Inter, JetBrains Mono); inline SVG icons", "Two families cover body and micro-copy; icons inherit currentColor."],
            ["Tooling and hosting", "VS Code, Python static server, Playwright, any static host", "No compilation; the folder can be deployed to GitHub Pages, Netlify or Nginx as-is."],
        ],
        widths=[1.35, 2.02, 2.40],
    )
