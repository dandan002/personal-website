# Personal Website

Minimal personal portfolio website built with Next.js 16 and Tailwind CSS v4.

## Tech Stack

- **Framework**: Next.js 16
- **UI**: React 19
- **Styling**: Tailwind CSS v4
- **Language**: TypeScript
- **Deployment**: Vercel
- Might embed my Instagram later, idk yet.

## Features

- Opening loader that unfolds into a draggable wheel of project cards
- "What I built": a pinned list whose picture plays as you scroll
- Food map with a dot for each saved place around lower Manhattan
- Works with reduced motion, keyboard and touch

## Getting Started

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Production build
npm run build

# Run linter
npm run lint
```

## Project Structure

```
app/
├── page.tsx        # The page (Server Component)
├── layout.tsx      # Root layout and font
└── globals.css     # Design tokens, link and reveal styles
components/
├── Nav.tsx         # Fixed navigation
├── Opening.tsx     # Loader and project wheel
├── Built.tsx       # "What I built" scroll scenes
└── FoodMap.tsx     # Food map
lib/
├── data.ts         # All text, links and project lists
├── motion.ts       # Easing, animation loop and canvas helpers
├── globe.ts        # Globe drawing for the globetime scene
├── food.json       # Shorelines and saved places for the food map
└── land.json       # Coastlines for the globe
public/
├── resume.pdf
└── work/           # Project pictures
```

### Changing content
Edit `lib/data.ts`. `PROJECTS` fills the wheel, `FEATURED` the "What I built" list, `MORE` the grid under it and
`FOOD.labels` the places named on the map by default. Each `FEATURED` entry has a matching scene in `components/Built.tsx`.

`lib/food.json` is a snapshot of the public Google Maps list from December 31, 2026. New saves don't appear on their own.

### Data sources
Coastlines come from [world-atlas](https://github.com/topojson/world-atlas) (Natural Earth, public domain) and the
New York shorelines from [NYC Open Data](https://data.cityofnewyork.us/) borough boundaries.

## Deployment

Deployed to Vercel. Push to main branch for automatic deployment.
