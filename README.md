# Perlin Noise Terrain Generator

Generate procedural terrain using layered Perlin noise (fractal Brownian motion). Adjust parameters to create infinite landscapes from mountains to islands.

**Live:** https://perlin-terrain.vercel.app

## Features

- Real-time terrain generation on HTML canvas
- Adjustable noise parameters:
  - **Octaves** - layers of detail (more = finer features)
  - **Persistence** - amplitude falloff per octave (lower = smoother)
  - **Lacunarity** - frequency multiplier per octave
  - **Scale** - zoom level (higher = larger features)
- Three color modes:
  - **Terrain Colors** - water, beach, grass, forest, rock, snow
  - **Grayscale Heightmap** - raw elevation data
  - **Topographic Map** - contour lines with elevation colors
- Seed input for reproducible generation
- Export terrain as PNG

## Tech Stack

- Next.js 16
- TypeScript
- Tailwind CSS v4
- shadcn/ui components
- Lucide React icons

## How It Works

The generator uses **fractal Brownian motion** (fBm) to layer multiple octaves of Perlin noise at different frequencies and amplitudes. Ken Perlin's improved noise algorithm creates smooth, natural-looking gradients. By summing multiple octaves with decreasing amplitude, the result mimics natural terrain formation through erosion and tectonic processes.

## Development

```bash
npm install
npm run dev
```

Open http://localhost:3000

## Credits

Based on Ken Perlin's noise algorithm (1983, improved in 2002).
