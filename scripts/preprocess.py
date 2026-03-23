import os
import pandas as pd
import pyarrow.parquet as pq
from tqdm import tqdm
import json

# -----------------------------
# CONFIG (from README)
# -----------------------------
MAP_CONFIG = {
    "AmbroseValley": {"scale": 900, "origin_x": -370, "origin_z": -473},
    "GrandRift": {"scale": 581, "origin_x": -290, "origin_z": -290},
    "Lockdown": {"scale": 1000, "origin_x": -500, "origin_z": -500},
}

DATA_DIR = "../data"
OUTPUT_DIR = "../processed"

os.makedirs(OUTPUT_DIR, exist_ok=True)

# -----------------------------
# HELPERS
# -----------------------------

def is_bot(user_id):
    return str(user_id).isdigit()


def decode_event(e):
    if isinstance(e, bytes):
        return e.decode("utf-8")
    return e


def world_to_pixel(x, z, map_id):
    config = MAP_CONFIG[map_id]

    u = (x - config["origin_x"]) / config["scale"]
    v = (z - config["origin_z"]) / config["scale"]

    pixel_x = u * 1024
    pixel_y = (1 - v) * 1024  # flip Y

    return pixel_x, pixel_y


def load_all_data():
    frames = []

    for day_folder in os.listdir(DATA_DIR):
        day_path = os.path.join(DATA_DIR, day_folder)

        if not os.path.isdir(day_path):
            continue

        print(f"Loading {day_folder}...")

        for file in tqdm(os.listdir(day_path)):
            file_path = os.path.join(day_path, file)

            try:
                table = pq.read_table(file_path)
                df = table.to_pandas()

                df["event"] = df["event"].apply(decode_event)
                df["is_bot"] = df["user_id"].apply(is_bot)
                df["date"] = day_folder

                frames.append(df)

            except Exception as e:
                print(f"Skipping {file}: {e}")

    return pd.concat(frames, ignore_index=True)


# -----------------------------
# MAIN PROCESSING
# -----------------------------

def process_matches(df):
    matches_index = []

    grouped = df.groupby("match_id")

    for match_id, match_df in tqdm(grouped):

        match_df = match_df.sort_values("ts")

        map_id = match_df["map_id"].iloc[0]
        date = match_df["date"].iloc[0]

        events = []

        for _, row in match_df.iterrows():
            px, py = world_to_pixel(row["x"], row["z"], map_id)

            events.append({
                "user_id": row["user_id"],
                "is_bot": bool(row["is_bot"]),
                "event": row["event"],
                "x": float(row["x"]),
                "z": float(row["z"]),
                "pixel_x": float(px),
                "pixel_y": float(py),
                "ts": int(row["ts"].timestamp() * 1000)
            })

        match_data = {
            "match_id": match_id,
            "map": map_id,
            "date": date,
            "events": events
        }

        # Save match file
        out_path = os.path.join(OUTPUT_DIR, f"{match_id}.json")

        with open(out_path, "w") as f:
            json.dump(match_data, f)

        matches_index.append({
            "match_id": match_id,
            "map": map_id,
            "date": date
        })

    # Save index
    with open(os.path.join(OUTPUT_DIR, "matches_index.json"), "w") as f:
        json.dump(matches_index, f)


# -----------------------------
# RUN
# -----------------------------

if __name__ == "__main__":
    print("Loading data...")
    df = load_all_data()

    print("Processing matches...")
    process_matches(df)

    print("Done!")