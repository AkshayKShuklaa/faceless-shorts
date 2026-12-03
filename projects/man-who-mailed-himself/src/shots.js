// The Man Who Mailed Himself Across America For $15 - Auto-Generated Tall Tale 3D shots
import * as THREE from 'three';
import { ctx, clamp, lerp, seg, eo, eio, eob } from './core/lib.js';
import { L, Wd, T } from './core/timing.js';
import { camera } from './core/engine.js';
import * as WD from './core/world.js';
import * as PR from './core/props.js';
import { Toon, PROPS } from './core/toon.js';

const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
const mix = (a, b, k) => a.clone().lerp(b, k);
const talk = (t, on = 1) => (on ? 0.25 + 0.75 * Math.abs(Math.sin(t * 13)) * (0.6 + 0.4 * Math.sin(t * 5.3)) : 0);
const blink = (t, off = 0) => (((t + off) % 3.3) < 0.12 ? 1 : 0);

const LOOK = {
  hero: {"body": "#3A5F7A", "hat": "boater", "hatCol": "#D97736", "extra": ["glasses"]},
  antagonist: {"body": "#4A4560", "hat": "tophat", "hatCol": "#2A2638", "extra": ["mustache"]},
  extra: {"body": "#50756C", "hat": "visor", "hatCol": "#2F8F5B"}
};
const person = (k, opts) => new Toon({ ...LOOK[k], extra: [...(LOOK[k].extra || [])] }, opts);

export function buildShots(E) {
  const S = [], CUES = [], add = (o) => (S.push(o), o), cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.06);
  const cam = camera(36);
  const LOOKS = {
    street: { bloom: 0.16, aperture: 0.001, maxblur: 0.007 },
    room: { bloom: 0.25, aperture: 0.0008, maxblur: 0.007 },
    field: { bloom: 0.25, aperture: 0.001, maxblur: 0.007 }
  };

  const shoot = (scene, people, from, to, at, at2, k, look, focus) => {
    if (cam.fov !== (look.fov || 36)) { cam.fov = look.fov || 36; cam.updateProjectionMatrix(); }
    cam.position.copy(mix(from, to, k)); cam.lookAt(at2 ? mix(at, at2, k) : at);
    people.forEach((p) => p && p.face && p.face(cam));
    E.render(scene, cam, { ...look, focus: focus ?? cam.position.distanceTo(at2 ? mix(at, at2, k) : at) });
  };

  // ── Set 1: Main Street ──
  const ST = WD.mainStreet(E);
  const stHero = person('hero'), stAntag = person('antagonist');
  [stHero, stAntag].forEach((p) => ST.scene.add(p.group));
  const streetPeople = () => [...ST.people, stHero, stAntag];

  // ── Set 2: Interior Room / Office ──
  const IN = WD.interior(E, { wall: '#2F6B5A', motif: '#3B7D69', ceiling: '#5A3A2A' });
  const inHero = person('hero'), inAntag = person('antagonist'), inClerk = person('extra');
  [inHero, inAntag, inClerk].forEach((p) => IN.scene.add(p.group));
  const inPeople = [inHero, inAntag, inClerk];

  // ── Set 3: Meadow / Countryside ──
  const MD = WD.meadow(E);
  const mdHero = person('hero'), mdAntag = person('antagonist');
  [mdHero, mdAntag].forEach((p) => MD.scene.add(p.group));
  const mdPeople = [mdHero, mdAntag];

  // ── 1 ──
  { const st = cut(0);
    add({ id: 'S01', at: st, note: "This man traveled four hundred miles for", draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); const z = ST.buildings[0]?.z || 0;
      stHero.group.visible = true; stAntag.group.visible = false;
      stHero.at(-4.65, 0.18, z - 1.5); stAntag.at(-4.65, 0.18, z - 1.5);
      stHero.set({ mood: 'smug', talk: talk(t, 0), blink: blink(t),   armL: [20, 10], armR: [35, -20] });
      stAntag.set({ mood: 'smug', talk: talk(t, 0), blink: blink(t, 1.2) });
      shoot(ST.scene, streetPeople(), V3(-1.50, 2.30, z - 6.0), V3(-1.90, 1.65, z - 5.2), V3(-4.8, 1.15, z - 1.5), null, k, LOOKS.street);
      blit();
    } });
    cue(st + 0.02, 'whoosh'); }

  // ── 2 ──
  { const st = cut(1);
    add({ id: 'S02', at: st, note: "He didn't buy a ticket, he bought stamps", draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); const z = ST.buildings[0]?.z || 0;
      stHero.group.visible = true; stAntag.group.visible = false;
      stHero.at(-4.65, 0.18, z - 1.5); stAntag.at(-4.65, 0.18, z - 1.5);
      stHero.set({ mood: 'smug', talk: talk(t, 0), blink: blink(t), legs: 'walk', phase: t * 3,  armL: [20, 10], armR: [35, -20] });
      stAntag.set({ mood: 'smug', talk: talk(t, 0), blink: blink(t, 1.2) });
      shoot(ST.scene, streetPeople(), V3(-1.10, 1.90, z - 6.0), V3(-2.25, 1.65, z - 5.2), V3(-4.8, 1.15, z - 1.5), null, k, LOOKS.street);
      blit();
    } });
    cue(st + 0.02, 'ding'); }

  // ── 3 ──
  { const st = cut(2);
    add({ id: 'S03', at: st, note: "In nineteen thirteen, Sandford Mullins n", draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); const z = ST.buildings[0]?.z || 0;
      stHero.group.visible = true; stAntag.group.visible = false;
      stHero.at(-4.65, 0.18, z - 1.5); stAntag.at(-4.65, 0.18, z - 1.5);
      stHero.set({ mood: 'neutral', talk: talk(t, 0), blink: blink(t), legs: 'walk', phase: t * 3,  armL: [20, 10], armR: [35, -20] });
      stAntag.set({ mood: 'neutral', talk: talk(t, 0), blink: blink(t, 1.2) });
      shoot(ST.scene, streetPeople(), V3(-0.70, 2.30, z - 6.0), V3(-1.90, 1.65, z - 5.2), V3(-4.8, 1.15, z - 1.5), null, k, LOOKS.street);
      blit();
    } });
    cue(st + 0.02, 'pop'); }

  // ── 4 ──
  { const st = cut(3);
    add({ id: 'S04', at: st, note: "But the train fare was way too expensive", draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); const z = ST.buildings[0]?.z || 0;
      stHero.group.visible = false; stAntag.group.visible = true;
      stHero.at(-4.65, 0.18, z - 1.5); stAntag.at(-4.65, 0.18, z - 1.5);
      stHero.set({ mood: 'angry', talk: talk(t, 0), blink: blink(t),   armL: [20, 10], armR: [35, -20] });
      stAntag.set({ mood: 'angry', talk: talk(t, 1), blink: blink(t, 1.2) });
      shoot(ST.scene, streetPeople(), V3(-1.50, 1.90, z - 6.0), V3(-2.25, 1.65, z - 5.2), V3(-4.8, 1.15, z - 1.5), null, k, LOOKS.street);
      blit();
    } });
    cue(st + 0.02, 'thud'); }

  // ── 5 ──
  { const st = cut(4);
    add({ id: 'S05', at: st, note: "Sandford noticed a glitch in the new Par", draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); const z = ST.buildings[0]?.z || 0;
      inHero.group.visible = true; inAntag.group.visible = false; inClerk.group.visible = false;
      inHero.at(0, 0, -2.4); inAntag.at(0, 0, -2.4); inClerk.at(0, 0, -2.4);
      inHero.set({ mood: 'happy', talk: talk(t, 0), blink: blink(t), legs: 'walk', phase: t * 3,  armL: [20, 10], armR: [35, -20] });
      inAntag.set({ mood: 'happy', talk: talk(t, 0), blink: blink(t, 1.1) });
      inClerk.set({ mood: 'happy', talk: talk(t, 0), blink: blink(t, 0.5) });
      shoot(IN.scene, inPeople, V3(0.55, 1.85, 1.70), V3(-0.10, 1.75, 0.95), V3(0, 1.15, -2.4), null, k, LOOKS.room);
      blit();
    } });
    cue(st + 0.02, 'sparkle'); }

  // ── 6 ──
  { const st = cut(5);
    add({ id: 'S06', at: st, note: "There was no rule saying humans weren't ", draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); const z = ST.buildings[0]?.z || 0;
      inHero.group.visible = false; inAntag.group.visible = false; inClerk.group.visible = true;
      inHero.at(0, 0, -2.4); inAntag.at(0, 0, -2.4); inClerk.at(0, 0, -2.4);
      inHero.set({ mood: 'neutral', talk: talk(t, 0), blink: blink(t),   armL: [20, 10], armR: [35, -20] });
      inAntag.set({ mood: 'neutral', talk: talk(t, 0), blink: blink(t, 1.1) });
      inClerk.set({ mood: 'neutral', talk: talk(t, 1), blink: blink(t, 0.5) });
      shoot(IN.scene, inPeople, V3(0.90, 1.85, 1.30), V3(-0.35, 1.75, 0.70), V3(0, 1.15, -2.4), null, k, LOOKS.room);
      blit();
    } });
    cue(st + 0.02, 'boing'); }

  // ── 7 ──
  { const st = cut(6);
    add({ id: 'S07', at: st, note: "He slapped postage onto his coat and hop", draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); const z = ST.buildings[0]?.z || 0;
      inHero.group.visible = true; inAntag.group.visible = false; inClerk.group.visible = false;
      inHero.at(0, 0, -2.4); inAntag.at(0, 0, -2.4); inClerk.at(0, 0, -2.4);
      inHero.set({ mood: 'happy', talk: talk(t, 0), blink: blink(t),   armL: [20, 10], armR: [35, -20] });
      inAntag.set({ mood: 'happy', talk: talk(t, 0), blink: blink(t, 1.1) });
      inClerk.set({ mood: 'happy', talk: talk(t, 0), blink: blink(t, 0.5) });
      shoot(IN.scene, inPeople, V3(0.20, 1.85, 1.70), V3(-0.10, 1.75, 0.95), V3(0, 1.15, -2.4), null, k, LOOKS.room);
      blit();
    } });
    cue(st + 0.02, 'plop'); }

  // ── 8 ──
  { const st = cut(7);
    add({ id: 'S08', at: st, note: "The postal workers didn't even blink.", draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); const z = ST.buildings[0]?.z || 0;
      stHero.group.visible = true; stAntag.group.visible = false;
      stHero.at(-4.65, 0.18, z - 1.5); stAntag.at(-4.65, 0.18, z - 1.5);
      stHero.set({ mood: 'neutral', talk: talk(t, 0), blink: blink(t), legs: 'walk', phase: t * 3,  armL: [20, 10], armR: [35, -20] });
      stAntag.set({ mood: 'neutral', talk: talk(t, 0), blink: blink(t, 1.2) });
      shoot(ST.scene, streetPeople(), V3(-1.10, 1.90, z - 6.0), V3(-2.25, 1.65, z - 5.2), V3(-4.8, 1.15, z - 1.5), null, k, LOOKS.street);
      blit();
    } });
    cue(st + 0.02, 'whoosh'); }

  // ── 9 ──
  { const st = cut(8);
    add({ id: 'S09', at: st, note: "They hauled him onto the mail train like", draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); const z = ST.buildings[0]?.z || 0;
      stHero.group.visible = true; stAntag.group.visible = true;
      stHero.at(-4.65, 0.18, z - 1.5); stAntag.at(-5.25, 0.18, z - 1.9);
      stHero.set({ mood: 'neutral', talk: talk(t, 0), blink: blink(t), legs: 'walk', phase: t * 3,  armL: [20, 10], armR: [35, -20] });
      stAntag.set({ mood: 'shock', talk: talk(t, 0), blink: blink(t, 1.2) });
      shoot(ST.scene, streetPeople(), V3(-0.70, 2.30, z - 6.0), V3(-1.90, 1.65, z - 5.2), V3(-4.8, 1.15, z - 1.5), null, k, LOOKS.street);
      blit();
    } });
    cue(st + 0.02, 'thud'); }

  // ── 10 ──
  { const st = cut(9);
    add({ id: 'S10', at: st, note: "He spent the night bouncing between lett", draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); const z = ST.buildings[0]?.z || 0;
      inHero.group.visible = true; inAntag.group.visible = false; inClerk.group.visible = false;
      inHero.at(0, 0, -2.4); inAntag.at(0, 0, -2.4); inClerk.at(0, 0, -2.4);
      inHero.set({ mood: 'neutral', talk: talk(t, 0), blink: blink(t),   armL: [20, 10], armR: [35, -20] });
      inAntag.set({ mood: 'neutral', talk: talk(t, 0), blink: blink(t, 1.1) });
      inClerk.set({ mood: 'neutral', talk: talk(t, 0), blink: blink(t, 0.5) });
      shoot(IN.scene, inPeople, V3(0.20, 1.85, 1.30), V3(-0.35, 1.75, 0.70), V3(0, 1.15, -2.4), null, k, LOOKS.room);
      blit();
    } });
    cue(st + 0.02, 'boing'); }

  // ── 11 ──
  { const st = cut(10);
    add({ id: 'S11', at: st, note: "Next morning, he was hand-delivered to h", draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); const z = ST.buildings[0]?.z || 0;
      stHero.group.visible = true; stAntag.group.visible = false;
      stHero.at(-4.65, 0.18, z - 1.5); stAntag.at(-4.65, 0.18, z - 1.5);
      stHero.set({ mood: 'happy', talk: talk(t, 0), blink: blink(t), legs: 'walk', phase: t * 3,  armL: [20, 10], armR: [35, -20] });
      stAntag.set({ mood: 'happy', talk: talk(t, 0), blink: blink(t, 1.2) });
      shoot(ST.scene, streetPeople(), V3(-1.10, 2.30, z - 6.0), V3(-1.90, 1.65, z - 5.2), V3(-4.8, 1.15, z - 1.5), null, k, LOOKS.street);
      blit();
    } });
    cue(st + 0.02, 'ding'); }

  // ── 12 ──
  { const st = cut(11);
    add({ id: 'S12', at: st, note: "He saved a fortune and arrived on time.", draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); const z = ST.buildings[0]?.z || 0;
      stHero.group.visible = true; stAntag.group.visible = false;
      stHero.at(-4.65, 0.18, z - 1.5); stAntag.at(-4.65, 0.18, z - 1.5);
      stHero.set({ mood: 'smug', talk: talk(t, 0), blink: blink(t),   armL: [20, 10], armR: [35, -20] });
      stAntag.set({ mood: 'smug', talk: talk(t, 0), blink: blink(t, 1.2) });
      shoot(ST.scene, streetPeople(), V3(-0.70, 1.90, z - 6.0), V3(-2.25, 1.65, z - 5.2), V3(-4.8, 1.15, z - 1.5), null, k, LOOKS.street);
      blit();
    } });
    cue(st + 0.02, 'sparkle'); }

  // ── 13 ──
  { const st = cut(12);
    add({ id: 'S13', at: st, note: "The government banned mailing people sho", draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); const z = ST.buildings[0]?.z || 0;
      inHero.group.visible = false; inAntag.group.visible = true; inClerk.group.visible = false;
      inHero.at(0, 0, -2.4); inAntag.at(0, 0, -2.4); inClerk.at(0, 0, -2.4);
      inHero.set({ mood: 'angry', talk: talk(t, 0), blink: blink(t),   armL: [20, 10], armR: [35, -20] });
      inAntag.set({ mood: 'angry', talk: talk(t, 1), blink: blink(t, 1.1) });
      inClerk.set({ mood: 'angry', talk: talk(t, 0), blink: blink(t, 0.5) });
      shoot(IN.scene, inPeople, V3(0.20, 1.85, 1.70), V3(-0.10, 1.75, 0.95), V3(0, 1.15, -2.4), null, k, LOOKS.room);
      blit();
    } });
    cue(st + 0.02, 'thud'); }

  // ── 14 ──
  { const st = cut(13);
    add({ id: 'S14', at: st, note: "I guess first class really meant somethi", draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); const z = ST.buildings[0]?.z || 0;
      stHero.group.visible = true; stAntag.group.visible = false;
      stHero.at(-4.65, 0.18, z - 1.5); stAntag.at(-4.65, 0.18, z - 1.5);
      stHero.set({ mood: 'smug', talk: talk(t, 0), blink: blink(t), legs: 'walk', phase: t * 3,  armL: [20, 10], armR: [35, -20] });
      stAntag.set({ mood: 'smug', talk: talk(t, 0), blink: blink(t, 1.2) });
      shoot(ST.scene, streetPeople(), V3(-1.10, 1.90, z - 6.0), V3(-2.25, 1.65, z - 5.2), V3(-4.8, 1.15, z - 1.5), null, k, LOOKS.street);
      blit();
    } });
    cue(st + 0.02, 'pop'); }

  return { shots: S, cues: CUES };
}
