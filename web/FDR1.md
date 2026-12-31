# Foundry scene packet 1

The range is ASCII, separated by single spaces, without a trailing delimiter. The reader rejects unknown versions, malformed tokens, out-of-range fields, extra data and inputs over 64,000 bytes. The packer inlines validated numeric data into the offline page. The page reads no external files.

| Record | Count | Encoding |
| --- | --- | --- |
| Header | 4 fields | FDR1 41 1200 64 |
| Badge | 1 field | 1,024 palette digits from 0 to 3, top row first. Index 0 is transparent. |
| Elevation | 1,681 integers | Row-major centimetres. X varies fastest. X and Z range from −240 m to +240 m in 12 m steps. |
| Gait | 64 groups of 4 | Fore-aft foot reach, foot lift, vertical hip displacement and lateral hip displacement in millimetres. Opposite legs differ by 32 samples. |
| Part count | 1 | From 1 to 128 inclusive. This scene has 36. |
| Part | 9 integers each | Parent, material, centre XYZ, dimensions XYZ and bevel in centimetres. |

The renderer uses metres, +Y up and +Z forward. Geometry is right-handed. Transforms are column-major. Bone 0 follows the pelvis, 1 follows the moving cabin, 2 follows the recoiling carriage. Material IDs 0 through 5 correspond to dark metal, steel, sand enamel, amber enamel, cyan light and red light. The route is a 38 m radius circle at 2.7 m/s. One full stride covers 4.32 m. During stance the renderer fixes the foot at its contact point and solves the knee from two 2.34 m links. Contact is measured at the sole centre. Terrain interpolation uses the same diagonal as the mesh.

The Entail badge pass samples at pixel centres with doubled coordinates. It uses a clipped positive-winding edge test, a top-left fill convention and integer interpolated depth. Smaller depth wins. Forward and reverse triangle order must agree for this fixture. An independent scanline oracle checks the complete badge. This is a small CPU rendering primitive. The per-frame 3D passes still run in the browser.
