// THE MAN WHO BOUGHT A BANK FOR $1: the shot list (Tall Tale 3D)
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

const box = (w, h, d, m, x = 0, y = 0, z = 0, parent) => {
  const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m);
  b.position.set(x, y, z); b.castShadow = b.receiveShadow = true;
  if (parent) parent.add(b); return b;
};
const cyl = (r1, r2, h, m, x, y, z, parent, seg = 12) => {
  const c = new THREE.Mesh(new THREE.CylinderGeometry(r1, r2, h, seg), m);
  c.position.set(x, y, z); c.castShadow = c.receiveShadow = true;
  if (parent) parent.add(c); return c;
};

// The Cast
const LOOK = {
  theaster: { body: '#3A5F7A', hat: 'beanie', hatCol: '#D97736', neck: 'scarf', neckCol: '#C94A3E', extra: ['glasses'], pattern: 'vest', patCol: '#2B4659' },
  theasterArtist: { body: '#3A5F7A', hat: 'beanie', hatCol: '#D97736', neck: 'collar', pattern: 'apron', patCol: '#E8DFD0', extra: ['glasses'] },
  mayor: { body: '#4A4560', hat: 'tophat', hatCol: '#2A2638', neck: 'bowtie', neckCol: '#D8343F', pattern: 'vest', patCol: '#2A2638', extra: ['mustache'] },
  clerk: { body: '#50756C', hat: 'visor', hatCol: '#2F8F5B', neck: 'collar', pattern: 'vest', patCol: '#2B5E73', extra: ['pencil'] },
  banker: { body: '#2A2D34', hat: 'bowler', hatCol: '#1E2024', neck: 'tie', neckCol: '#B83232', pattern: 'vest', patCol: '#1E2024', extra: ['mustache', 'glasses'] },
  collector: { body: '#8A527A', hat: 'boater', hatCol: '#E8C77A', neck: 'bowtie', neckCol: '#F2C230', dots: 1, extra: ['monocle'] },
  fan: { body: '#5C8FD6', hat: 'cap', hatCol: '#3B3346', neck: 'collar' },
};
const person = (k, opts) => new Toon({ ...LOOK[k], extra: [...(LOOK[k].extra || [])] }, opts);

export function buildShots(E) {
  const S = [], CUES = [], add = (o) => (S.push(o), o), cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.06);
  const cam = camera(36);
  const LOOKS = {
    street: { bloom: 0.16, aperture: 0.001, maxblur: 0.007 },
    room: { bloom: 0.25, aperture: 0.0008, maxblur: 0.007 },
    ruin: { bloom: 0.15, aperture: 0.0012, maxblur: 0.008 },
    sunset: { bloom: 0.32, aperture: 0.0009, maxblur: 0.007 }
  };

  const shoot = (scene, people, from, to, at, at2, k, look, focus) => {
    if (cam.fov !== (look.fov || 36)) { cam.fov = look.fov || 36; cam.updateProjectionMatrix(); }
    cam.position.copy(mix(from, to, k)); cam.lookAt(at2 ? mix(at, at2, k) : at);
    people.forEach((p) => p.face(cam));
    E.render(scene, cam, { ...look, focus: focus ?? cam.position.distanceTo(at2 ? mix(at, at2, k) : at) });
  };

  // ── SET 1: Main Street (Chicago Bank Exterior) ──────────────────────────────
  const SHOPS = [
    ['BAKERY', '#C9603F', 'brick', '#D8343F'],
    ['STONY ISLAND BANK', '#D6C8B4', 'brick', null],
    ['GENERAL STORE', '#6FA3B8', 'wood', null],
    ['HARDWARE', '#B5553C', 'brick', '#F2C230'],
    ['CAFE', '#E58A6A', 'wood', '#2E4E3F'],
    ['THEATER', '#A3485A', 'brick', '#F2C230']
  ];
  const ST = WD.mainStreet(E, { shops: SHOPS });
  ST.sun.key.target.position.set(-4.9, 0, 0); ST.sun.key.position.set(6, 14, 6);
  const bankBldg = ST.buildings.find((b) => b.name === 'STONY ISLAND BANK') || ST.buildings[1];
  const bz = bankBldg.z;

  const stTheaster = person('theaster');
  const stFan = person('fan');
  [stTheaster, stFan].forEach((p) => ST.scene.add(p.group));
  const streetPeople = () => [...ST.people, stTheaster, stFan];

  // Bank sign banner
  const bankBanner = WD.signBoard('STONY ISLAND TRUST & SAVINGS', { w: 4.8, h: 0.6, bg: '#2B3A4A', fg: '#F2EDE4' });
  bankBanner.position.set(-6.18, 5.2, bz); bankBanner.rotation.y = Math.PI / 2;
  ST.scene.add(bankBanner);

  // Wrecking crane prop for S05
  const craneGroup = new THREE.Group();
  {
    const ironMat = WD.mat({ color: '#D49B24', roughness: 0.4 });
    box(1.8, 1.4, 2.8, ironMat, 0, 0.7, 0, craneGroup);
    cyl(0.08, 0.08, 6.2, ironMat, 0, 3.8, 1.4, craneGroup).rotation.x = -0.55;
    const ballMesh = cyl(0.45, 0.45, 0.9, WD.mat({ color: '#25262B', roughness: 0.6 }), 0, 2.2, 3.6, craneGroup, 16);
    craneGroup.ball = ballMesh;
  }
  craneGroup.position.set(-3.2, 0, bz - 1.5);
  craneGroup.visible = false;
  ST.scene.add(craneGroup);

  // ── SET 2: City Hall Office ────────────────────────────────────────────────
  const CH = WD.interior(E, {
    w: 7.2, depth: 6.4, wall: '#3E5062', motif: '#324252', ceiling: '#263340', floor: '#6F432B',
    signText: 'CITY OF CHICAGO - PROPERTY DIVISION', counterOn: false, picture: false
  });
  const chDesk = PR.desk(2.4); chDesk.position.set(0.0, 0, -3.2); CH.scene.add(chDesk);
  const chMayor = person('mayor'); chMayor.at(-0.48, 0, -3.7); CH.scene.add(chMayor.group);
  const chClerk = person('clerk'); chClerk.at(0.48, 0, -3.7); CH.scene.add(chClerk.group);
  const chTheaster = person('theaster'); chTheaster.at(-0.48, 0, -2.5); CH.scene.add(chTheaster.group);
  const chPeople = [chMayor, chClerk, chTheaster];

  // ── SET 3: Bank Ruin Interior ──────────────────────────────────────────────
  const RU = WD.interior(E, {
    w: 8.0, depth: 7.5, wall: '#5E5952', motif: '#4C4842', ceiling: '#33302C', floor: '#3D3A37',
    signText: null, counterOn: false, picture: false, litter: true
  });
  {
    RU.scene.add(new THREE.AmbientLight('#FFE0B2', 2.2));
    const ruFrontLight = new THREE.DirectionalLight('#FFE8C2', 3.8);
    ruFrontLight.position.set(1.5, 4.0, 2.0);
    ruFrontLight.target.position.set(0, 1.0, -4.0);
    RU.scene.add(ruFrontLight, ruFrontLight.target);

    const debrisMat = WD.mat({ color: '#827C74', roughness: 0.9 });
    for (let i = 0; i < 7; i++) {
      const db = box(0.6 + (i % 3) * 0.2, 0.3 + (i % 2) * 0.15, 0.5, debrisMat, -2.0 + (i % 4) * 1.2, 0.15, -4.2 + Math.floor(i / 2) * 0.9, RU.scene);
      db.rotation.set(0.1 * i, 0.3 * i, -0.15 * i);
    }
    const vaultMat = WD.mat({ color: '#5A606B', metalness: 0.5, roughness: 0.35 });
    box(2.2, 2.8, 0.3, vaultMat, 0.3, 1.4, -4.6, RU.scene);
    const vaultDoor = cyl(0.9, 0.9, 0.22, vaultMat, 1.0, 1.4, -4.4, RU.scene, 24);
    vaultDoor.rotation.x = Math.PI / 2; vaultDoor.rotation.z = 0.65;
  }
  const ruTheaster = person('theaster'); ruTheaster.at(-0.4, 0, -3.4); RU.scene.add(ruTheaster.group);
  const ruPeople = [ruTheaster];

  // ── SET 4: Modern Commercial Bank (Loan Denial) ────────────────────────────
  const CB = WD.interior(E, {
    w: 7.0, depth: 6.0, wall: '#243A52', motif: '#1D2E42', ceiling: '#182433', floor: '#8A583A',
    signText: 'COMMERCIAL LENDING', counterOn: false, picture: false
  });
  const cbDesk = PR.desk(2.2); cbDesk.position.set(0.0, 0, -2.8); CB.scene.add(cbDesk);
  const cbBanker = person('banker'); cbBanker.at(0.48, 0, -3.3); CB.scene.add(cbBanker.group);
  const cbTheaster = person('theaster'); cbTheaster.at(-0.48, 0, -2.3); CB.scene.add(cbTheaster.group);
  const cbPeople = [cbBanker, cbTheaster];

  // ── SET 5: Artist Studio Workshop ──────────────────────────────────────────
  const WS = WD.interior(E, {
    w: 6.5, depth: 6.0, wall: '#7A543A', motif: '#66432C', ceiling: '#3E2A1E', floor: '#8C5A38',
    signText: 'SCULPTURE STUDIO', counterOn: false, picture: false
  });
  const marbleBlock = box(1.0, 0.8, 0.8, WD.mat({ color: '#E4DFD5', roughness: 0.3 }), 0.0, 0.4, -2.8, WS.scene);
  const wsTheaster = person('theasterArtist'); wsTheaster.at(0.0, 0, -3.5); WS.scene.add(wsTheaster.group);
  const wsPeople = [wsTheaster];

  // ── SET 6: Art Basel Gallery (The $5,000 Sale) ─────────────────────────────
  const GL = WD.interior(E, {
    w: 7.0, depth: 6.0, wall: '#F2EDE4', motif: '#E8E1D5', ceiling: '#323238', floor: '#423D3A',
    signText: 'ART BASEL EXHIBITION', counterOn: false, picture: false
  });
  const pedestal = box(0.65, 0.9, 0.65, WD.mat({ color: '#242329', roughness: 0.2 }), 0, 0.45, -2.8, GL.scene);
  const bondProp = box(0.38, 0.5, 0.08, WD.mat({ color: '#ECE8DF', roughness: 0.25 }), 0, 1.15, -2.8, GL.scene);
  const glCollector = person('collector'); glCollector.at(0.52, 0, -2.8); GL.scene.add(glCollector.group);
  const glTheaster = person('theaster'); glTheaster.at(-0.52, 0, -2.8); GL.scene.add(glTheaster.group);
  const glPeople = [glCollector, glTheaster];

  // ── SHOT 01 (0.00 → cut(1)): Hook, Chicago Bank exterior with $1 bill ──────
  {
    const st = cut(0);
    add({
      id: 'S01', at: st, note: 'Theaster outside Chicago bank with giant $1 bill; punch-in on one dollar',
      draw(lt, d, t, blit) {
        const k = eio(clamp(lt / d));
        ST.people.forEach((p) => (p.group.visible = false));
        stTheaster.group.visible = true;
        stTheaster.at(-4.9, 0.18, bz + 0.2);
        stTheaster.set({
          mood: 'proud', armR: [65, -30], armL: [25, 10], holdR: PROPS.dollar, v: 'dl',
          look: [0.05, 0], blink: blink(t)
        });
        stFan.group.visible = false;
        shoot(ST.scene, [stTheaster], V3(-4.9, 1.8, bz + 3.8), V3(-4.9, 1.6, bz + 2.4), V3(-4.9, 1.45, bz + 0.2), null, k, LOOKS.street, 2.2);
        blit();
      }
    });
    cue(st + 0.05, 'whoosh', { gain: 0.6 });
    cue(Wd('dollar', 0), 'ding', { gain: 0.8 });
  }

  // ── SHOT 02 (cut(1) → cut(2)): City Hall, officials laughing smugly ────────
  {
    const st = cut(1);
    add({
      id: 'S02', at: st, note: 'City Hall officials laughing at the one dollar deal',
      draw(lt, d, t, blit) {
        const k = eio(clamp(lt / d));
        chTheaster.group.visible = false;
        chMayor.group.visible = true; chClerk.group.visible = true;
        const laughHop = Math.abs(Math.sin(t * 14)) * 0.08;
        chMayor.set({
          mood: 'laugh', armL: [50, 40], armR: [50, -40], bob: laughHop,
          talk: talk(t), blink: blink(t)
        });
        chClerk.set({
          mood: 'smug', armL: [30, -20], armR: [70, -60], bob: laughHop * 0.8,
          blink: blink(t, 1.2)
        });
        shoot(CH.scene, [chMayor, chClerk], V3(0.0, 1.25, -1.2), V3(0.0, 1.15, -1.8), V3(0.0, 0.88, -3.7), null, k, LOOKS.room);
        blit();
      }
    });
    cue(st, 'whoosh');
    cue(Wd('ripped', 1), 'boing', { gain: 0.7 });
  }

  // ── SHOT 03 (cut(2) → cut(3)): Bank interior ruin, decaying ceiling ────────
  {
    const st = cut(2);
    add({
      id: 'S03', at: st, note: 'Interior ruin of the bank, cracked walls and peeling paint',
      draw(lt, d, t, blit) {
        const k = eio(clamp(lt / d));
        ruTheaster.group.visible = true;
        ruTheaster.at(-0.4, 0, -3.4);
        ruTheaster.set({
          mood: 'shock', armL: [35, -30], armR: [40, -30],
          look: [-0.3, -0.4], sweat: 1, blink: blink(t)
        });
        shoot(RU.scene, ruPeople, V3(0.4, 1.8, -1.0), V3(0.2, 1.5, -1.8), V3(-0.2, 1.05, -3.4), null, k, LOOKS.ruin);
        blit();
      }
    });
    cue(st, 'whoosh');
    cue(Wd('decaying', 2), 'thud', { gain: 0.6 });
  }

  // ── SHOT 04 (cut(3) → cut(4)): Collapsed ceiling & flooded vaults ──────────
  {
    const st = cut(3);
    add({
      id: 'S04', at: st, note: 'Theaster examines the flooded dark vault',
      draw(lt, d, t, blit) {
        const k = eio(clamp(lt / d));
        ruTheaster.group.visible = true;
        ruTheaster.at(0.0, 0, -2.8);
        ruTheaster.set({ mood: 'shock', armL: [50, -40], armR: [50, 40], sweat: 1, look: [0.2, 0.2] });
        shoot(RU.scene, [ruTheaster], V3(0.0, 1.55, -1.0), V3(0.0, 1.45, -1.6), V3(0.0, 1.35, -2.8), null, k, LOOKS.ruin);
        blit();
      }
    });
    cue(st, 'whoosh');
    cue(Wd('flooded', 3), 'plop', { gain: 0.7 });
  }

  // ── SHOT 05 (cut(4) → cut(5)): Demolition wrecking crane outside ────────────
  {
    const st = cut(4);
    add({
      id: 'S05', at: st, note: 'Yellow wrecking crane swings ball toward bank wall',
      draw(lt, d, t, blit) {
        const k = eio(clamp(lt / d));
        craneGroup.visible = true;
        stTheaster.group.visible = false;
        const swing = Math.sin(lt * 4.5) * 0.45;
        craneGroup.ball.position.x = swing;
        shoot(ST.scene, [], V3(1.8, 3.2, bz - 5.5), V3(0.6, 2.4, bz - 3.8), V3(-4.0, 2.6, bz - 1.0), null, k, LOOKS.street);
        blit();
      }
    });
    cue(st, 'whoosh');
    cue(Wd('demolish', 4), 'thud', { gain: 0.8 });
  }

  // ── SHOT 06 (cut(5) → cut(6)): Theaster buys it for $1 & gets the keys ──────
  {
    const st = cut(5);
    add({
      id: 'S06', at: st, note: 'Theaster slides $1 across desk; clerk happily tosses keys',
      draw(lt, d, t, blit) {
        const k = eio(clamp(lt / d));
        chMayor.group.visible = false;
        chClerk.group.visible = true;
        chTheaster.group.visible = true;
        const wKey = Wd('keys', 5);
        const gotKeys = t >= wKey - 0.1;

        chTheaster.at(-0.48, 0, -2.5);
        chClerk.at(0.48, 0, -3.7);

        chTheaster.set({
          mood: gotKeys ? 'smug' : 'happy', armR: [gotKeys ? 70 : 40, -40],
          holdR: gotKeys ? PROPS.keys : PROPS.dollar, v: gotKeys ? 'ky' : 'dl',
          look: [0.6, 0.1], blink: blink(t)
        });
        chClerk.set({
          mood: 'happy', armL: [50, -40], talk: talk(t),
          look: [-0.6, -0.1], blink: blink(t, 1.0)
        });
        shoot(CH.scene, [chClerk, chTheaster], V3(0.0, 1.25, -0.6), V3(0.0, 1.15, -1.2), V3(0.0, 0.85, -3.1), null, k, LOOKS.room);
        blit();
      }
    });
    cue(st, 'whoosh');
    cue(Wd('dollar', 5), 'ding', { gain: 0.7 });
    cue(Wd('keys', 5), 'pop', { gain: 0.8 });
  }

  // ── SHOT 07 (cut(6) → cut(7)): Commercial bank loan refusal ────────────────
  {
    const st = cut(6);
    add({
      id: 'S07', at: st, note: 'Commercial banker with arms crossed refuses loan',
      draw(lt, d, t, blit) {
        const k = eio(clamp(lt / d));
        cbTheaster.set({
          mood: 'worried', armL: [30, -30], armR: [30, -30], sweat: 1,
          look: [0.6, 0.1], blink: blink(t)
        });
        cbBanker.set({
          mood: 'angry', armR: [55, -40], holdR: PROPS.stampDenied, v: 'sd',
          look: [-0.6, 0.1], blink: blink(t, 0.8)
        });
        shoot(CB.scene, cbPeople, V3(0.0, 1.25, -0.4), V3(0.0, 1.15, -1.0), V3(0.0, 0.88, -2.8), null, k, LOOKS.room);
        blit();
      }
    });
    cue(st, 'whoosh');
    cue(Wd('refused', 6), 'stamp', { gain: 0.8 });
  }

  // ── SHOT 08 (cut(7) → cut(8)): Studio: carving the marble slabs ────────────
  {
    const st = cut(7);
    add({
      id: 'S08', at: st, note: 'Theaster in apron carves marble with chisel and hammer',
      draw(lt, d, t, blit) {
        const k = eio(clamp(lt / d));
        const chipHit = Math.sin(t * 16) > 0.4;
        wsTheaster.set({
          mood: 'proud',
          armL: [50, -60], holdL: PROPS.chisel, v: 'cs',
          armR: [chipHit ? 85 : 45, chipHit ? -90 : -30], holdR: PROPS.hammer,
          look: [0, 0.5], blink: blink(t)
        });
        shoot(WS.scene, wsPeople, V3(0.0, 1.35, -1.0), V3(0.0, 1.25, -1.6), V3(0.0, 0.95, -3.2), null, k, LOOKS.room);
        blit();
      }
    });
    cue(st, 'whoosh');
    [0.1, 0.6, 1.2, 1.8, 2.4].forEach((dt) => cue(st + dt, 'ding', { gain: 0.5 }));
  }

  // ── SHOT 09 (cut(8) → cut(9)): Gallery sale of $5,000 Bank Bond ────────────
  {
    const st = cut(8);
    add({
      id: 'S09', at: st, note: 'Collector buys bank bond on pedestal for $5000 in cash',
      draw(lt, d, t, blit) {
        const k = eio(clamp(lt / d));
        glTheaster.set({
          mood: 'happy', armR: [40, -30], armL: [20, 10],
          look: [0.6, 0], blink: blink(t)
        });
        glCollector.set({
          mood: 'smug', armL: [60, -40], holdL: PROPS.stack, v: 'sk',
          look: [-0.6, 0], blink: blink(t, 1.1)
        });
        shoot(GL.scene, glPeople, V3(0.0, 1.25, -0.4), V3(0.0, 1.15, -1.0), V3(0.0, 0.88, -2.6), null, k, LOOKS.room);
        blit();
      }
    });
    cue(st, 'whoosh');
    cue(Wd('thousand', 8), 'ding', { gain: 0.9 });
  }

  // ── SHOT 10 (cut(9) → cut(10)): Construction / renovation montage ──────────
  {
    const st = cut(9);
    add({
      id: 'S09B', at: st, note: 'Montage of renovation, scaffolding and new windows',
      draw(lt, d, t, blit) {
        const k = eio(clamp(lt / d));
        ST.people.forEach((p) => (p.group.visible = false));
        craneGroup.visible = false;
        stTheaster.group.visible = true;
        stTheaster.at(-4.9, 0.18, bz + 0.2);
        stTheaster.set({
          mood: 'happy', armL: [80, 20], armR: [80, 20],
          bob: Math.sin(t * 8) * 0.06, blink: blink(t)
        });
        shoot(ST.scene, [stTheaster], V3(-4.9, 2.2, bz + 4.2), V3(-4.9, 1.8, bz + 2.8), V3(-4.9, 1.45, bz), null, k, LOOKS.street);
        blit();
      }
    });
    cue(st, 'whoosh');
    cue(Wd('rebuild', 9), 'pop', { gain: 0.7 });
  }

  // ── SHOT 11 (cut(10) → cut(11)): Restored Stony Island Arts Bank opening ────
  {
    const st = cut(10);
    add({
      id: 'S10', at: st, note: 'Restored Stony Island Arts Bank with crowds arriving',
      draw(lt, d, t, blit) {
        const k = eio(clamp(lt / d));
        ST.people.forEach((p) => (p.group.visible = true));
        stTheaster.group.visible = true;
        stTheaster.at(-4.9, 0.18, bz + 0.4);
        stTheaster.set({
          mood: 'proud', armL: [30, 20], armR: [70, -20],
          look: [0.1, 0], blink: blink(t)
        });
        stFan.group.visible = true;
        stFan.at(-4.9, 0.18, bz - 1.6);
        stFan.set({ mood: 'happy', armR: [120, 20], blink: blink(t, 0.7) });
        shoot(ST.scene, streetPeople(), V3(-4.9, 2.2, bz + 5.5), V3(-4.9, 1.8, bz + 3.8), V3(-4.9, 1.45, bz), null, k, LOOKS.street);
        blit();
      }
    });
    cue(st, 'whoosh');
    cue(Wd('landmark', 10), 'ding', { gain: 0.8 });
  }

  // ── SHOT 12 (cut(11) → cut(12)): Hero close-up: flips a dollar coin ────────
  {
    const st = cut(11);
    add({
      id: 'S11', at: st, note: 'Close-up: Theaster flips dollar coin with a sly smile',
      draw(lt, d, t, blit) {
        const k = eio(clamp(lt / d));
        ST.people.forEach((p) => (p.group.visible = false));
        stTheaster.group.visible = true;
        stTheaster.at(-4.9, 0.18, bz + 0.5);
        const flipT = Math.sin(lt * 6);
        stTheaster.set({
          mood: 'smug', armR: [flipT > 0 ? 80 : 40, -40], holdR: PROPS.dollar, v: 'dl',
          look: [0, 0], blink: blink(t)
        });
        stFan.group.visible = false;
        shoot(ST.scene, [stTheaster], V3(-4.9, 1.65, bz + 2.0), V3(-4.9, 1.55, bz + 1.5), V3(-4.9, 1.4, bz + 0.5), null, k, LOOKS.street, 1.2);
        blit();
      }
    });
    cue(st, 'whoosh');
    cue(Wd('buck', 11), 'boing', { gain: 0.7 });
  }

  // ── SHOT 13 (cut(12) → T.dur): Wide triumphant finish, bank paid in full ────
  {
    const st = cut(12);
    add({
      id: 'S12', at: st, note: 'Triumphant wide shot: The bank paid for itself',
      draw(lt, d, t, blit) {
        const k = eio(clamp(lt / d));
        ST.people.forEach((p) => (p.group.visible = true));
        stTheaster.group.visible = true;
        stTheaster.at(-4.9, 0.18, bz + 0.2);
        stTheaster.set({
          mood: 'laugh', armL: [140, 20], armR: [140, -20],
          bob: Math.abs(Math.sin(t * 10)) * 0.05, blink: blink(t)
        });
        stFan.group.visible = true;
        stFan.at(-4.9, 0.18, bz - 1.4);
        stFan.set({ mood: 'happy', armL: [100, 20], armR: [100, -20], blink: blink(t, 1.5) });
        shoot(ST.scene, streetPeople(), V3(-4.9, 1.7, bz + 3.5), V3(-4.7, 2.4, bz + 6.5), V3(-4.9, 1.5, bz), null, k, LOOKS.street);
        blit();
      }
    });
    cue(st, 'whoosh');
    cue(Wd('itself', 12), 'ding', { gain: 0.9 });
  }

  return { shots: S, cues: CUES };
}
