#!/usr/bin/env python3
"""Picks the next pending topic and renders the Short video."""

import json
import os
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
TOPICS_FILE = ROOT / "data" / "topics.json"
JOB_FILE = ROOT / "data" / "current_job.json"


def main():
    if not TOPICS_FILE.exists():
        print(f"Error: {TOPICS_FILE} not found.", file=sys.stderr)
        sys.exit(1)

    topics = json.loads(TOPICS_FILE.read_text(encoding="utf-8"))
    target_id = os.environ.get("TOPIC_ID", "").strip()

    def pick_topic(topic_list):
        if target_id:
            for t in topic_list:
                if t.get("id") == target_id:
                    return t
        for t in topic_list:
            if t.get("status") == "pending":
                return t
        return None

    chosen = pick_topic(topics)

    # Ensure the chosen topic (or low queue) has AI-generated project files
    needs_generation = (not chosen) or not (ROOT / "projects" / chosen["id"] / "script.json").exists()
    if needs_generation:
        if not os.environ.get("GEMINI_API_KEY", "").strip():
            print(
                f"Error: GEMINI_API_KEY is missing and no custom project exists for '{chosen['id'] if chosen else 'new topic'}'. "
                "Aborting instead of falling back to the demo video.",
                file=sys.stderr,
            )
            sys.exit(1)
        print("\n[Daily Runner] Generating AI story and 3D scenes...")
        subprocess.run([sys.executable, str(ROOT / "scripts" / "generate_story.py")], check=True)
        topics = json.loads(TOPICS_FILE.read_text(encoding="utf-8"))
        chosen = pick_topic(topics)

    if not chosen:
        print("No pending topics found in data/topics.json! All caught up.", file=sys.stderr)
        sys.exit(0)

    topic_id = chosen["id"]
    style = chosen.get("style", "tall-tale")
    custom_project = ROOT / "projects" / topic_id
    if not (custom_project / "script.json").exists() or not (custom_project / "src" / "shots.js").exists():
        print(
            f"Error: Generated project files missing for '{topic_id}' at {custom_project}. "
            "Aborting instead of falling back to the example template video.",
            file=sys.stderr,
        )
        sys.exit(1)

    print(f"\n=======================================================")
    print(f"Daily Runner: Selected Topic '{chosen['title']}' ({topic_id})")
    print(f"=======================================================\n")

    # Destination folder for the daily render
    project_dir = ROOT / "daily_projects" / topic_id
    project_dir.parent.mkdir(parents=True, exist_ok=True)

    # Use the example project as base
    template_src = ROOT / "styles" / style / "example"
    if not template_src.exists():
        print(f"Template not found at {template_src}", file=sys.stderr)
        sys.exit(1)

    if project_dir.exists():
        import shutil
        shutil.rmtree(project_dir)

    import shutil
    shutil.copytree(template_src, project_dir)
    (project_dir / "renders").mkdir(exist_ok=True)
    (project_dir / "review").mkdir(exist_ok=True)

    # Copy topic-specific script and scenes (guaranteed to exist)
    shutil.copyfile(custom_project / "script.json", project_dir / "script.json")
    custom_src = custom_project / "src"
    if custom_src.exists():
        shutil.copytree(custom_src, project_dir / "src", dirs_exist_ok=True)

    # Run Voice + Words
    py_bin = sys.executable
    print("Generating voice narration & Whisper word timing...")
    subprocess.run([py_bin, str(ROOT / "scripts" / "voice.py"), str(project_dir)], check=True)
    subprocess.run([py_bin, str(ROOT / "scripts" / "words.py"), str(project_dir)], check=True)

    # Extract cues and mix audio
    print("Extracting sound cues and mixing audio...")
    subprocess.run(["node", "tools/capture.mjs", "cues"], cwd=str(project_dir), check=True)
    subprocess.run([py_bin, "tools/mix.py", "."], cwd=str(project_dir), check=True)

    # Render video
    out_mp4 = project_dir / "renders" / f"{topic_id}.mp4"
    print(f"Rendering MP4 video to {out_mp4}...")
    subprocess.run(["node", "tools/capture.mjs", "video", str(out_mp4)], cwd=str(project_dir), check=True)

    # Record job info for upload
    job_info = {
        "id": topic_id,
        "title": chosen["title"],
        "hook": chosen.get("hook", ""),
        "video_path": str(out_mp4.relative_to(ROOT)),
        "description": f"{chosen.get('hook', '')}\n\n#shorts #talltale #truestory",
        "tags": "Shorts,TallTale,TrueStory,History,FunFacts,SmartMoney",
    }
    JOB_FILE.write_text(json.dumps(job_info, indent=2), encoding="utf-8")
    print(f"\n[DONE] Video ready for upload: {out_mp4}")


if __name__ == "__main__":
    main()
