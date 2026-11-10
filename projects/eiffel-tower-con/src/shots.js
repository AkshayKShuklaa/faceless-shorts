// The Man Who Sold The Eiffel Tower (Twice!) - 3D Shots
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
  victor: { body: '#2E4E8A', hat: 'tophat', hatCol: '#1A1A24', neck: 'bowtie', neckCol: '#D8343F', extra: ['mustache'] },
  buyer: { body: '#8A5A36', hat: 'bowler', hatCol: '#2A2638', neck: 'tie', neckCol: '#E2B33C', extra: ['glasses'] },
  clerk: { body: '#50756C', hat: 'visor', hatCol: '#2F8F5B', neck: 'collar' }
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

  // ── Set 1: Paris Street ──
  const ST = WD.mainStreet(E);
  const stVictor = person('victor'), stBuyer = person('buyer');
  [stVictor, stBuyer].forEach((p) => ST.scene.add(p.group));
  const streetPeople = () => [...ST.people, stVictor, stBuyer];

  // ── Set 2: Luxury Hotel Suite ──
  const IN = WD.interior(E, { wall: '#2E4E8A', motif: '#3B5E9C', ceiling: '#2A2638' });
  const inVictor = person('victor'), inBuyer = person('buyer'), inClerk = person('clerk');
  [inVictor, inBuyer, inClerk].forEach((p) => IN.scene.add(p.group));
  const inPeople = [inVictor, inBuyer, inClerk];

  // ── Set 3: Countryside / Train ──
  const MD = WD.meadow(E);
  const mdVictor = person('victor'), mdBuyer = person('buyer');
  [mdVictor, mdBuyer].forEach((p) => MD.scene.add(p.group));
  const mdPeople = [mdVictor, mdBuyer];

  // ── Shot 1: Hook - Sold Eiffel Tower ──
  { const st = cut(0);
    add({ id: 'S01', at: st, note: 'Victor on Paris street looking smug', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); const z = ST.buildings[0]?.z || 0;
      stVictor.at(-4.8, 0.18, z - 1.5);
      stVictor.set({ mood: 'smug', talk: talk(t), armL: [20, 10], armR: [40, 20], blink: blink(t) });
      stBuyer.group.visible = false;
      shoot(ST.scene, streetPeople(), V3(-1.5, 2.3, z - 6.2), V3(-2.0, 1.7, z - 5.5), V3(-4.8, 1.1, z - 1.5), null, k, LOOKS.street);
      blit();
    } });
    cue(st + 0.02, 'whoosh'); cue(st + 0.5, 'ding'); }

  // ── Shot 2: Did it second time ──
  { const st = cut(1);
    add({ id: 'S02', at: st, note: 'Victor laughs proudly', draw(lt, d, t, blit) {
      const k = eo(clamp(lt / d)); const z = ST.buildings[0]?.z || 0;
      stVictor.set({ mood: 'laugh', armL: [50, 40], armR: [50, 40], blink: blink(t) });
      shoot(ST.scene, streetPeople(), V3(-2.5, 1.8, z - 4.5), V3(-3.2, 1.6, z - 3.8), V3(-4.8, 1.1, z - 1.5), null, k, LOOKS.street);
      blit();
    } });
    cue(st + 0.02, 'boing'); }

  // ── Shot 3: Master swindler ──
  { const st = cut(2);
    add({ id: 'S03', at: st, note: 'Victor inside hotel suite plotting', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d));
      inVictor.at(0, 0, -2.4); inBuyer.group.visible = false; inClerk.group.visible = false; inVictor.group.visible = true;
      inVictor.set({ mood: 'sly', talk: talk(t), armL: [30, -30], armR: [30, -30], blink: blink(t) });
      shoot(IN.scene, inPeople, V3(0.3, 1.85, 1.5), V3(-0.1, 1.8, 0.8), V3(0, 1.1, -2.4), null, k, LOOKS.room);
      blit();
    } });
    cue(st + 0.02, 'whoosh'); }

  // ── Shot 4: Eiffel Tower maintenance ──
  { const st = cut(3);
    add({ id: 'S04', at: st, note: 'Mayor/City complaining', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d));
      inVictor.group.visible = false; inClerk.group.visible = true;
      inClerk.at(0, 0, -2.4); inClerk.set({ mood: 'worried', talk: talk(t), sweat: 1, armL: [40, 20], armR: [40, 20] });
      shoot(IN.scene, inPeople, V3(0.5, 1.9, 1.4), V3(0.0, 1.8, 0.9), V3(0, 1.1, -2.4), null, k, LOOKS.room);
      blit();
    } });
    cue(st + 0.02, 'whoosh'); cue(st + 0.4, 'thud'); }

  // ── Shot 5: Forged letters & luxury suite ──
  { const st = cut(4);
    add({ id: 'S05', at: st, note: 'Victor holds official documents', draw(lt, d, t, blit) {
      const k = eo(clamp(lt / d));
      inVictor.group.visible = true; inClerk.group.visible = false;
      inVictor.at(0, 0, -2.4); inVictor.set({ mood: 'proud', armR: [60, 40], talk: talk(t) });
      shoot(IN.scene, inPeople, V3(-0.3, 1.8, 1.2), V3(0.1, 1.75, 0.7), V3(0, 1.1, -2.4), null, k, LOOKS.room);
      blit();
    } });
    cue(st + 0.02, 'pop'); }

  // ── Shot 6: Secret meeting with scrap dealers ──
  { const st = cut(5);
    add({ id: 'S06', at: st, note: 'Victor and Buyer at meeting', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d));
      inVictor.group.visible = true; inBuyer.group.visible = true;
      inVictor.at(-0.45, 0, -2.4); inBuyer.at(0.45, 0, -2.4);
      inVictor.set({ mood: 'sly', talk: talk(t), armR: [40, -40] });
      inBuyer.set({ mood: 'neutral', armL: [20, 10], blink: blink(t) });
      shoot(IN.scene, inPeople, V3(0, 1.9, 1.8), V3(0, 1.75, 1.0), V3(0, 1.05, -2.4), null, k, LOOKS.room);
      blit();
    } });
    cue(st + 0.02, 'whoosh'); }

  // ── Shot 7: Secret demolition story ──
  { const st = cut(6);
    add({ id: 'S07', at: st, note: 'Buyer shocked and excited', draw(lt, d, t, blit) {
      const k = eo(clamp(lt / d));
      inBuyer.set({ mood: 'shock', armL: [50, 40], armR: [50, 40], sweat: 1 });
      inVictor.set({ mood: 'smug', talk: talk(t) });
      shoot(IN.scene, inPeople, V3(0.3, 1.8, 0.8), V3(0.35, 1.75, 0.4), V3(0.45, 1.1, -2.4), null, k, LOOKS.room);
      blit();
    } });
    cue(st + 0.02, 'ding'); }

  // ── Shot 8: Confidential bidder ──
  { const st = cut(7);
    add({ id: 'S08', at: st, note: 'Victor whispers confidential terms', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d));
      inVictor.set({ mood: 'sly', talk: talk(t), armR: [30, 20] });
      inBuyer.set({ mood: 'happy', armL: [30, 10] });
      shoot(IN.scene, inPeople, V3(-0.3, 1.8, 0.8), V3(-0.35, 1.75, 0.4), V3(-0.45, 1.1, -2.4), null, k, LOOKS.room);
      blit();
    } });
    cue(st + 0.02, 'whoosh'); }

  // ── Shot 9: Hook, line, and sinker ──
  { const st = cut(8);
    add({ id: 'S09', at: st, note: 'Buyer nods eagerly', draw(lt, d, t, blit) {
      const k = eo(clamp(lt / d));
      inBuyer.set({ mood: 'proud', armL: [40, 20], armR: [40, 20], talk: talk(t) });
      shoot(IN.scene, inPeople, V3(0.2, 1.8, 0.7), V3(0.25, 1.75, 0.35), V3(0.45, 1.1, -2.4), null, k, LOOKS.room);
      blit();
    } });
    cue(st + 0.02, 'pop'); }

  // ── Shot 10: Hands over $70,000 cash ──
  { const st = cut(9);
    add({ id: 'S10', at: st, note: 'Cash transaction', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d));
      inBuyer.set({ mood: 'happy', armL: [50, 40] });
      inVictor.set({ mood: 'laugh', armR: [60, 50], talk: talk(t) });
      shoot(IN.scene, inPeople, V3(0, 1.85, 1.2), V3(0, 1.75, 0.6), V3(0, 1.05, -2.4), null, k, LOOKS.room);
      blit();
    } });
    cue(st + 0.02, 'cash', { gain: 0.9 }); cue(st + 0.4, 'cash', { gain: 0.8 }); }

  // ── Shot 11: Train to Vienna ──
  { const st = cut(10);
    add({ id: 'S11', at: st, note: 'Victor walking with cash across meadow', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d));
      mdVictor.group.visible = true; mdBuyer.group.visible = false;
      mdVictor.at(-0.8 + k * 1.6, 0, -1.0);
      mdVictor.set({ legs: 'walk', phase: t * 7, mood: 'smug', armL: [20, 10], armR: [30, 20] });
      shoot(MD.scene, mdPeople, V3(-0.4, 1.7, 4.2), V3(0.2, 1.5, 3.4), V3(0, 1.1, -1.0), null, k, LOOKS.field);
      blit();
    } });
    cue(st + 0.02, 'whoosh'); }

  // ── Shot 12: Buyer too embarrassed to call police ──
  { const st = cut(11);
    add({ id: 'S12', at: st, note: 'Buyer head in hands humiliated', draw(lt, d, t, blit) {
      const k = eo(clamp(lt / d));
      inVictor.group.visible = false; inBuyer.group.visible = true; inBuyer.at(0, 0, -2.4);
      inBuyer.set({ mood: 'sad', armL: [70, 60], armR: [70, 60], sweat: 1 });
      shoot(IN.scene, inPeople, V3(0.1, 1.85, 1.1), V3(0, 1.75, 0.5), V3(0, 1.1, -2.4), null, k, LOOKS.room);
      blit();
    } });
    cue(st + 0.02, 'thud'); }

  // ── Shot 13: Punchline - Sold it again ──
  { const st = cut(12);
    add({ id: 'S13', at: st, note: 'Victor returns to Paris grinning', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); const z = ST.buildings[0]?.z || 0;
      stVictor.group.visible = true; stBuyer.group.visible = false;
      stVictor.at(-4.8, 0.18, z - 1.5);
      stVictor.set({ mood: 'smug', talk: talk(t), armL: [30, 20], armR: [40, 30], blink: blink(t) });
      shoot(ST.scene, streetPeople(), V3(-2.0, 2.0, z - 5.5), V3(-2.8, 1.65, z - 4.2), V3(-4.8, 1.1, z - 1.5), null, k, LOOKS.street);
      blit();
    } });
    cue(st + 0.02, 'whoosh'); cue(st + 0.3, 'ding', { gain: 0.8 }); }

  return { shots: S, cues: CUES };
}
