# Player Journey Visualization Tool

## 🔗 Live Demo
(https://map-visualizer-nine.vercel.app/)

---

## 🧠 Overview

This tool visualizes real gameplay data from **LILA BLACK**, enabling Level Designers to understand how players move, fight, and interact with maps.

It transforms raw telemetry data into an interactive visual experience with timeline playback, filters, and heatmaps.

---

## 🎯 Key Features

### 🗺️ Match Exploration
- Select and load different matches dynamically
- Supports multiple maps (AmbroseValley, GrandRift, Lockdown)

### ⏱️ Timeline Playback
- Scrub through match timeline
- Play/pause to observe match progression over time

### 🧍 Player Visualization
- Player movement paths rendered on minimap
- Distinction between:
  - Humans (cyan)
  - Bots (red)

### ⚔️ Event Markers
- Kill events (yellow)
- Loot events (green)
- Storm deaths (purple)

### 🔥 Heatmaps
- Kill density heatmap
- Movement density heatmap
- Helps identify hotspots and dead zones

### 🎛️ Filters
- Toggle visibility for:
  - Humans / Bots
  - Movement paths
  - Events
  - Heatmaps

---

## 🏗️ Tech Stack

- **Frontend:** React (Vite)
- **Rendering:** HTML5 Canvas
- **Data Processing:** Python (Parquet → JSON)
- **Deployment:** Vercel

---

## 📊 Data Processing Pipeline

1. Raw gameplay data provided as **Parquet files**
2. Processed using Python:
   - Decoded event types (bytes → string)
   - Identified bots vs humans
   - Converted world coordinates (x, z) → minimap pixel space
3. Grouped by match and exported as JSON
4. Frontend dynamically loads match data for visualization

---

## 📁 Project Structure

```plaintext
lila-player-visualizer/
│
├── preprocessing/        # Python scripts for data processing
│
├── frontend/             # React app
│   ├── public/
│   │   ├── data/         # Match JSON files
│   │   └── minimaps/     # Map images
│   │
│   ├── src/
│   │   ├── components/
│   │   │   └── MapView.jsx
│   │   └── App.jsx
│   │
│   └── package.json
│
├── ARCHITECTURE.md
├── INSIGHTS.md
└── README.md