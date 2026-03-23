import { useRef, useEffect } from "react";

const MAP_IMAGES = {
    AmbroseValley: "/minimaps/AmbroseValley_Minimap.png",
    GrandRift: "/minimaps/GrandRift_Minimap.png",
    Lockdown: "/minimaps/Lockdown_Minimap.jpg",
};

export default function MapView({ data, currentTime, filters }) {
    const canvasRef = useRef(null);

    useEffect(() => {
        if (!data) return;

        const canvas = canvasRef.current;
        const ctx = canvas.getContext("2d");

        const img = new Image();
        img.src = MAP_IMAGES[data.map];

        img.onload = () => {
            ctx.clearRect(0, 0, 1024, 1024);
            ctx.drawImage(img, 0, 0, 1024, 1024);

            // 🎯 FILTER EVENTS
            const filteredEvents = data.events.filter((e) => {
                if (e.ts > currentTime) return false;

                if (e.is_bot && !filters.showBots) return false;
                if (!e.is_bot && !filters.showHumans) return false;

                return true;
            });

            // 🔥 HEATMAP
            if (filters.showHeatmap) {
                const gridSize = 20;
                const heat = {};

                filteredEvents.forEach((e) => {
                    if (
                        filters.heatmapType === "kills" &&
                        !e.event.includes("Kill")
                    )
                        return;

                    if (
                        filters.heatmapType === "movement" &&
                        !(e.event === "Position" || e.event === "BotPosition")
                    )
                        return;

                    const gx = Math.floor(e.pixel_x / gridSize);
                    const gy = Math.floor(e.pixel_y / gridSize);
                    const key = `${gx}_${gy}`;

                    heat[key] = (heat[key] || 0) + 1;
                });

                Object.entries(heat).forEach(([key, value]) => {
                    const [gx, gy] = key.split("_").map(Number);

                    const intensity = Math.min(value / 10, 1);

                    ctx.fillStyle = `rgba(255, 0, 0, ${intensity})`;

                    ctx.beginPath();
                    ctx.arc(
                        gx * gridSize,
                        gy * gridSize,
                        gridSize,
                        0,
                        Math.PI * 2
                    );
                    ctx.fill();
                });

                return;
            }

            // 🧠 GROUP PLAYER PATHS
            const playerPaths = {};

            filteredEvents.forEach((e) => {
                if (!playerPaths[e.user_id]) {
                    playerPaths[e.user_id] = [];
                }

                if (e.event === "Position" || e.event === "BotPosition") {
                    playerPaths[e.user_id].push(e);
                }
            });

            // 🎯 DRAW PATHS
            if (filters.showMovement) {
                Object.values(playerPaths).forEach((path) => {
                    if (path.length < 2) return;

                    ctx.beginPath();

                    path.forEach((p, i) => {
                        if (i === 0) ctx.moveTo(p.pixel_x, p.pixel_y);
                        else ctx.lineTo(p.pixel_x, p.pixel_y);
                    });

                    ctx.strokeStyle = path[0].is_bot
                        ? "rgba(255, 0, 0, 0.4)"
                        : "rgba(0, 255, 255, 0.4)";

                    ctx.lineWidth = 1;
                    ctx.stroke();
                });
            }

            // 🎯 DRAW EVENTS
            filteredEvents.forEach((e) => {
                let color = null;

                if (e.event.includes("Kill") && filters.showKills)
                    color = "yellow";

                if (e.event === "Loot" && filters.showLoot)
                    color = "green";

                if (e.event === "KilledByStorm" && filters.showStorm)
                    color = "purple";

                if (!color) return;

                ctx.fillStyle = color;
                ctx.beginPath();
                ctx.arc(e.pixel_x, e.pixel_y, 3, 0, Math.PI * 2);
                ctx.fill();
            });
        };
    }, [data, currentTime, filters]);

    return (
        <canvas
            ref={canvasRef}
            width={1024}
            height={1024}
            style={{ border: "2px solid white", marginTop: "10px" }}
        />
    );
}