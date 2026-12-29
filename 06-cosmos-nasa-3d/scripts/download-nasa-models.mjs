#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';

const MODELS = {
  sun: 'https://assets.science.nasa.gov/content/dam/science/psd/solar/2023/09/s/Sun_1_1391000.glb',
  mercury: 'https://assets.science.nasa.gov/content/dam/science/psd/solar/2023/09/m/Mercury_1_4878.glb',
  venus: 'https://assets.science.nasa.gov/content/dam/science/psd/solar/2023/09/v/Venus_1_12103.glb',
  earth: 'https://assets.science.nasa.gov/content/dam/science/psd/solar/2023/09/e/EarthClouds_1_12756.glb',
  mars: 'https://assets.science.nasa.gov/content/dam/science/psd/mars/resources/gltf_files/24881_Mars_1_6792.glb',
  jupiter: 'https://assets.science.nasa.gov/content/dam/science/psd/solar/2023/09/j/Jupiter_1_142984.glb',
  saturn: 'https://assets.science.nasa.gov/content/dam/science/psd/solar/2023/09/s/Saturn_1_120536.glb',
  uranus: 'https://assets.science.nasa.gov/content/dam/science/psd/solar/2023/09/u/Uranus_1_51118.glb',
  neptune: 'https://assets.science.nasa.gov/content/dam/science/psd/solar/2023/09/n/Neptune_1_49528.glb',
};

const outDir = path.resolve('public/models');
fs.mkdirSync(outDir, { recursive: true });

await Promise.all(
  Object.entries(MODELS).map(async ([id, url]) => {
    const dest = path.join(outDir, `${id}.glb`);
    const res = await fetch(url);
    if (!res.ok) throw new Error(`Failed ${id}: HTTP ${res.status}`);
    const buf = Buffer.from(await res.arrayBuffer());
    fs.writeFileSync(dest, buf);
    console.log(`Downloaded ${id}.glb (${(buf.length / 1048576).toFixed(2)} MB)`);
  })
);
