# CP Construction Ltd — Website

Premium one-page website for **CP Construction Ltd**, Canterbury builders: residential builds, renovations and handyman work.
Director: Craig Primmer · 027 623 7785 · happycdcp@hotmail.com

## Folder structure

```
index.html                  ← the website
assets/
  css/style.css             ← all styling (brand: black · gold · white)
  js/main.js                ← interactions, scroll animations, quote forms
  js/vendor/                ← GSAP, ScrollTrigger, Lenis (bundled locally, no CDN needed)
  images/
    logo/                   ← logo (original, transparent full + mark), favicon, social share image
    hero.jpg, about-*.jpg, why.jpg, cta.jpg
    services/               ← 9 service card images
    gallery/                ← 8 project showcase images
```

## Features
- Animated preloader, smooth scrolling (Lenis), scroll progress bar
- Word-by-word headline reveals, parallax images, clip-path image reveals
- Scroll-driven "philosophy" text fill, animated counters
- Pinned horizontal-scroll services section (desktop), grid on mobile
- Animated build-process timeline
- Filterable project gallery with lightbox (keyboard + swipe)
- Custom cursor + magnetic buttons (desktop only)
- Quote form + "Get a Free Quote" pop-up modal → emails Craig directly
- Sticky Call / Free Quote bar on mobile, back-to-top progress ring
- Fully responsive with a centre-aligned mobile layout, reduced-motion friendly, SEO meta + LocalBusiness schema
- All copy written specifically for CP Construction ("The CP Standard" voice): no shared template text

## Quote form → email (IMPORTANT: one-time activation)
Forms are sent via [FormSubmit](https://formsubmit.co) to **happycdcp@hotmail.com** (set in `assets/js/main.js` → `CONFIG.email`).
The **first** time the form is submitted from the live site, FormSubmit emails an activation link to
happycdcp@hotmail.com. Craig must click **Activate** once (check junk folder) — after that, every quote
request lands in his inbox as a formatted email with the customer's reply-to address.

## Before going live — content to confirm with the client
- Stats strip (100% locally owned, 9+ specialist services, 24h reply target, 1 point of contact)
- Licensing/accreditations (LBP, Master Builders, etc.) — add if applicable
- Replace stock photos in `assets/images/gallery/` with real CP Construction project photos when available
  (stock images are from Unsplash, free for commercial use)

## Preview locally
Open `index.html` in a browser, or run `python3 -m http.server` and visit http://localhost:8000
