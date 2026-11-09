#!/usr/bin/env python3
"""AI Story & Scene Generator for Tall Tale 3D shorts using Google Gemini 2.0 Flash."""

import json
import os
import re
import sys
import urllib.request
import urllib.error
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
TOPICS_FILE = ROOT / "data" / "topics.json"
PROJECTS_DIR = ROOT / "projects"
TEMPLATE_DIR = ROOT / "styles" / "tall-tale" / "example"


def call_gemini(api_key: str, prompt: str) -> dict:
    """Calls Gemini with JSON response mode."""
    models_to_try = ["gemini-3.8-flash"]
    last_err = None

    payload = {
        "contents": [
            {
                "parts": [
                    {"text": prompt}
                ]
            }
        ],
        "generationConfig": {
            "temperature": 0.7,
            "responseMimeType": "application/json",
            "thinkingConfig": {
                "thinkingBudget": 0
            }
        }
    }
    data_bytes = json.dumps(payload).encode("utf-8")

    for model in models_to_try:
        url = f"https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent?key={api_key}"
        req = urllib.request.Request(
            url,
            data=data_bytes,
            headers={"Content-Type": "application/json"}
        )
        try:
            print(f"[AI Generator] Calling {model} (waiting for AI story)...")
            with urllib.request.urlopen(req, timeout=120) as resp:
                data = json.loads(resp.read().decode("utf-8"))
                candidate = data["candidates"][0]["content"]["parts"][0]["text"]
                return json.loads(candidate)
        except urllib.error.HTTPError as e:
            err_body = e.read().decode("utf-8")
            last_err = f"{model} returned {e.code}: {err_body}"
            print(f"[AI Generator] {model} failed: {e.code}: {err_body}", file=sys.stderr)
            continue
        except Exception as e:
            last_err = str(e)
            print(f"[AI Generator] {model} error: {e}", file=sys.stderr)
            continue

    raise RuntimeError(f"Gemini generation failed: {last_err}")


def build_shots_code(story: dict) -> str:
    """Builds a complete, syntax-clean Three.js shots.js file for the story."""
    title = story.get("title", "Tall Tale Short")
    lines = story.get("lines", [])
    hero = story.get("hero", {"name": "hero", "look": {"body": "#3A5F7A", "hat": "beanie", "hatCol": "#D97736"}})
    antagonist = story.get("antagonist", {"name": "boss", "look": {"body": "#4A4560", "hat": "tophat", "hatCol": "#2A2638"}})
    extra = story.get("extra", {"name": "clerk", "look": {"body": "#50756C", "hat": "visor", "hatCol": "#2F8F5B"}})

    shots_entries = []
    cues_entries = []

    for i, line in enumerate(lines):
        shot_id = f"S{i+1:02d}"
        action = line.get("action", "talk")
        setting = line.get("set", "street")
        mood = line.get("mood", "happy")
        note = line.get("text", "")[:40].replace("'", "\\'")
        cue_sound = line.get("cue", "whoosh")

        # Select camera movement & scene setup per shot
        if setting == "interior" or setting == "office" or setting == "bank":
            scene_ref = "IN.scene"
            people_ref = "inPeople"
            cam_from = f"V3({0.2 + (i % 3) * 0.4:.2f}, 1.9, {1.8 - (i % 2) * 0.5:.2f})"
            cam_to = f"V3({-0.1 - (i % 2) * 0.3:.2f}, 1.85, {1.0 - (i % 2) * 0.3:.2f})"
            cam_at = "V3(0, 1.25, -2.4)"
            look_style = "LOOKS.room"
        elif setting == "meadow" or setting == "outdoor":
            scene_ref = "MD.scene"
            people_ref = "mdPeople"
            cam_from = f"V3({-0.8 + (i % 2) * 0.6:.2f}, 1.7, 4.5)"
            cam_to = f"V3({0.2 - (i % 2) * 0.4:.2f}, 1.5, 3.2)"
            cam_at = "V3(0, 1.15, -1.0)"
            look_style = "LOOKS.field"
        else: # street
            scene_ref = "ST.scene"
            people_ref = "streetPeople()"
            cam_from = f"V3({-1.5 + (i % 3) * 0.5:.2f}, {2.4 - (i % 2) * 0.5:.2f}, z - 6.0)"
            cam_to = f"V3({-1.8 - (i % 2) * 0.4:.2f}, 1.7, z - 5.5)"
            cam_at = "V3(-4.8, 1.2, z - 1.5)"
            look_style = "LOOKS.street"

        shot_code = f"""  // ── {i+1} · "{note}" ──
  {{ const st = cut({i});
    add({{ id: '{shot_id}', at: st, note: '{note}', draw(lt, d, t, blit) {{
      const k = eio(clamp(lt / d)); const z = ST.buildings[0]?.z || 0;
      stHero.at(-4.8, 0.18, z - 1.5);
      stHero.set({{ mood: '{mood}', talk: talk(t, {1 if action == 'talk' else 0}), blink: blink(t), armL: [{30 if mood == 'shock' else 20}, 10] }});
      inHero.at(0, 0, -2.4);
      inHero.set({{ mood: '{mood}', talk: talk(t, {1 if action == 'talk' else 0}), blink: blink(t) }});
      mdHero.at(0, 0, -1.0);
      mdHero.set({{ mood: '{mood}', talk: talk(t, {1 if action == 'talk' else 0}), blink: blink(t) }});
      shoot({scene_ref}, {people_ref}, {cam_from}, {cam_to}, {cam_at}, null, k, {look_style});
      blit();
    }} }});
    cue(st + 0.02, '{cue_sound}'); }}"""
        shots_entries.append(shot_code)

    shots_joined = "\n\n".join(shots_entries)

    hero_look = json.dumps(hero.get("look", {"body": "#3A5F7A", "hat": "beanie", "hatCol": "#D97736"}))
    antag_look = json.dumps(antagonist.get("look", {"body": "#4A4560", "hat": "tophat", "hatCol": "#2A2638"}))
    extra_look = json.dumps(extra.get("look", {"body": "#50756C", "hat": "visor", "hatCol": "#2F8F5B"}))

    return f"""// {title} - Auto-Generated Tall Tale 3D shots
import * as THREE from 'three';
import {{ ctx, clamp, lerp, seg, eo, eio, eob }} from './core/lib.js';
import {{ L, Wd, T }} from './core/timing.js';
import {{ camera }} from './core/engine.js';
import * as WD from './core/world.js';
import * as PR from './core/props.js';
import {{ Toon, PROPS }} from './core/toon.js';

const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
const mix = (a, b, k) => a.clone().lerp(b, k);
const talk = (t, on = 1) => (on ? 0.25 + 0.75 * Math.abs(Math.sin(t * 13)) * (0.6 + 0.4 * Math.sin(t * 5.3)) : 0);
const blink = (t, off = 0) => (((t + off) % 3.3) < 0.12 ? 1 : 0);

const LOOK = {{
  hero: {hero_look},
  antagonist: {antag_look},
  extra: {extra_look}
}};
const person = (k, opts) => new Toon({{ ...LOOK[k], extra: [...(LOOK[k].extra || [])] }}, opts);

export function buildShots(E) {{
  const S = [], CUES = [], add = (o) => (S.push(o), o), cue = (t, type, o = {{}}) => CUES.push({{ t: +t.toFixed(3), type, ...o }});
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.06);
  const cam = camera(36);
  const LOOKS = {{
    street: {{ bloom: 0.16, aperture: 0.001, maxblur: 0.007 }},
    room: {{ bloom: 0.25, aperture: 0.0008, maxblur: 0.007 }},
    field: {{ bloom: 0.25, aperture: 0.001, maxblur: 0.007 }}
  }};

  const shoot = (scene, people, from, to, at, at2, k, look, focus) => {{
    if (cam.fov !== (look.fov || 36)) {{ cam.fov = look.fov || 36; cam.updateProjectionMatrix(); }}
    cam.position.copy(mix(from, to, k)); cam.lookAt(at2 ? mix(at, at2, k) : at);
    people.forEach((p) => p && p.face && p.face(cam));
    E.render(scene, cam, {{ ...look, focus: focus ?? cam.position.distanceTo(at2 ? mix(at, at2, k) : at) }});
  }};

  // ── Set 1: Main Street ──
  const ST = WD.mainStreet(E);
  const stHero = person('hero'), stAntag = person('antagonist');
  [stHero, stAntag].forEach((p) => ST.scene.add(p.group));
  const streetPeople = () => [...ST.people, stHero, stAntag];

  // ── Set 2: Interior Room / Office ──
  const IN = WD.interior(E, {{ wall: '#2F6B5A', motif: '#3B7D69', ceiling: '#5A3A2A' }});
  const inHero = person('hero'), inAntag = person('antagonist'), inClerk = person('extra');
  [inHero, inAntag, inClerk].forEach((p) => IN.scene.add(p.group));
  const inPeople = [inHero, inAntag, inClerk];

  // ── Set 3: Meadow / Countryside ──
  const MD = WD.meadow(E);
  const mdHero = person('hero'), mdAntag = person('antagonist');
  [mdHero, mdAntag].forEach((p) => MD.scene.add(p.group));
  const mdPeople = [mdHero, mdAntag];

{shots_joined}

  return {{ shots: S, cues: CUES }};
}}
"""


def generate_for_topic(topic: dict, api_key: str):
    """Generates script.json and shots.js for a specific topic."""
    topic_id = topic["id"]
    title = topic["title"]
    hook = topic.get("hook", "")
    facts = topic.get("facts", "")

    print(f"\n[AI Generator] Writing story for: '{title}' ({topic_id})...")

    prompt = f"""You are a master viral storyteller for YouTube Shorts in the 3D animated "Tall Tale" style.
Write a fast-paced, hilarious, or unbelievable true story script based on this real event:
Title: {title}
Hook Idea: {hook}
Facts/Context: {facts}

GUIDELINES:
1. Pacing: EXACTLY 13 punchy lines (cuts). Under 120 total words (around 35 seconds spoken).
2. Cut 0 & Cut 1: The Hook! Grab the viewer in the first 2 seconds with an absurd number or claim.
3. Cuts 2-5: The Backstory & setup.
4. Cuts 6-9: The Loophole, the trick, or the climax.
5. Cuts 10-12: The Outcome & reaction.
6. Cut 13: Ironical twist, moral, or witty punchline.
7. Numbers must be spelled as spoken (e.g. "one dollar", "twelve thousand", "forty-eight").
8. "caps" field must break each line into 3-5 bold subtitle chunks separated by ' | '.
9. Pick 3 characters (hero, antagonist, extra) with colorful outfits and hats ('beanie', 'tophat', 'bowler', 'visor', 'cap', 'boater').
10. Set for each cut must be one of: "street", "interior", "meadow".
11. Cue sound for each cut: one of "whoosh", "ding", "pop", "cash", "plop", "boing", "thud".

Return a JSON object with this exact structure:
{{
  "id": "{topic_id}",
  "title": "{title}",
  "hook": "{hook}",
  "voice": "am_michael",
  "speed": 1.08,
  "lead": 0.3,
  "outro": 1.2,
  "gap": 0.18,
  "music": "bounce",
  "hero": {{
    "name": "Name",
    "role": "Role",
    "look": {{ "body": "#3A5F7A", "hat": "beanie", "hatCol": "#D97736", "extra": ["glasses"] }}
  }},
  "antagonist": {{
    "name": "Name",
    "role": "Role",
    "look": {{ "body": "#4A4560", "hat": "tophat", "hatCol": "#2A2638", "extra": ["mustache"] }}
  }},
  "extra": {{
    "name": "Clerk",
    "role": "Clerk",
    "look": {{ "body": "#50756C", "hat": "visor", "hatCol": "#2F8F5B" }}
  }},
  "lines": [
    {{
      "text": "The spoken words for line 1",
      "caps": "The spoken | words | for line 1",
      "set": "street",
      "action": "walk",
      "mood": "smug",
      "cue": "whoosh"
    }}
  ]
}}"""

    story = call_gemini(api_key, prompt)

    # Prepare project directory
    proj_dir = PROJECTS_DIR / topic_id
    proj_dir.mkdir(parents=True, exist_ok=True)
    src_dir = proj_dir / "src"
    src_dir.mkdir(parents=True, exist_ok=True)

    # 1. Write script.json
    script_data = {
        "title": story.get("title", title),
        "voice": story.get("voice", "am_michael"),
        "speed": story.get("speed", 1.08),
        "lead": story.get("lead", 0.3),
        "outro": story.get("outro", 1.2),
        "gap": story.get("gap", 0.18),
        "music": story.get("music", "bounce"),
        "lines": [
            {"text": l["text"], "caps": l.get("caps", l["text"])}
            for l in story["lines"]
        ]
    }
    (proj_dir / "script.json").write_text(json.dumps(script_data, indent=2), encoding="utf-8")

    # 2. Write src/shots.js
    shots_code = build_shots_code(story)
    (src_dir / "shots.js").write_text(shots_code, encoding="utf-8")

    # 3. Copy src/core/ if not present
    core_dest = src_dir / "core"
    if not core_dest.exists() and (TEMPLATE_DIR / "src" / "core").exists():
        import shutil
        shutil.copytree(TEMPLATE_DIR / "src" / "core", core_dest)

    print(f"[AI Generator] Successfully created project files for '{topic_id}' at {proj_dir}")


def main():
    api_key = os.environ.get("GEMINI_API_KEY", "").strip()
    if not api_key:
        print("[AI Generator] GEMINI_API_KEY is not set. Skipping story generation.")
        return

    if not TOPICS_FILE.exists():
        print(f"[AI Generator] Error: {TOPICS_FILE} not found.", file=sys.stderr)
        return

    topics = json.loads(TOPICS_FILE.read_text(encoding="utf-8"))

    # Check for pending topics that lack a project
    pending_needs_gen = None
    for t in topics:
        if t.get("status") == "pending":
            p_script = PROJECTS_DIR / t["id"] / "script.json"
            if not p_script.exists():
                pending_needs_gen = t
                break

    if pending_needs_gen:
        generate_for_topic(pending_needs_gen, api_key)
        return

    # Count pending
    pending_count = sum(1 for t in topics if t.get("status") == "pending")
    if pending_count < 2:
        print(f"\n[AI Generator] Topic queue low ({pending_count} pending). Brainstorming a new true story...")
        existing_titles = [t["title"] for t in topics]
        prompt = f"""Brainstorm ONE viral, unbelievable, but 100% real historical loophole, accidental millionaire, crazy con, or absurd legal event that has NOT been done yet.
Already used topics:
{json.dumps(existing_titles, indent=2)}

Return a single JSON object:
{{
  "id": "short-slug-name",
  "title": "The Catchy Title Of The Story",
  "hook": "The first 2 second hook sentence.",
  "facts": "Summary of the real events, people involved, year, and place."
}}"""
        new_topic = call_gemini(api_key, prompt)
        new_topic["status"] = "pending"
        new_topic["style"] = "tall-tale"

        topics.append(new_topic)
        TOPICS_FILE.write_text(json.dumps(topics, indent=2), encoding="utf-8")
        print(f"[AI Generator] Added new topic to queue: '{new_topic['title']}' ({new_topic['id']})")

        # Now generate the project files for it
        generate_for_topic(new_topic, api_key)


if __name__ == "__main__":
    main()
