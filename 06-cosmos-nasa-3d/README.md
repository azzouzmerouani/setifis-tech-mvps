# Cosmos 3D — NASA Solar System Learning App

Full-screen mobile-first interactive 3D Solar System learning app engineered with **Three.js + GLTFLoader**, **official NASA 3D Resources `.glb` planetary models**, and an **Apple Liquid Glass** spatial UI.

## Features
- **9 Official NASA 3D GLB Models** loaded directly via `GLTFLoader` (Sun, Mercury, Venus, Earth with Clouds, Mars, Jupiter, Saturn with Rings, Uranus, Neptune — sourced from NASA Science 3D Resources, public domain).
- **Cinematic Orbit-to-Macro Fly-To Camera:** Switch smoothly between the live Solar System orbital view and close-up planetary inspection with drag-to-orbit and atmospheric Rayleigh rim glow.
- **Liquid Glass Learning Sheet:** Scientific NASA telemetry, internal planetary layer composition, and interactive 1-tap astronomy quizzes.

## Quick Start
```bash
npm install
npm run fetch-models   # Optional: cache official NASA GLBs locally (otherwise loads live from NASA CDN)
npm run dev
```

Built by **[Setifis Tech](https://setifistech.com)** (`@setif_istech`).
