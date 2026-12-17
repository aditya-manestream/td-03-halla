# TD-03 · Halla Studio, Mumbai

Manestream library site, **Teardown remix** track. A fictional brand studio in Lower Parel that
makes loud, original brands for Indian founders. Every client, number, news item, quote and person
on the page is invented sample content.

**Built from:** the Griflan teardown study (`reverse-engineered/griflan/`). Every section, scroll
animation, pin, physics drop and hover flow is unchanged. Only the dress changed: palette, type,
wordmark, mascot colours, copy, image slots and meta.

## What changed

| | Teardown study | TD-03 Halla |
| --- | --- | --- |
| Palette | near-black, cream, red, magenta | ink indigo `#141a2e`, rice paper `#fbf3e4`, rani pink `#ff2e88`, turmeric `#ffb81c`, peacock teal `#0fa3a3` |
| Display type | Instrument Serif | DM Serif Display (regular and italic) |
| Body and labels | Inter Tight | Space Grotesk |
| Loader | split wordmark with a drawn line | "Hal ── la", then "Making brands loud." |
| Header mascot | three drawn frames | same frames in turmeric, rani pink and teal |
| Hero mascot | fire-breathing creature cycling four colour schemes | same motion, peacock, marigold, Holi and rani schemes |
| Rotating word | SaaS, B2C, E-Commerce… | D2C, Fintech, SaaS, Food, Healthtech, Bharat-first, B2B |
| News heading | "You win. We grin." | "You grow. We glow." |
| Footer globes | red, purple, green, blue | rani, marigold, peacock, indigo |
| Copy | US agency and clients | Mumbai studio, 30 invented Indian clients, ₹ and lakh figures, +91 |

## Run it

```
python3 -m http.server 8080
```

`npm install && npm run build` writes `dist/` with GSAP, Lenis, Matter.js and the fonts copied from
npm. The local `vendor/` and `fonts/` folders are the same files, so the page also runs without a
build.

## Deploy

Vercel project `ms-td-03-halla`, repo `td-03-halla`, root `.`, build `npm run build`, output
`dist`, protection off.

## Rules it follows

- noindex, one H1, own title, meta and OG tags.
- Fonts self-hosted from Fontsource. GSAP, Lenis and Matter.js are vendored, so no CDN calls.
- Reduced-motion and no-JS paths kept from the study build.
- Demo phone: +91 98200 12345. Email is a placeholder.
- Status: **waiting-asset**. Images are labelled colour blocks until the scenes in IMAGES.md are made.
