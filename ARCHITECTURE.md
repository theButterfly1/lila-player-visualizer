# Player Journey Visualization Tool – Architecture

## Tech Stack

- **Frontend:** React (Vite)
- **Rendering:** HTML5 Canvas
- **Data Processing:** Python (Pandas + PyArrow)
- **Deployment:** Vercel

### Why this stack?

React + Vite enables fast development and simple state management.  
Canvas was chosen for efficient rendering of large numbers of points and paths.  
Python was used for preprocessing due to strong support for parquet data.

---

## Data Flow

1. Raw parquet files are loaded using Python
2. Event column is decoded (bytes → string)
3. Bot vs human players are identified via `user_id`
4. World coordinates (x, z) are converted into minimap pixel coordinates
5. Data is grouped by `match_id` and exported as JSON files
6. Frontend loads selected match JSON dynamically
7. Canvas renders:
   - Player movement paths
   - Event markers (kills, loot, storm deaths)
   - Heatmaps

---

## Coordinate Mapping

Each map has:
- Scale
- Origin (x, z)

Conversion:

u = (x - origin_x) / scale  
v = (z - origin_z) / scale  

pixel_x = u * 1024  
pixel_y = (1 - v) * 1024  

The Y-axis is flipped because image coordinates start from the top-left.

---

## Assumptions

- Bots are identified using numeric `user_id`
- Only x and z coordinates are used (y = elevation ignored)
- Timeline uses in-match timestamps (`ts`)
- Only a subset of matches is loaded for performance

---

## Tradeoffs

| Decision | Tradeoff |
|--------|--------|
| Preprocessed JSON instead of raw parquet | Faster frontend, less flexibility |
| Canvas over SVG | Better performance, harder debugging |
| Load one match at a time | Faster UX, limited dataset view |

---

## What I Would Improve

- Add backend API to load full dataset dynamically
- Improve heatmap accuracy using clustering techniques
- Add zoom/pan support on maps
- Enable comparison between matches