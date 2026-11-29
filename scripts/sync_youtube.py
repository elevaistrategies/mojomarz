#!/usr/bin/env python3
import json
import os
import subprocess
import sys
import urllib.parse
import urllib.request
from datetime import datetime, timezone
from pathlib import Path

API_BASE = "https://www.googleapis.com/youtube/v3"
HANDLE = os.environ.get("YOUTUBE_HANDLE", "@MojoMarz8")
API_KEY = os.environ.get("YOUTUBE_API_KEY", "")
OUTPUT = Path(os.environ.get("YOUTUBE_OUTPUT", "assets/data/youtube.json"))
MAX_VIDEOS = int(os.environ.get("YOUTUBE_MAX_VIDEOS", "0"))
MAX_SHORTS = int(os.environ.get("YOUTUBE_MAX_SHORTS", "0"))

if not API_KEY:
    print("Missing YOUTUBE_API_KEY", file=sys.stderr)
    sys.exit(2)

def api_get(endpoint, **params):
    params["key"] = API_KEY
    url = f"{API_BASE}/{endpoint}?{urllib.parse.urlencode(params)}"
    req = urllib.request.Request(
        url,
        headers={"User-Agent": "MojoMarz-GitHub-Sync/4.0"}
    )
    with urllib.request.urlopen(req, timeout=30) as response:
        return json.load(response)

def yt_dlp_tab(tab, limit):
    url = f"https://www.youtube.com/{HANDLE}/{tab}"
    cmd = [
        sys.executable, "-m", "yt_dlp",
        "--flat-playlist",
        "--dump-single-json",
        "--no-warnings",
        url,
    ]

    # limit <= 0 means fetch the entire YouTube tab.
    if limit > 0:
        cmd[4:4] = ["--playlist-end", str(limit)]

    completed = subprocess.run(
        cmd,
        check=True,
        capture_output=True,
        text=True,
    )

    data = json.loads(completed.stdout)
    ids = []

    for entry in data.get("entries") or []:
        video_id = entry.get("id")
        if video_id and video_id not in ids:
            ids.append(video_id)

    return ids

def chunked(values, size=50):
    for i in range(0, len(values), size):
        yield values[i:i + size]

# Read YouTube's own channel tabs exactly.
video_tab_ids = yt_dlp_tab("videos", MAX_VIDEOS)
shorts_tab_ids = yt_dlp_tab("shorts", MAX_SHORTS)

all_ids = []
seen = set()
for video_id in video_tab_ids + shorts_tab_ids:
    if video_id not in seen:
        seen.add(video_id)
        all_ids.append(video_id)

metadata = {}

for batch in chunked(all_ids):
    response = api_get(
        "videos",
        part="snippet,statistics",
        id=",".join(batch),
        maxResults=len(batch),
    )

    for item in response.get("items", []):
        metadata[item["id"]] = item

channel_response = api_get(
    "channels",
    part="snippet,statistics",
    forHandle=HANDLE,
    maxResults=1,
)

channel_items = channel_response.get("items", [])
if not channel_items:
    raise SystemExit(f"No YouTube channel found for handle {HANDLE}")

channel = channel_items[0]
channel_snippet = channel["snippet"]
channel_stats = channel["statistics"]

def make_video(video_id, kind):
    item = metadata.get(video_id, {})
    snippet = item.get("snippet", {})
    statistics = item.get("statistics", {})

    thumbs = snippet.get("thumbnails", {})
    thumb = (
        thumbs.get("maxres")
        or thumbs.get("standard")
        or thumbs.get("high")
        or thumbs.get("medium")
        or thumbs.get("default")
        or {}
    )

    return {
        "id": video_id,
        "kind": kind,
        "title": snippet.get("title", ""),
        "thumbnail": thumb.get(
            "url",
            f"https://i.ytimg.com/vi/{video_id}/hqdefault.jpg"
        ),
        "publishedAt": snippet.get("publishedAt"),
        "views": int(statistics.get("viewCount", 0)),
        "url": f"https://www.youtube.com/watch?v={video_id}",
        "shortsUrl": f"https://www.youtube.com/shorts/{video_id}",
    }

dunk_videos = [make_video(video_id, "video") for video_id in video_tab_ids]
training_videos = [make_video(video_id, "short") for video_id in shorts_tab_ids]

avatar_map = channel_snippet.get("thumbnails", {})
avatar = (
    avatar_map.get("high")
    or avatar_map.get("medium")
    or avatar_map.get("default")
    or {}
).get("url", "")

description = (channel_snippet.get("description") or "").strip()
description_short = description.splitlines()[0].strip() if description else ""

payload = {
    "updatedAt": datetime.now(timezone.utc).isoformat(),
    "classification": {
        "strategy": "youtube-channel-tabs",
        "videosSource": f"https://www.youtube.com/{HANDLE}/videos",
        "shortsSource": f"https://www.youtube.com/{HANDLE}/shorts",
        "note": "Dunk Videos come from YouTube's Videos tab. Training Videos come from YouTube's Shorts tab."
    },
    "channel": {
        "id": channel["id"],
        "handle": HANDLE,
        "title": channel_snippet.get("title", "Mojo Marz"),
        "description": description,
        "descriptionShort": description_short,
        "avatar": avatar,
        "url": f"https://www.youtube.com/{HANDLE}",
        "subscribers": int(channel_stats.get("subscriberCount", 0)),
        "videoCount": int(channel_stats.get("videoCount", 0)),
        "views": int(channel_stats.get("viewCount", 0)),
    },
    "dunkVideos": dunk_videos,
    "trainingVideos": training_videos,
}

OUTPUT.parent.mkdir(parents=True, exist_ok=True)
OUTPUT.write_text(
    json.dumps(payload, ensure_ascii=False, indent=2) + "\n",
    encoding="utf-8",
)

print(
    f"Wrote {OUTPUT}: "
    f"{len(dunk_videos)} Videos-tab items, "
    f"{len(training_videos)} Shorts-tab items"
)
