import { useEffect, useState } from "react";
import MapView from "./components/MapView";

function App() {
  const [matchList, setMatchList] = useState([]);
  const [selectedMatch, setSelectedMatch] = useState("");

  const [matchData, setMatchData] = useState(null);
  const [currentTime, setCurrentTime] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [minTime, setMinTime] = useState(0);
  const [maxTime, setMaxTime] = useState(0);

  const [filters, setFilters] = useState({
    showHumans: true,
    showBots: true,
    showKills: true,
    showLoot: true,
    showStorm: true,
    showMovement: true,
    showHeatmap: false,
    heatmapType: "kills",
  });

  // 📦 LOAD MATCH LIST
  useEffect(() => {
    fetch("/data/matches_index.json")
      .then((res) => res.json())
      .then((data) => {
        setMatchList(data);
        if (data.length > 0) {
          setSelectedMatch(data[0].file);
        }
      });
  }, []);

  // 📦 LOAD SELECTED MATCH
  useEffect(() => {
    if (!selectedMatch) return;

    fetch(`/data/${selectedMatch}`)
      .then((res) => res.json())
      .then((data) => {
        setMatchData(data);

        const minT = Math.min(...data.events.map((e) => e.ts));
        const maxT = Math.max(...data.events.map((e) => e.ts));

        setMinTime(minT);
        setMaxTime(maxT);
        setCurrentTime(minT);
        setIsPlaying(false); // reset playback
      });
  }, [selectedMatch]);

  // ▶️ PLAYBACK
  useEffect(() => {
    if (!isPlaying) return;

    const interval = setInterval(() => {
      setCurrentTime((prev) => {
        if (prev >= maxTime) return maxTime;
        return prev + 100;
      });
    }, 100);

    return () => clearInterval(interval);
  }, [isPlaying, maxTime]);

  if (!matchData) return <div>Loading...</div>;

  return (
    <div style={{ textAlign: "center" }}>
      <h2>Player Journey Viewer</h2>

      {/* 🔽 MATCH SELECTOR */}
      <div>
        <select
          value={selectedMatch}
          onChange={(e) => setSelectedMatch(e.target.value)}
        >
          {matchList.map((m, i) => (
            <option key={i} value={m.file}>
              {m.map} - {m.match_id.slice(0, 6)}
            </option>
          ))}
        </select>
      </div>

      {/* ▶️ PLAY */}
      <button onClick={() => setIsPlaying(!isPlaying)}>
        {isPlaying ? "Pause" : "Play"}
      </button>

      {/* 🎯 FILTERS */}
      <div style={{ marginTop: "10px" }}>
        <label>
          <input
            type="checkbox"
            checked={filters.showHumans}
            onChange={() =>
              setFilters({ ...filters, showHumans: !filters.showHumans })
            }
          /> Humans
        </label>

        <label>
          <input
            type="checkbox"
            checked={filters.showBots}
            onChange={() =>
              setFilters({ ...filters, showBots: !filters.showBots })
            }
          /> Bots
        </label>

        <label>
          <input
            type="checkbox"
            checked={filters.showKills}
            onChange={() =>
              setFilters({ ...filters, showKills: !filters.showKills })
            }
          /> Kills
        </label>

        <label>
          <input
            type="checkbox"
            checked={filters.showLoot}
            onChange={() =>
              setFilters({ ...filters, showLoot: !filters.showLoot })
            }
          /> Loot
        </label>

        <label>
          <input
            type="checkbox"
            checked={filters.showStorm}
            onChange={() =>
              setFilters({ ...filters, showStorm: !filters.showStorm })
            }
          /> Storm
        </label>

        <label>
          <input
            type="checkbox"
            checked={filters.showMovement}
            onChange={() =>
              setFilters({ ...filters, showMovement: !filters.showMovement })
            }
          /> Movement
        </label>

        <label>
          <input
            type="checkbox"
            checked={filters.showHeatmap}
            onChange={() =>
              setFilters({ ...filters, showHeatmap: !filters.showHeatmap })
            }
          /> Heatmap
        </label>

        <select
          value={filters.heatmapType}
          onChange={(e) =>
            setFilters({ ...filters, heatmapType: e.target.value })
          }
        >
          <option value="kills">Kill Heatmap</option>
          <option value="movement">Movement Heatmap</option>
        </select>
      </div>

      {/* ⏳ TIMELINE */}
      <input
        type="range"
        min={minTime}
        max={maxTime}
        value={currentTime}
        onChange={(e) => setCurrentTime(Number(e.target.value))}
        style={{ width: "80%", marginTop: "10px" }}
      />

      {/* 🗺️ MAP */}
      <MapView
        data={matchData}
        currentTime={currentTime}
        filters={filters}
      />
    </div>
  );
}

export default App;