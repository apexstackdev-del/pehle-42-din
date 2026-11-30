"use client";

// A paper HBNC visit card in 3D. The cover flips up when a visit starts, and
// each field is handwritten onto the page as the ASHA speaks it. Confirmed
// fields get a tick, danger fields a red ring, and the result gets a stamp.

import { useEffect, useRef } from "react";
import * as THREE from "three";
import { FIELDS, displayValue, fieldLabel, type FieldKey, type FieldState, type VisitCard } from "@/lib/card";
import { checkDangerSigns, type DangerSign } from "@/lib/rules";
import type { Lang } from "@/lib/lang";

export interface Card3DProps {
  card: VisitCard;
  states: Partial<Record<FieldKey, FieldState>>;
  active: FieldKey | null;
  open: boolean;
  lang: Lang;
  title: string;
  subtitle: string;
  signs: DangerSign[] | null;
  height?: number;
}

const W = 1024;
const H = 1320;
const PAPER = "#fbf4e6";
const INK = "#2b2a6b";
const LINE = "rgba(43,47,122,0.13)";
const TERRA = "#b5532e";
const DANGER = "#be2f1d";
const OK = "#3f6b3a";

const HEAD: Record<Lang, { title: string; baby: string; mother: string; refer: string; okStamp: string; cover: string; coverSub: string }> = {
  hi: { title: "गृह आधारित नवजात देखभाल · भेंट कार्ड", baby: "नवजात", mother: "माँ", refer: "रेफ़र", okStamp: "ठीक", cover: "नवजात देखभाल कार्ड", coverSub: "पहले 42 दिन · आशा" },
  en: { title: "Home Based Newborn Care · Visit card", baby: "Newborn", mother: "Mother", refer: "REFER", okStamp: "WELL", cover: "Newborn care card", coverSub: "First 42 days · ASHA" },
  ur: { title: "گھریلو نومولود نگہداشت · وزٹ کارڈ", baby: "نومولود", mother: "ماں", refer: "ریفر", okStamp: "ٹھیک", cover: "نومولود نگہداشت کارڈ", coverSub: "پہلے 42 دن · آشا" },
  bn: { title: "বাড়িতে নবজাতক পরিচর্যা · ভিজিট কার্ড", baby: "নবজাতক", mother: "মা", refer: "রেফার", okStamp: "ঠিক", cover: "নবজাতক পরিচর্যা কার্ড", coverSub: "প্রথম 42 দিন · আশা" },
  mr: { title: "घरगुती नवजात काळजी · भेट कार्ड", baby: "नवजात", mother: "आई", refer: "रेफर", okStamp: "ठीक", cover: "नवजात काळजी कार्ड", coverSub: "पहिले 42 दिवस · आशा" },
};

function fontVar(name: string) {
  if (typeof window === "undefined") return "";
  return getComputedStyle(document.documentElement).getPropertyValue(name).trim();
}

function families() {
  const hand = fontVar("--font-kalam");
  const body = fontVar("--font-mukta");
  const disp = fontVar("--font-yatra");
  const bn = fontVar("--font-bengali");
  const ur = fontVar("--font-urdu");
  const tail = [bn, ur, "sans-serif"].filter(Boolean).join(", ");
  return {
    hand: [hand, body, tail].filter(Boolean).join(", "),
    body: [body, tail].filter(Boolean).join(", "),
    disp: [disp, body, tail].filter(Boolean).join(", "),
  };
}

/** Field layout on the page: two columns of rows. */
function layout() {
  const baby = FIELDS.filter((f) => f.who === "baby");
  const mother = FIELDS.filter((f) => f.who === "mother");
  const out: { key: FieldKey; x: number; y: number }[] = [];
  const colX = [64, 540];
  let y = 330;
  baby.forEach((f, i) => out.push({ key: f.key, x: colX[i % 2], y: y + Math.floor(i / 2) * 118 }));
  y += Math.ceil(baby.length / 2) * 118 + 80;
  mother.forEach((f, i) => out.push({ key: f.key, x: colX[i % 2], y: y + Math.floor(i / 2) * 118 }));
  return { rows: out, motherY: y - 50 };
}

function drawCover(ctx: CanvasRenderingContext2D, lang: Lang) {
  const f = families();
  ctx.fillStyle = TERRA;
  ctx.fillRect(0, 0, W, H);
  // hand block-print border: dots, diamonds and dashes
  ctx.fillStyle = "rgba(251,244,230,0.9)";
  for (let x = 40; x < W - 30; x += 36) {
    ctx.beginPath();
    ctx.arc(x, 40, 5, 0, Math.PI * 2);
    ctx.arc(x, H - 40, 5, 0, Math.PI * 2);
    ctx.fill();
  }
  for (let y = 76; y < H - 60; y += 36) {
    ctx.beginPath();
    ctx.arc(40, y, 5, 0, Math.PI * 2);
    ctx.arc(W - 40, y, 5, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.strokeStyle = "rgba(251,244,230,0.55)";
  ctx.lineWidth = 3;
  ctx.strokeRect(70, 70, W - 140, H - 140);
  for (let x = 110; x < W - 100; x += 60) {
    ctx.save();
    ctx.translate(x, 110);
    ctx.rotate(Math.PI / 4);
    ctx.fillStyle = "#e8b04a";
    ctx.fillRect(-9, -9, 18, 18);
    ctx.restore();
  }
  // badge
  ctx.fillStyle = "#25275c";
  ctx.beginPath();
  ctx.arc(W / 2, 470, 150, 0, Math.PI * 2);
  ctx.fill();
  for (let i = 0; i < 42; i++) {
    const a = (i / 42) * Math.PI * 2 - Math.PI / 2;
    ctx.strokeStyle = i < 7 ? "#e8b04a" : "rgba(251,244,230,0.5)";
    ctx.lineWidth = i % 7 === 0 ? 6 : 3;
    ctx.beginPath();
    ctx.moveTo(W / 2 + Math.cos(a) * 112, 470 + Math.sin(a) * 112);
    ctx.lineTo(W / 2 + Math.cos(a) * (i % 7 === 0 ? 138 : 128), 470 + Math.sin(a) * (i % 7 === 0 ? 138 : 128));
    ctx.stroke();
  }
  ctx.fillStyle = "#fbf4e6";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.font = `110px ${f.disp}`;
  ctx.fillText("42", W / 2, 478);
  ctx.font = `68px ${f.disp}`;
  ctx.fillText(HEAD[lang].cover, W / 2, 760);
  ctx.font = `44px ${f.body}`;
  ctx.fillStyle = "rgba(251,244,230,0.85)";
  ctx.fillText(HEAD[lang].coverSub, W / 2, 850);
  ctx.font = `34px ${f.body}`;
  ctx.fillText("HBNC · NHM", W / 2, 1150);
}

interface Pen {
  progress: Partial<Record<FieldKey, number>>; // chars written
  text: Partial<Record<FieldKey, string>>;
  stamp: number; // 0..1 animation
}

function drawPage(ctx: CanvasRenderingContext2D, p: Card3DProps, pen: Pen, t: number) {
  const f = families();
  const rtl = p.lang === "ur";
  ctx.direction = rtl ? "rtl" : "ltr";
  ctx.textAlign = "left";
  ctx.textBaseline = "alphabetic";
  // paper
  ctx.fillStyle = PAPER;
  ctx.fillRect(0, 0, W, H);
  ctx.strokeStyle = LINE;
  ctx.lineWidth = 2;
  for (let y = 300; y < H - 30; y += 59) {
    ctx.beginPath();
    ctx.moveTo(40, y);
    ctx.lineTo(W - 40, y);
    ctx.stroke();
  }
  ctx.strokeStyle = "rgba(190,47,29,0.35)";
  ctx.beginPath();
  ctx.moveTo(48, 250);
  ctx.lineTo(48, H - 30);
  ctx.stroke();
  // header band
  ctx.fillStyle = TERRA;
  ctx.fillRect(0, 0, W, 116);
  ctx.fillStyle = "#e8b04a";
  for (let x = 20; x < W; x += 34) ctx.fillRect(x, 108, 16, 8);
  ctx.fillStyle = "#fbf4e6";
  ctx.font = `46px ${f.disp}`;
  ctx.fillText(HEAD[p.lang].title, 48, 74);
  ctx.fillStyle = INK;
  ctx.font = `50px ${f.hand}`;
  ctx.fillText(p.title, 48, 190);
  ctx.fillStyle = "#7a6250";
  ctx.font = `32px ${f.body}`;
  ctx.fillText(p.subtitle, 48, 240);

  const { rows, motherY } = layout();
  ctx.font = `600 30px ${f.body}`;
  ctx.fillStyle = TERRA;
  ctx.fillText(HEAD[p.lang].baby.toUpperCase(), 64, 300);
  ctx.fillText(HEAD[p.lang].mother.toUpperCase(), 64, motherY);

  const danger = new Set(dangerFields(checkDangerSigns(p.card)));
  let penAt: { x: number; y: number } | null = null;
  for (const r of rows) {
    const label = fieldLabel(r.key, p.lang);
    const active = p.active === r.key;
    if (active) {
      ctx.fillStyle = "rgba(232,176,74,0.28)";
      roundRect(ctx, r.x - 16, r.y - 6, 452, 108, 16);
      ctx.fill();
    }
    ctx.fillStyle = "#6b5442";
    ctx.font = `600 34px ${f.body}`;
    ctx.fillText(label, r.x, r.y + 32);
    const full = pen.text[r.key] ?? "";
    const n = Math.floor(pen.progress[r.key] ?? 0);
    const shown = full.slice(0, n);
    if (shown) {
      const isDanger = danger.has(r.key);
      ctx.fillStyle = isDanger ? DANGER : INK;
      ctx.font = `bold 62px ${f.hand}`;
      ctx.fillText(shown, r.x + 4, r.y + 94);
      const w = ctx.measureText(shown).width;
      if (n < full.length) penAt = { x: r.x + 4 + w, y: r.y + 84 };
      const done = n >= full.length;
      if (done && isDanger) {
        ctx.strokeStyle = DANGER;
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.ellipse(r.x + 4 + w / 2, r.y + 72, w / 2 + 26, 42, -0.06, 0, Math.PI * 2);
        ctx.stroke();
      }
      if (done && p.states[r.key] === "confirmed") {
        ctx.strokeStyle = OK;
        ctx.lineWidth = 8;
        ctx.lineCap = "round";
        const x = r.x + 400;
        const y = r.y + 70;
        ctx.beginPath();
        ctx.moveTo(x - 20, y);
        ctx.lineTo(x - 4, y + 18);
        ctx.lineTo(x + 26, y - 22);
        ctx.stroke();
      }
    } else if (p.states[r.key] === "skipped") {
      ctx.fillStyle = "#b9a58c";
      ctx.font = `40px ${f.hand}`;
      ctx.fillText("—", r.x + 4, r.y + 88);
    }
  }

  // the pen nib, bobbing as it writes
  if (penAt) {
    const bob = Math.sin(t * 28) * 4;
    ctx.save();
    ctx.translate(penAt.x + 8, penAt.y - 6 + bob);
    ctx.rotate(-0.75);
    ctx.fillStyle = "#25275c";
    roundRect(ctx, -10, -120, 20, 104, 8);
    ctx.fill();
    ctx.fillStyle = "#e8b04a";
    ctx.fillRect(-10, -132, 20, 14);
    ctx.fillStyle = "#3a3a3a";
    ctx.beginPath();
    ctx.moveTo(-10, -16);
    ctx.lineTo(10, -16);
    ctx.lineTo(0, 10);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  // result stamp
  if (p.signs && pen.stamp > 0) {
    const refer = p.signs.some((s) => s.severity === "refer");
    const k = easeOutBack(Math.min(1, pen.stamp));
    const scale = 1.8 - 0.8 * k;
    ctx.save();
    ctx.globalAlpha = Math.min(1, pen.stamp * 1.6) * 0.92;
    ctx.translate(W - 230, 200);
    ctx.rotate(-0.22);
    ctx.scale(scale, scale);
    ctx.strokeStyle = refer ? DANGER : OK;
    ctx.fillStyle = refer ? DANGER : OK;
    ctx.lineWidth = 9;
    ctx.beginPath();
    ctx.arc(0, 0, 118, 0, Math.PI * 2);
    ctx.stroke();
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(0, 0, 100, 0, Math.PI * 2);
    ctx.stroke();
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.font = `64px ${f.disp}`;
    ctx.fillText(refer ? HEAD[p.lang].refer : HEAD[p.lang].okStamp, 0, -6);
    ctx.font = `600 26px ${f.body}`;
    ctx.fillText(refer ? "PHC · 108" : "HBNC", 0, 52);
    ctx.restore();
  }
}

function dangerFields(signs: DangerSign[]): FieldKey[] {
  const m: Record<string, FieldKey> = {
    "fast-breathing": "breaths",
    fever: "tempC",
    hypothermia: "tempC",
    feeding: "feeding",
    lethargy: "activity",
    convulsions: "convulsions",
    "chest-indrawing": "chestIndrawing",
    cord: "cord",
    jaundice: "skin",
    pustules: "skin",
    "low-weight": "weightG",
    "mother-bleeding": "motherBleeding",
    "mother-fever": "motherFever",
    "mother-discharge": "motherDischarge",
    "mother-breast": "motherBreast",
  };
  return signs.map((s) => m[s.id]).filter(Boolean);
}

function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

const easeOutBack = (x: number) => 1 + 2.70158 * Math.pow(x - 1, 3) + 1.70158 * Math.pow(x - 1, 2);
const easeInOut = (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);

export default function Card3D(props: Card3DProps) {
  const host = useRef<HTMLDivElement>(null);
  const propsRef = useRef(props);
  const pen = useRef<Pen>({ progress: {}, text: {}, stamp: 0 });

  // keep the latest props; start writing any field whose value changed
  useEffect(() => {
    propsRef.current = props;
    const p = pen.current;
    for (const f of FIELDS) {
      const v = props.card[f.key];
      const txt = v === null || v === undefined ? "" : displayValue(f.key, props.card, props.lang);
      if (txt !== (p.text[f.key] ?? "")) {
        p.text[f.key] = txt;
        p.progress[f.key] = 0;
      }
    }
    if (!props.signs) p.stamp = 0;
  }, [props]);

  useEffect(() => {
    const el = host.current;
    if (!el) return;
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    el.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 50);
    camera.position.set(0, 0, 5.2);
    camera.lookAt(0, 0, 0);

    scene.add(new THREE.AmbientLight(0xfff3e0, 1.25));
    const sun = new THREE.DirectionalLight(0xffe6c4, 1.6);
    sun.position.set(-2.2, 2.6, 4.5);
    sun.castShadow = true;
    sun.shadow.mapSize.set(1024, 1024);
    sun.shadow.radius = 6;
    scene.add(sun);

    const cw = 2.0;
    const ch = (cw * H) / W;

    // page
    const pageCanvas = document.createElement("canvas");
    pageCanvas.width = W;
    pageCanvas.height = H;
    const pctx = pageCanvas.getContext("2d")!;
    const pageTex = new THREE.CanvasTexture(pageCanvas);
    pageTex.colorSpace = THREE.SRGBColorSpace;
    pageTex.anisotropy = renderer.capabilities.getMaxAnisotropy();
    const group = new THREE.Group();
    scene.add(group);
    const page = new THREE.Mesh(new THREE.BoxGeometry(cw, ch, 0.02), [
      new THREE.MeshStandardMaterial({ color: 0xe9dcc4 }),
      new THREE.MeshStandardMaterial({ color: 0xe9dcc4 }),
      new THREE.MeshStandardMaterial({ color: 0xe9dcc4 }),
      new THREE.MeshStandardMaterial({ color: 0xe9dcc4 }),
      new THREE.MeshBasicMaterial({ map: pageTex, toneMapped: false }),
      new THREE.MeshStandardMaterial({ color: 0xd9c9ad }),
    ]);
    page.castShadow = true;
    group.add(page);

    // cover, hinged at the top edge
    const coverCanvas = document.createElement("canvas");
    coverCanvas.width = W;
    coverCanvas.height = H;
    const cctx = coverCanvas.getContext("2d")!;
    const coverTex = new THREE.CanvasTexture(coverCanvas);
    coverTex.colorSpace = THREE.SRGBColorSpace;
    const hinge = new THREE.Group();
    hinge.position.set(0, ch / 2, 0.03);
    group.add(hinge);
    const cover = new THREE.Mesh(new THREE.BoxGeometry(cw, ch, 0.025), [
      new THREE.MeshStandardMaterial({ color: 0x9c4426 }),
      new THREE.MeshStandardMaterial({ color: 0x9c4426 }),
      new THREE.MeshStandardMaterial({ color: 0x9c4426 }),
      new THREE.MeshStandardMaterial({ color: 0x9c4426 }),
      new THREE.MeshStandardMaterial({ map: coverTex, roughness: 0.85 }),
      new THREE.MeshStandardMaterial({ color: 0xf1e3c8, roughness: 0.95 }),
    ]);
    cover.position.set(0, -ch / 2, 0);
    cover.castShadow = true;
    hinge.add(cover);

    // soft shadow on the "table"
    const ground = new THREE.Mesh(new THREE.PlaneGeometry(10, 10), new THREE.ShadowMaterial({ opacity: 0.18 }));
    ground.position.z = -0.12;
    ground.receiveShadow = true;
    scene.add(ground);

    let coverLang: Lang | null = null;
    let openAmt = propsRef.current.open ? 1 : 0;
    let lastPageKey = "";
    let pointerX = 0;
    let pointerY = 0;
    const onPointer = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      pointerX = ((e.clientX - r.left) / r.width - 0.5) * 2;
      pointerY = ((e.clientY - r.top) / r.height - 0.5) * 2;
    };
    el.addEventListener("pointermove", onPointer);

    const resize = () => {
      const w = el.clientWidth;
      const h = el.clientHeight;
      renderer.setSize(w, h, false);
      renderer.domElement.style.width = "100%";
      renderer.domElement.style.height = "100%";
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    };
    // distance that fits a w×h rectangle in view
    const fitDist = (fw: number, fh: number) => {
      const t = Math.tan((camera.fov * Math.PI) / 360);
      return Math.max(fh / 2 / t, fw / 2 / t / camera.aspect);
    };
    const ro = new ResizeObserver(resize);
    ro.observe(el);
    resize();

    let raf = 0;
    let last = performance.now();
    let fontsReady = false;
    document.fonts?.ready.then(() => {
      fontsReady = true;
      coverLang = null;
      lastPageKey = "";
    });

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const p = propsRef.current;
      const pn = pen.current;

      if (coverLang !== p.lang || (!fontsReady && now % 1000 < 20)) {
        drawCover(cctx, p.lang);
        coverTex.needsUpdate = true;
        coverLang = p.lang;
      }

      // write: ~26 characters a second per field, one field at a time
      let writing = false;
      for (const f of FIELDS) {
        const full = pn.text[f.key] ?? "";
        const prog = pn.progress[f.key] ?? 0;
        if (prog < full.length) {
          pn.progress[f.key] = Math.min(full.length, prog + dt * 26);
          writing = true;
          break;
        }
      }
      if (p.signs && !writing && pn.stamp < 1) pn.stamp = Math.min(1, pn.stamp + dt * 2.2);

      const key = JSON.stringify([pn.progress, p.active, p.states, p.lang, p.title, p.subtitle, Math.round(pn.stamp * 30), writing ? Math.round(now / 40) : 0]);
      if (key !== lastPageKey) {
        drawPage(pctx, p, pn, now / 1000);
        pageTex.needsUpdate = true;
        lastPageKey = key;
      }

      const target = p.open ? 1 : 0;
      openAmt += (target - openAmt) * Math.min(1, dt * 3.2);
      hinge.rotation.x = -easeInOut(Math.max(0, Math.min(1, openAmt))) * Math.PI * 0.96;
      const s = now / 1000;
      const o = Math.max(0, Math.min(1, openAmt));
      group.rotation.y = (Math.sin(s * 0.6) * 0.05 + pointerX * 0.1) * (1 - 0.6 * o);
      group.rotation.x = -0.06 * (1 - o) + Math.sin(s * 0.8) * 0.015 - pointerY * 0.04 * (1 - 0.6 * o);
      group.position.y = Math.sin(s * 1.1) * 0.012 * (1 - o);
      // closed: show the whole card; open: zoom in so the page is readable
      const closedZ = fitDist(cw * 1.25, ch * 1.2);
      const openZ = fitDist(cw * 1.04, ch * 1.03);
      camera.position.z = closedZ + (openZ - closedZ) * easeInOut(o);
      camera.position.y = 0;
      camera.lookAt(0, 0, 0);

      renderer.render(scene, camera);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      el.removeEventListener("pointermove", onPointer);
      renderer.dispose();
      pageTex.dispose();
      coverTex.dispose();
      scene.traverse((o) => {
        const m = o as THREE.Mesh;
        if (m.geometry) m.geometry.dispose();
        const mat = m.material as THREE.Material | THREE.Material[] | undefined;
        if (Array.isArray(mat)) mat.forEach((x) => x.dispose());
        else mat?.dispose();
      });
      el.removeChild(renderer.domElement);
    };
  }, []);

  return <div ref={host} className="relative w-full touch-none select-none" style={{ height: props.height ?? 460 }} aria-label="3D visit card" role="img" />;
}

