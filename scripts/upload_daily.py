#!/usr/bin/env python3
"""Reads current_job.json, uploads the rendered video to YouTube, and updates topics.json."""

import json
import os
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
JOB_FILE = ROOT / "data" / "current_job.json"
TOPICS_FILE = ROOT / "data" / "topics.json"

sys.path.insert(0, str(ROOT / "scripts"))
from upload_youtube import upload_video


def main():
    if not JOB_FILE.exists():
        print(f"No active job found at {JOB_FILE}. Nothing to upload.")
        return

    job = json.loads(JOB_FILE.read_text(encoding="utf-8"))
    topic_id = job["id"]
    video_rel_path = job["video_path"]
    video_path = ROOT / video_rel_path

    if not video_path.exists():
        print(f"Error: Video file {video_path} does not exist!", file=sys.stderr)
        sys.exit(1)

    title = job.get("title", "Daily Short")
    description = job.get("description", "#shorts")
    tags_str = job.get("tags", "Shorts,TallTale")
    tags = [t.strip() for t in tags_str.split(",") if t.strip()]
    privacy = os.environ.get("PRIVACY_STATUS", "public")

    print(f"\n=======================================================")
    print(f"Uploading Short: {title}")
    print(f"File: {video_path}")
    print(f"Privacy: {privacy}")
    print(f"=======================================================\n")

    video_id, video_url = upload_video(
        file_path=str(video_path),
        title=title,
        description=description,
        tags=tags,
        privacy_status=privacy,
    )

    # Mark topic as posted in data/topics.json (prefer non-posted match if duplicate IDs exist)
    if TOPICS_FILE.exists():
        topics = json.loads(TOPICS_FILE.read_text(encoding="utf-8"))
        target = next((t for t in topics if t.get("id") == topic_id and t.get("status") != "posted"), None)
        if target is None:
            target = next((t for t in topics if t.get("id") == topic_id), None)
        if target is not None:
            target["status"] = "posted"
            target["youtube_id"] = video_id
            target["youtube_url"] = video_url
        TOPICS_FILE.write_text(json.dumps(topics, indent=2), encoding="utf-8")
        print(f"\nUpdated {TOPICS_FILE}: marked '{topic_id}' as posted.")

    # Remove the job file so subsequent runs don't re-upload
    try:
        JOB_FILE.unlink()
    except Exception:
        pass

    print(f"\n[ALL DONE] Successfully published {video_url}")


if __name__ == "__main__":
    main()
