#!/usr/bin/env python3
import json
import os
import sys
import urllib.parse
import urllib.request
from datetime import datetime, timezone
from pathlib import Path

API_BASE = "https://www.googleapis.com/youtube/v3"
HANDLE = os.environ.get("YOUTUBE_HANDLE", "@MojoMarz8")
API_KEY = os.environ.get("YOUTUBE_API_KEY", "")
OUTPUT = Path(os.environ.get("YOUTUBE_OUTPUT", "assets/data/youtube.json"))
MAX_VIDEOS = int(os.environ.get("YOUTUBE_MAX_VIDEOS", "12"))

if not API_KEY:
    print("Missing YOUTUBE_API_KEY", file=sys.stderr)
    sys.exit(2)

def api_get(endpoint, **params):
    params["key"] = API_KEY
    url = f"{API_BASE}/{endpoint}?{urllib.parse.urlencode(params)}"

    req = urllib.request.Request(
        url,
        headers={"User-Agent": "MojoMarz-GitHub-Sync/1.0"}
    )

    with urllib.request.urlopen(req, timeout=30) as response:
        return json.load(response)

channel_response = api_get(
    "channels",
    part="snippet,statistics,contentDetails",
    forHandle=HANDLE,
    maxResults=1,
)

items = channel_response.get("items", [])
if not items:
    raise SystemExit(f"No YouTube channel found for handle {HANDLE}")

channel = items[0]
snippet = channel["snippet"]
statistics = channel["statistics"]
uploads_playlist = channel["contentDetails"]["relatedPlaylists"]["uploads"]

playlist_response = api_get(
    "playlistItems",
    part="snippet,contentDetails",
    playlistId=uploads_playlist,
    maxResults=min(MAX_VIDEOS, 50),
)

playlist_items = playlist_response.get("items", [])
video_ids = [
    item.get("contentDetails", {}).get("videoId")
    for item in playlist_items
    if item.get("contentDetails", {}).get("videoId")
]

video_stats = {}
if video_ids:
    video_response = api_get(
        "videos",
        part="statistics",
        id=",".join(video_ids),
        maxResults=len(video_ids),
    )

    for item in video_response.get("items", []):
        video_stats[item["id"]] = item.get("statistics", {})

videos = []
for item in playlist_items:
    video_id = item.get("contentDetails", {}).get("videoId")
    if not video_id:
        continue

    snip = item.get("snippet", {})
    thumbs = snip.get("thumbnails", {})
    thumb = (
        thumbs.get("maxres")
        or thumbs.get("standard")
        or thumbs.get("high")
        or thumbs.get("medium")
        or thumbs.get("default")
        or {}
    )

    videos.append({
        "id": video_id,
        "title": snip.get("title", ""),
        "thumbnail": thumb.get("url", f"https://i.ytimg.com/vi/{video_id}/hqdefault.jpg"),
        "publishedAt": (
            item.get("contentDetails", {}).get("videoPublishedAt")
            or snip.get("publishedAt")
        ),
        "views": int(video_stats.get(video_id, {}).get("viewCount", 0)),
        "url": f"https://www.youtube.com/watch?v={video_id}",
    })

avatar_map = snippet.get("thumbnails", {})
avatar = (
    avatar_map.get("high")
    or avatar_map.get("medium")
    or avatar_map.get("default")
    or {}
).get("url", "")

description = (snippet.get("description") or "").strip()
description_short = description.splitlines()[0].strip() if description else ""

payload = {
    "updatedAt": datetime.now(timezone.utc).isoformat(),
    "channel": {
        "id": channel["id"],
        "handle": HANDLE,
        "title": snippet.get("title", "Mojo Marz"),
        "description": description,
        "descriptionShort": description_short,
        "avatar": avatar,
        "url": f"https://www.youtube.com/{HANDLE.lstrip('@') if HANDLE.startswith('@') else HANDLE}",
        "subscribers": int(statistics.get("subscriberCount", 0)),
        "videoCount": int(statistics.get("videoCount", 0)),
        "views": int(statistics.get("viewCount", 0)),
    },
    "videos": videos,
}

OUTPUT.parent.mkdir(parents=True, exist_ok=True)
OUTPUT.write_text(
    json.dumps(payload, ensure_ascii=False, indent=2) + "\n",
    encoding="utf-8",
)

print(f"Wrote {OUTPUT} with {len(videos)} videos")
