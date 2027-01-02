"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import { useAlto } from "./AltoContext";

/* ------------------------------------------------------------------
   Alto's Adventure — Curated Palettes (Midnight Navy, ZERO Teal)
   Scene A (Upper Alpine World): Twilight -> Full Starlit Midnight by #work
   Scene B (Frozen Lake World): Upper 60% winds/fog/mist, Lower 40% frozen lake
            + ice hole, fishing rod with line in hole, bucket & camp chair,
            smoothly dissolving into #efeae3 Morning Mist at #photography.
------------------------------------------------------------------- */
const PALETTES = {
  twilight: {
    zenith: "#071026",
    mid: "#1d3369",
    horizon: "#b5746e",
    nadir: "#060e20",
    sunGlow: "#f5bd82",
    sunDisc: "#ffebd1",
    sunGlowAmt: 0.78,
    sunPos: [22, 26.2, -108],
    cloud: "#5c6591",
    cloudRim: "#e8a58c",
    stars: 0.72,
    birds: 0.95,
    fog: "#334170",
    ridges: ["#475687", "#303f6e", "#202f59", "#152245", "#0c1630", "#040815"],
    ridgeRim: ["#dfa197", "#a8a1cf", "#788cc2", "#55699e", "#3a4b78", "#1d2845"],
    pine: ["#131e3b", "#091124"],
    snowTint: "#e6ebf7",
  },
  bluehour: {
    zenith: "#050b1f",
    mid: "#12234d",
    horizon: "#3e5285",
    nadir: "#040917",
    sunGlow: "#d8c4b0",
    sunDisc: "#f2f5fc",
    sunGlowAmt: 0.5,
    sunPos: [20, 27.5, -108],
    cloud: "#2a3b69",
    cloudRim: "#788bb8",
    stars: 0.9,
    birds: 0.25,
    fog: "#1d2c57",
    ridges: ["#314473", "#21325c", "#162447", "#0f1a38", "#0a1228", "#040815"],
    ridgeRim: ["#9fb3de", "#788ec2", "#576da1", "#3e5282", "#29395e", "#17223d"],
    pine: ["#0e1833", "#070e20"],
    snowTint: "#dfe7f7",
  },
  midnight: {
    zenith: "#030715",
    mid: "#0a1636",
    horizon: "#223666",
    nadir: "#040815",
    sunGlow: "#b8c8ef",
    sunDisc: "#f7f9ff",
    sunGlowAmt: 0.48,
    sunPos: [18, 28.5, -108],
    cloud: "#1b2a52",
    cloudRim: "#5c72a6",
    stars: 1.0,
    birds: 0.0,
    fog: "#142245",
    ridges: ["#223561", "#17264a", "#101c3b", "#0b142c", "#070e21", "#040815"],
    ridgeRim: ["#9eb3de", "#778ec2", "#566c9e", "#3c4f7a", "#263557", "#15203a"],
    pine: ["#0a1228", "#050a18"],
    snowTint: "#dae3f7",
  },
};

function hash1(n) {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453123;
  return s - Math.floor(s);
}

function ridgeHeight(x, layerIdx) {
  const t = x * 0.025;
  if (layerIdx === 0) {
    const peak1 = Math.exp(-Math.pow((x + 18) / 18, 2)) * 12;
    const peak2 = Math.exp(-Math.pow((x - 16) / 22, 2)) * 14.5;
    const peak3 = Math.exp(-Math.pow((x - 58) / 24, 2)) * 13;
    return (
      4.5 +
      peak1 +
      peak2 +
      peak3 +
      Math.abs(Math.sin(t * 1.4 + 0.5)) * 4.5 +
      Math.sin(t * 3.1 + 1.0) * 1.8
    );
  }
  if (layerIdx === 1) {
    return (
      1.8 +
      (1 - Math.abs(Math.sin(t * 1.15 + 1.2))) * 6.8 +
      Math.sin(t * 2.2 + 0.4) * 2.2 +
      Math.cos(t * 4.6 + 2.0) * 0.9
    );
  }
  if (layerIdx === 2) {
    return (
      -0.8 +
      Math.sin(t * 0.95 + 2.4) * 3.2 +
      Math.sin(t * 1.9 + 0.7) * 1.8 +
      Math.cos(t * 3.5) * 0.7
    );
  }
  if (layerIdx === 3) {
    return (
      -2.2 +
      Math.sin(t * 1.0 + 0.6) * 2.1 +
      Math.cos(t * 2.0 - 0.8) * 1.1 -
      x * 0.014
    );
  }
  if (layerIdx === 4) {
    const slope =
      -2.2 +
      Math.sin(t * 1.1 - 0.8) * 1.65 +
      Math.cos(t * 2.15 + 0.6) * 0.6 -
      x * 0.012;
    const chaletPlateau = Math.exp(-Math.pow((x - 9.2) / 6.2, 2)) * 2.45;
    return slope + chaletPlateau;
  }
  return -5.2 + Math.sin(t * 1.3 + 1.4) * 1.15 + Math.cos(t * 2.4 - 0.4) * 0.4;
}

function createRidgeMesh(layerIdx, zPos, xMin, xMax, segments, depthSpan, uniforms) {
  const cols = segments + 1;
  const positions = new Float32Array(cols * 3 * 3);
  const rimFactor = new Float32Array(cols * 3);
  const uvs = new Float32Array(cols * 3 * 2);
  const indices = [];

  for (let i = 0; i < cols; i++) {
    const u = i / segments;
    const x = xMin + (xMax - xMin) * u;
    const hCrest = ridgeHeight(x, layerIdx);
    const hFront = hCrest - (layerIdx === 0 ? 7.5 : 3.8 + (5 - layerIdx) * 0.55);
    const hBottom = -30;

    const i0 = i * 3;
    positions[i0 * 3] = x;
    positions[i0 * 3 + 1] = hCrest;
    positions[i0 * 3 + 2] = zPos - depthSpan * 0.35;
    rimFactor[i0] = 1.0;
    uvs[i0 * 2] = u;
    uvs[i0 * 2 + 1] = 1.0;

    const i1 = i * 3 + 1;
    const shoulder =
      Math.sin(x * 0.14 + layerIdx * 1.7) * 0.55 +
      Math.cos(x * 0.07 + layerIdx) * 0.4;
    positions[i1 * 3] = x;
    positions[i1 * 3 + 1] = hFront + shoulder;
    positions[i1 * 3 + 2] = zPos + depthSpan * 0.42;
    rimFactor[i1] = 0.25;
    uvs[i1 * 2] = u;
    uvs[i1 * 2 + 1] = 0.62;

    const i2 = i * 3 + 2;
    positions[i2 * 3] = x;
    positions[i2 * 3 + 1] = hBottom;
    positions[i2 * 3 + 2] = zPos + depthSpan * 0.9;
    rimFactor[i2] = 0.0;
    uvs[i2 * 2] = u;
    uvs[i2 * 2 + 1] = 0.0;
  }

  for (let i = 0; i < segments; i++) {
    const a = i * 3;
    const b = (i + 1) * 3;
    indices.push(a, a + 1, b);
    indices.push(b, a + 1, b + 1);
    indices.push(a + 1, a + 2, b + 1);
    indices.push(b + 1, a + 2, b + 2);
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  geo.setAttribute("aRim", new THREE.BufferAttribute(rimFactor, 1));
  geo.setAttribute("uv", new THREE.BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();

  const mat = new THREE.ShaderMaterial({
    uniforms: {
      uBaseColor: uniforms.uBaseColor,
      uRimColor: uniforms.uRimColor,
      uFogColor: uniforms.uFogColor,
      uSunDir: uniforms.uSunDir,
      uFogAmt: { value: Math.max(0.1, 0.56 - layerIdx * 0.088) },
      uBottomEdge: { value: layerIdx === 5 ? 1.0 : 0.0 },
    },
    vertexShader: /* glsl */ `
      attribute float aRim;
      varying vec3 vNormal;
      varying float vRim;
      varying float vUvY;
      void main() {
        vRim = aRim;
        vUvY = uv.y;
        vNormal = normalize(mat3(modelMatrix) * normal);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform vec3 uBaseColor;
      uniform vec3 uRimColor;
      uniform vec3 uFogColor;
      uniform vec3 uSunDir;
      uniform float uFogAmt;
      uniform float uBottomEdge;
      varying vec3 vNormal;
      varying float vRim;
      varying float vUvY;

      void main() {
        float ndl = max(dot(normalize(vNormal), normalize(uSunDir)), 0.0);
        float slopeLight = smoothstep(0.1, 0.85, ndl) * (0.25 + 0.4 * vRim);
        float crestLine = smoothstep(0.88, 1.0, vUvY) * (0.48 + 0.52 * ndl);
        vec3 col = mix(uBaseColor * 0.84, uBaseColor * 1.15, smoothstep(0.0, 0.86, vUvY));
        col = mix(col, uRimColor, slopeLight * 0.62 + crestLine * 0.78);

        float mistBand = (1.0 - smoothstep(0.2, 0.94, vUvY)) * uFogAmt;
        col = mix(col, uFogColor, mistBand * 0.65);

        // Ensure lowest foreground edge settles cleanly to #040815 to weld seamlessly to Frozen Lake sky!
        if (uBottomEdge > 0.5) {
          col = mix(vec3(0.016, 0.031, 0.082), col, smoothstep(0.32, 0.72, vUvY));
        }

        float dither = (fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - 0.5) * 0.006;
        gl_FragColor = vec4(col + dither, 1.0);
      }
    `,
    side: THREE.DoubleSide,
  });

  const mesh = new THREE.Mesh(geo, mat);
  mesh.frustumCulled = false;
  return mesh;
}

function createPineGeometry() {
  const parts = [];
  const tiers = [
    { r: 0.66, h: 1.75, y: 1.15 },
    { r: 0.52, h: 1.55, y: 1.95 },
    { r: 0.37, h: 1.35, y: 2.65 },
  ];
  for (const t of tiers) {
    const c = new THREE.ConeGeometry(t.r, t.h, 6, 1);
    c.translate(0, t.y, 0);
    parts.push(c);
  }
  const trunk = new THREE.CylinderGeometry(0.09, 0.13, 0.75, 5);
  trunk.translate(0, 0.38, 0);
  parts.push(trunk);

  let totalVerts = 0;
  let totalIdx = 0;
  for (const g of parts) {
    totalVerts += g.attributes.position.count;
    totalIdx += g.index ? g.index.count : 0;
  }

  const pos = new Float32Array(totalVerts * 3);
  const norm = new Float32Array(totalVerts * 3);
  const idx = new Uint32Array(totalIdx);
  let vOff = 0;
  let iOff = 0;
  for (const g of parts) {
    pos.set(g.attributes.position.array, vOff * 3);
    norm.set(g.attributes.normal.array, vOff * 3);
    const gi = g.index.array;
    for (let k = 0; k < gi.length; k++) idx[iOff + k] = gi[k] + vOff;
    vOff += g.attributes.position.count;
    iOff += gi.length;
    g.dispose();
  }

  const merged = new THREE.BufferGeometry();
  merged.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  merged.setAttribute("normal", new THREE.BufferAttribute(norm, 3));
  merged.setIndex(new THREE.BufferAttribute(idx, 1));
  return merged;
}

function lerpPalette(a, b, t, out) {
  const c = (hex) => new THREE.Color(hex);
  const lc = (k) => out[k].copy(c(a[k])).lerp(c(b[k]), t);
  lc("zenith");
  lc("mid");
  lc("horizon");
  lc("nadir");
  lc("sunGlow");
  lc("sunDisc");
  lc("cloud");
  lc("cloudRim");
  lc("fog");
  lc("snowTint");
  out.sunGlowAmt = THREE.MathUtils.lerp(a.sunGlowAmt, b.sunGlowAmt, t);
  out.stars = THREE.MathUtils.lerp(a.stars, b.stars, t);
  out.birds = THREE.MathUtils.lerp(a.birds, b.birds, t);
  out.sunPos.set(
    THREE.MathUtils.lerp(a.sunPos[0], b.sunPos[0], t),
    THREE.MathUtils.lerp(a.sunPos[1], b.sunPos[1], t),
    THREE.MathUtils.lerp(a.sunPos[2], b.sunPos[2], t)
  );
  for (let i = 0; i < 6; i++) {
    out.ridges[i].copy(c(a.ridges[i])).lerp(c(b.ridges[i]), t);
    out.ridgeRim[i].copy(c(a.ridgeRim[i])).lerp(c(b.ridgeRim[i]), t);
  }
  for (let i = 0; i < 2; i++) {
    out.pine[i].copy(c(a.pine[i])).lerp(c(b.pine[i]), t);
  }
}

/* Measure real DOM section scroll positions against a stable viewport height */
function computeSectionMarks(viewportH = window.innerHeight) {
  const maxScroll = Math.max(
    document.documentElement.scrollHeight - viewportH,
    1
  );
  const topOf = (id, fallback) => {
    const el = document.getElementById(id);
    if (!el) return fallback;
    return Math.min(Math.max((el.getBoundingClientRect().top + window.scrollY) / maxScroll, 0), 1);
  };
  const workTop = topOf("work", 0.16);
  const capTop = topOf("capabilities", 0.48);
  const aboutTop = topOf("about", 0.64);
  const photoTop = topOf("photography", 0.78);
  return {
    nightEnd: Math.max(0.09, workTop * 0.92),
    scrollPastStart: Math.max(workTop + 0.08, capTop - 0.22),
    scrollPastEnd: Math.min(aboutTop - 0.02, capTop + 0.08),
    // Keep Frozen Lake crisp & visible across the expanded About -> Plate 00 window,
    // melting softly into #efeae3 only near the very end approaching Plate 00.
    frostStart: Math.max(aboutTop + 0.06, photoTop - 0.10),
    photoStart: photoTop,
  };
}

export default function AltoScene3D() {
  const backdropRef = useRef(null);
  const mtnWrapRef = useRef(null);
  const lakeWrapRef = useRef(null);
  const mtnMountRef = useRef(null);
  const lakeMountRef = useRef(null);
  const mistOverlayRef = useRef(null);
  const { setSceneReady } = useAlto();

  useEffect(() => {
    const backdrop = backdropRef.current;
    const mtnMount = mtnMountRef.current;
    const lakeMount = lakeMountRef.current;
    if (!backdrop || !mtnMount || !lakeMount) return;

    // Measure the 100lvh backdrop element instead of window.innerHeight so the
    // canvas stays full-screen and never stretches or jumps with mobile chrome.
    const getSize = () => ({
      w: Math.max(backdrop.clientWidth || window.innerWidth, 1),
      h: Math.max(backdrop.clientHeight || window.innerHeight, 1),
    });
    const { w, h } = getSize();
    let lastW = w;
    let lastH = h;
    const isCoarsePointer = () =>
      window.matchMedia?.("(pointer: coarse)")?.matches ?? false;
    const dpr = Math.min(window.devicePixelRatio || 1, 1.75);

    let mtnRenderer;
    let lakeRenderer;
    try {
      mtnRenderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
      lakeRenderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
    } catch {
      return;
    }

    const setupRenderer = (r, host) => {
      r.setPixelRatio(dpr);
      r.setSize(w, h);
      r.toneMapping = THREE.AgXToneMapping;
      r.toneMappingExposure = 1.08;
      r.domElement.style.cssText = "display:block;width:100%;height:100%;position:absolute;inset:0;";
      host.appendChild(r.domElement);
    };
    setupRenderer(mtnRenderer, mtnMount);
    setupRenderer(lakeRenderer, lakeMount);

    /* Shared soft radial textures */
    const makeRadialTex = (stops, size = 256) => {
      const c = document.createElement("canvas");
      c.width = size;
      c.height = size;
      const ctx = c.getContext("2d");
      const g = ctx.createRadialGradient(size / 2, size / 2, 2, size / 2, size / 2, size / 2);
      stops.forEach(([pos, col]) => g.addColorStop(pos, col));
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, size, size);
      return new THREE.CanvasTexture(c);
    };

    const haloTex = makeRadialTex([
      [0.0, "rgba(255, 244, 224, 0.86)"],
      [0.26, "rgba(255, 225, 190, 0.32)"],
      [0.62, "rgba(205, 190, 215, 0.08)"],
      [1.0, "rgba(0, 0, 0, 0)"],
    ]);
    const smokeTex = makeRadialTex(
      [
        [0.0, "rgba(218, 226, 242, 0.42)"],
        [0.52, "rgba(176, 188, 214, 0.14)"],
        [1.0, "rgba(176, 188, 214, 0)"],
      ],
      128
    );
    const contactTex = makeRadialTex(
      [
        [0.0, "rgba(5, 9, 20, 0.58)"],
        [0.55, "rgba(5, 9, 20, 0.22)"],
        [1.0, "rgba(5, 9, 20, 0)"],
      ],
      128
    );

    /* ================================================================
       SCENE A — UPPER ALPINE WORLD (Stars, Moon, Clouds, Mountains,
                  Slow-Swaying Pines, Nordic Chalet & Campfire)
    ================================================================ */
    const mtnScene = new THREE.Scene();
    const mtnCam = new THREE.PerspectiveCamera(34, w / h, 0.5, 340);
    const isNarrowInit = w / h < 0.85;
    mtnCam.position.set(isNarrowInit ? 6.5 : 0, 8.2, isNarrowInit ? 38 : 28);
    mtnCam.lookAt(isNarrowInit ? 8.0 : 2.2, isNarrowInit ? 7.0 : 7.6, -26);

    const live = {
      zenith: new THREE.Color(PALETTES.twilight.zenith),
      mid: new THREE.Color(PALETTES.twilight.mid),
      horizon: new THREE.Color(PALETTES.twilight.horizon),
      nadir: new THREE.Color(PALETTES.twilight.nadir),
      sunGlow: new THREE.Color(PALETTES.twilight.sunGlow),
      sunDisc: new THREE.Color(PALETTES.twilight.sunDisc),
      cloud: new THREE.Color(PALETTES.twilight.cloud),
      cloudRim: new THREE.Color(PALETTES.twilight.cloudRim),
      fog: new THREE.Color(PALETTES.twilight.fog),
      snowTint: new THREE.Color(PALETTES.twilight.snowTint),
      sunGlowAmt: PALETTES.twilight.sunGlowAmt,
      stars: PALETTES.twilight.stars,
      birds: PALETTES.twilight.birds,
      sunPos: new THREE.Vector3(...PALETTES.twilight.sunPos),
      ridges: PALETTES.twilight.ridges.map((hx) => new THREE.Color(hx)),
      ridgeRim: PALETTES.twilight.ridgeRim.map((hx) => new THREE.Color(hx)),
      pine: PALETTES.twilight.pine.map((hx) => new THREE.Color(hx)),
    };
    const sunDir = new THREE.Vector3(0.24, 0.24, -1).normalize();

    // Sky dome
    const skyUniforms = {
      uZenith: { value: live.zenith.clone() },
      uMid: { value: live.mid.clone() },
      uHorizon: { value: live.horizon.clone() },
      uNadir: { value: live.nadir.clone() },
      uSunGlow: { value: live.sunGlow.clone() },
      uSunDir: { value: sunDir.clone() },
      uSunGlowAmt: { value: live.sunGlowAmt },
    };
    const skyMat = new THREE.ShaderMaterial({
      uniforms: skyUniforms,
      side: THREE.BackSide,
      depthWrite: false,
      vertexShader: /* glsl */ `
        varying vec3 vDir;
        void main() {
          vDir = normalize(position);
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: /* glsl */ `
        uniform vec3 uZenith;
        uniform vec3 uMid;
        uniform vec3 uHorizon;
        uniform vec3 uNadir;
        uniform vec3 uSunGlow;
        uniform vec3 uSunDir;
        uniform float uSunGlowAmt;
        varying vec3 vDir;
        void main() {
          float y = vDir.y;
          vec3 col;
          if (y >= -0.05) {
            col = mix(uHorizon, uMid, smoothstep(-0.05, 0.10, y));
            col = mix(col, uZenith, smoothstep(0.05, 0.32, y));
          } else {
            col = mix(uHorizon, uNadir, smoothstep(-0.05, -0.28, y));
          }
          float sunDot = max(dot(normalize(vDir), normalize(uSunDir)), 0.0);
          float halo = pow(sunDot, 7.0) * 0.42 + pow(sunDot, 26.0) * 0.58;
          col += uSunGlow * halo * uSunGlowAmt;
          float dither = (fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - 0.5) * 0.008;
          gl_FragColor = vec4(col + dither, 1.0);
        }
      `,
    });
    const skyDome = new THREE.Mesh(new THREE.SphereGeometry(260, 32, 24), skyMat);
    skyDome.position.copy(mtnCam.position);
    mtnScene.add(skyDome);

    // Moon / Sun Disc + halo
    const celestialGroup = new THREE.Group();
    const discMat = new THREE.MeshBasicMaterial({
      color: live.sunDisc.clone(),
      transparent: true,
      opacity: 1,
      fog: false,
      depthWrite: false,
    });
    celestialGroup.add(new THREE.Mesh(new THREE.CircleGeometry(4.4, 48), discMat));
    const haloMat = new THREE.SpriteMaterial({
      map: haloTex,
      color: live.sunGlow.clone(),
      transparent: true,
      opacity: 0.85,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const haloSprite = new THREE.Sprite(haloMat);
    haloSprite.scale.set(46, 46, 1);
    haloSprite.position.z = -1;
    celestialGroup.add(haloSprite);
    mtnScene.add(celestialGroup);

    // Twinkling stars
    const starCount = 560;
    const starPos = new Float32Array(starCount * 3);
    const starSize = new Float32Array(starCount);
    const starPhase = new Float32Array(starCount);
    const starTint = new Float32Array(starCount);
    for (let i = 0; i < starCount; i++) {
      starPos[i * 3] = (hash1(i * 3.1) - 0.42) * 240;
      starPos[i * 3 + 1] = 10 + hash1(i * 5.7) * 58;
      starPos[i * 3 + 2] = -104 - hash1(i * 7.3) * 42;
      starSize[i] = 1.9 + Math.pow(hash1(i * 11.1), 2.3) * 4.5;
      starPhase[i] = hash1(i * 13.7) * Math.PI * 2;
      starTint[i] = hash1(i * 19.3);
    }
    const starGeo = new THREE.BufferGeometry();
    starGeo.setAttribute("position", new THREE.BufferAttribute(starPos, 3));
    starGeo.setAttribute("aSize", new THREE.BufferAttribute(starSize, 1));
    starGeo.setAttribute("aPhase", new THREE.BufferAttribute(starPhase, 1));
    starGeo.setAttribute("aTint", new THREE.BufferAttribute(starTint, 1));
    const starMat = new THREE.ShaderMaterial({
      uniforms: { uTime: { value: 0 }, uOpacity: { value: live.stars }, uPR: { value: dpr } },
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      vertexShader: /* glsl */ `
        attribute float aSize;
        attribute float aPhase;
        attribute float aTint;
        uniform float uTime;
        uniform float uPR;
        varying float vTwinkle;
        varying float vTint;
        void main() {
          vTwinkle = 0.52 + 0.48 * sin(uTime * 1.15 + aPhase);
          vTint = aTint;
          vec4 mv = modelViewMatrix * vec4(position, 1.0);
          gl_PointSize = aSize * uPR * (0.85 + 0.28 * vTwinkle);
          gl_Position = projectionMatrix * mv;
        }
      `,
      fragmentShader: /* glsl */ `
        uniform float uOpacity;
        varying float vTwinkle;
        varying float vTint;
        void main() {
          float d = length(gl_PointCoord - 0.5);
          if (d > 0.5) discard;
          float alpha = smoothstep(0.5, 0.04, d) * vTwinkle * uOpacity;
          vec3 col = mix(vec3(0.86, 0.90, 1.0), vec3(1.0, 0.92, 0.80), vTint);
          gl_FragColor = vec4(col, alpha);
        }
      `,
    });
    mtnScene.add(new THREE.Points(starGeo, starMat));

    // Shooting stars
    const shootingStars = [0, 1].map((idx) => {
      const sGeo = new THREE.PlaneGeometry(16, 0.26);
      const sMat = new THREE.ShaderMaterial({
        uniforms: { uOpacity: { value: 0 } },
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        vertexShader: /* glsl */ `
          varying vec2 vUv;
          void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }
        `,
        fragmentShader: /* glsl */ `
          uniform float uOpacity;
          varying vec2 vUv;
          void main() {
            float tail = smoothstep(0.0, 0.96, vUv.x);
            float core = smoothstep(0.5, 0.0, abs(vUv.y - 0.5));
            gl_FragColor = vec4(vec3(1.0, 0.95, 0.84), tail * core * uOpacity);
          }
        `,
      });
      const m = new THREE.Mesh(sGeo, sMat);
      m.rotation.z = -0.34;
      m.position.set(0, 34, -104);
      mtnScene.add(m);
      return { mesh: m, mat: sMat, timer: 3.5 + idx * 8.0, active: false, progress: 0, startX: 0, startY: 0 };
    });

    // Cloud ribbons
    const cloudMat = new THREE.ShaderMaterial({
      uniforms: { uColor: { value: live.cloud.clone() }, uRim: { value: live.cloudRim.clone() } },
      transparent: true,
      depthWrite: false,
      vertexShader: /* glsl */ `
        varying vec2 vUv;
        void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }
      `,
      fragmentShader: /* glsl */ `
        uniform vec3 uColor;
        uniform vec3 uRim;
        varying vec2 vUv;
        void main() {
          float dx = (vUv.x - 0.5) * 2.0;
          float dy = (vUv.y - 0.5) * 2.0;
          float shape = 1.0 - smoothstep(0.38, 1.0, dx * dx * 0.9 + dy * dy * 1.55);
          vec3 col = mix(uRim, uColor, smoothstep(0.08, 0.82, vUv.y));
          gl_FragColor = vec4(col, shape * 0.42);
        }
      `,
    });
    const clouds = [];
    for (let i = 0; i < 11; i++) {
      const cm = new THREE.Mesh(new THREE.PlaneGeometry(22 + hash1(i * 4.2) * 32, 2.0 + hash1(i * 6.9) * 2.6), cloudMat);
      cm.position.set(-72 + i * 23 + hash1(i * 2.1) * 10, 14 + hash1(i * 8.3) * 18, -96 + (i % 3) * 9);
      mtnScene.add(cm);
      clouds.push({ mesh: cm, speed: 0.35 + hash1(i * 3.8) * 0.45 });
    }

    // 6 Mountain Ridges
    const ridgeConfigs = [
      { z: -98, span: 16, segs: 120 },
      { z: -72, span: 14, segs: 110 },
      { z: -48, span: 11, segs: 100 },
      { z: -26, span: 8, segs: 96 },
      { z: -9, span: 5.5, segs: 96 },
      { z: 5, span: 3.5, segs: 70 },
    ];
    const ridgeUniformsList = [];
    ridgeConfigs.forEach((cfg, i) => {
      const u = {
        uBaseColor: { value: live.ridges[i].clone() },
        uRimColor: { value: live.ridgeRim[i].clone() },
        uFogColor: { value: live.fog.clone() },
        uSunDir: { value: sunDir.clone() },
      };
      ridgeUniformsList.push(u);
      mtnScene.add(createRidgeMesh(i, cfg.z, -110, 140, cfg.segs, cfg.span, u));
    });

    /* Instanced Pine Forests WITH OVERDAMPED, HEAVY, SLOW REAL-TREE SWAY!
       Each individual tree integrates its own sway angle with high inertia
       and critically damped settling — fast cursor whips ONLY impart a tiny
       capped gentle push, NEVER a snappy spring whip! */
    const createPineMaterial = (color, rimColor) =>
      new THREE.ShaderMaterial({
        uniforms: {
          uColor: { value: color.clone() },
          uRimColor: { value: rimColor.clone() },
          uSunDir: { value: sunDir.clone() },
        },
        vertexShader: /* glsl */ `
          attribute float aTreeSway;
          varying vec3 vNormal;
          varying float vLocalY;
          void main() {
            vLocalY = position.y;
            vec3 localPos = position;
            // Bend upper crown gracefully while trunk stays planted firmly in snow
            float heightFlex = pow(smoothstep(0.25, 3.2, localPos.y), 1.25);
            localPos.x += aTreeSway * heightFlex;
            vNormal = normalize(mat3(modelMatrix) * mat3(instanceMatrix) * normal);
            gl_Position = projectionMatrix * viewMatrix * modelMatrix * instanceMatrix * vec4(localPos, 1.0);
          }
        `,
        fragmentShader: /* glsl */ `
          uniform vec3 uColor;
          uniform vec3 uRimColor;
          uniform vec3 uSunDir;
          varying vec3 vNormal;
          varying float vLocalY;
          void main() {
            float ndl = max(dot(normalize(vNormal), normalize(uSunDir)), 0.0);
            float rim = smoothstep(0.32, 0.95, ndl) * smoothstep(0.7, 3.2, vLocalY);
            gl_FragColor = vec4(mix(uColor, uRimColor, rim * 0.45), 1.0);
          }
        `,
      });

    const buildPineForest = (count, placeFn, color, rimColor) => {
      const geo = createPineGeometry();
      const mat = createPineMaterial(color, rimColor);
      const dummy = new THREE.Object3D();
      const anchors = [];
      const mats = [];

      for (let i = 0; i < count; i++) {
        const res = placeFn(i);
        if (!res) continue;
        dummy.position.set(res.x, res.y, res.z);
        dummy.rotation.set(0, res.ry, res.rz);
        dummy.scale.set(res.sx, res.sy, res.sz);
        dummy.updateMatrix();
        mats.push(dummy.matrix.clone());
        anchors.push(new THREE.Vector3(res.x, res.y + 2.0 * res.sy, res.z));
      }

      const n = mats.length;
      const swayArr = new Float32Array(n);
      const swayTarget = new Float32Array(n);
      const swayHold = new Float32Array(n);
      const swayAttr = new THREE.InstancedBufferAttribute(swayArr, 1);
      swayAttr.setUsage(THREE.DynamicDrawUsage);
      geo.setAttribute("aTreeSway", swayAttr);

      const mesh = new THREE.InstancedMesh(geo, mat, n);
      for (let i = 0; i < n; i++) mesh.setMatrixAt(i, mats[i]);
      mesh.instanceMatrix.needsUpdate = true;
      mtnScene.add(mesh);

      return { mesh, mat, anchors, swayArr, swayTarget, swayHold, swayAttr, count: n };
    };

    const farForest = buildPineForest(
      128,
      (i) => {
        const px = -56 + i * 1.45 + (hash1(i * 4.7) - 0.5) * 1.2;
        if (hash1(i * 9.3) < 0.14) return null;
        const s = 0.65 + hash1(i * 6.1) * 0.78;
        return {
          x: px,
          y: ridgeHeight(px, 3) - 1.0,
          z: -26 - 1.4 + (hash1(i * 2.9) - 0.5) * 2.0,
          ry: hash1(i * 8.1) * Math.PI * 2,
          rz: (hash1(i * 3.3) - 0.5) * 0.04,
          sx: s * 0.85,
          sy: s * 1.08,
          sz: s * 0.85,
        };
      },
      live.pine[0],
      live.ridgeRim[3]
    );

    const nearForest = buildPineForest(
      72,
      (i) => {
        const px = -30 + i * 1.65 + (hash1(i * 5.3) - 0.5) * 1.2;
        if (px > 4.2 && px < 16.5) return null;
        if (px > -12 && px < -3 && hash1(i * 7.7) < 0.6) return null;
        const s = 0.72 + hash1(i * 3.9) * 0.86;
        return {
          x: px,
          y: ridgeHeight(px, 4) - 0.85,
          z: -9 - 1.3 + (hash1(i * 4.4) - 0.5) * 1.2,
          ry: hash1(i * 2.2) * Math.PI * 2,
          rz: (hash1(i * 5.9) - 0.5) * 0.05,
          sx: s * 0.88,
          sy: s * 1.12,
          sz: s * 0.88,
        };
      },
      live.pine[1],
      live.ridgeRim[4]
    );

    // Nordic Lookout Chalet + Authentic Campfire
    const chaletX = 9.2;
    const chaletY = ridgeHeight(chaletX, 4) - 0.45;
    const chaletZ = -10.2;

    const woodDarkMat = new THREE.MeshBasicMaterial({ color: "#0b1122" });
    const logMat = new THREE.MeshBasicMaterial({ color: "#2c1d18" });
    const stoneMat = new THREE.MeshBasicMaterial({ color: "#1c2438" });
    const windowGlowMat = new THREE.MeshBasicMaterial({ color: "#f8c67c" });
    const roofSnowMat = new THREE.MeshBasicMaterial({ color: "#c2cee6" });

    const cabin = new THREE.Group();
    cabin.position.set(chaletX, chaletY, chaletZ);
    const body = new THREE.Mesh(new THREE.BoxGeometry(3.4, 2.05, 2.5), woodDarkMat);
    body.position.y = 1.02;
    cabin.add(body);

    const gableShape = new THREE.Shape();
    gableShape.moveTo(-1.7, 0);
    gableShape.lineTo(1.7, 0);
    gableShape.lineTo(0, 1.55);
    gableShape.closePath();
    const gableGeo = new THREE.ExtrudeGeometry(gableShape, { depth: 2.5, bevelEnabled: false });
    gableGeo.translate(0, 2.04, -1.25);
    cabin.add(new THREE.Mesh(gableGeo, woodDarkMat));

    const roofAngle = Math.atan2(1.55, 1.7);
    const roofLen = Math.hypot(1.7, 1.55) + 0.55;
    const makeRoofSlope = (side) => {
      const g = new THREE.Group();
      const slab = new THREE.Mesh(new THREE.BoxGeometry(roofLen, 0.16, 3.05), woodDarkMat);
      const snow = new THREE.Mesh(new THREE.BoxGeometry(roofLen + 0.04, 0.12, 3.09), roofSnowMat);
      snow.position.y = 0.12;
      g.add(slab, snow);
      g.position.set(side * 0.92, 2.75, 0);
      g.rotation.z = -side * roofAngle;
      return g;
    };
    cabin.add(makeRoofSlope(-1), makeRoofSlope(1));

    const chimney = new THREE.Mesh(new THREE.BoxGeometry(0.42, 1.35, 0.42), woodDarkMat);
    chimney.position.set(-0.98, 3.15, -0.35);
    cabin.add(chimney);

    const addWindow = (wx, wy, ww, wh) => {
      const pane = new THREE.Mesh(new THREE.PlaneGeometry(ww, wh), windowGlowMat);
      pane.position.set(wx, wy, 1.27);
      const vBar = new THREE.Mesh(new THREE.PlaneGeometry(0.05, wh + 0.02), woodDarkMat);
      vBar.position.set(wx, wy, 1.28);
      const hBar = new THREE.Mesh(new THREE.PlaneGeometry(ww + 0.02, 0.05), woodDarkMat);
      hBar.position.set(wx, wy, 1.28);
      cabin.add(pane, vBar, hBar);
    };
    addWindow(-0.78, 1.15, 0.62, 0.72);
    addWindow(0.78, 1.15, 0.62, 0.72);
    addWindow(0, 2.52, 0.44, 0.48);

    const cabinHalo = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: haloTex,
        color: "#f2ac57",
        transparent: true,
        opacity: 0.48,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    );
    cabinHalo.position.set(0, 1.5, 1.65);
    cabinHalo.scale.set(10.5, 8.2, 1);
    cabin.add(cabinHalo);

    const smokeSprites = [];
    for (let i = 0; i < 8; i++) {
      const smMat = new THREE.SpriteMaterial({
        map: smokeTex,
        color: "#cbd4e8",
        transparent: true,
        opacity: 0.28,
        depthWrite: false,
      });
      const sp = new THREE.Sprite(smMat);
      sp.position.set(-0.98, 4.0 + i * 0.48, -0.35);
      cabin.add(sp);
      smokeSprites.push({ sprite: sp, mat: smMat, phase: i / 8 });
    }
    mtnScene.add(cabin);

    // Authentic Campfire (logs flat underneath flames — zero poking tip!)
    const fireGroup = new THREE.Group();
    const fireX = 12.6;
    const fireY = ridgeHeight(fireX, 4) - 0.12;
    const fireZ = -9.6;
    fireGroup.position.set(fireX, fireY, fireZ);

    for (let i = 0; i < 7; i++) {
      const ang = (i / 7) * Math.PI * 2;
      const stone = new THREE.Mesh(
        new THREE.DodecahedronGeometry(0.18 + hash1(i * 4.3) * 0.05, 0),
        stoneMat
      );
      stone.scale.set(1.25, 0.55, 1.0);
      stone.position.set(Math.cos(ang) * 0.52, 0.05, Math.sin(ang) * 0.36);
      stone.rotation.y = ang;
      fireGroup.add(stone);
    }

    const addLog = (rz, ry, yOff, len, zOff) => {
      const lg = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.085, len, 6), logMat);
      lg.position.set(0, yOff, zOff);
      lg.rotation.set(0, ry, rz);
      fireGroup.add(lg);
    };
    addLog(1.42, 0.18, 0.1, 1.18, -0.05);
    addLog(-1.42, -0.22, 0.12, 1.14, -0.06);
    addLog(1.48, 0.92, 0.08, 0.96, -0.14);

    const coalGlow = new THREE.Mesh(
      new THREE.SphereGeometry(0.28, 10, 8),
      new THREE.MeshBasicMaterial({ color: "#e56a2c" })
    );
    coalGlow.scale.set(1.4, 0.35, 1.0);
    coalGlow.position.set(0, 0.12, 0.02);
    fireGroup.add(coalGlow);

    const buildFlameTongue = (r, h, color, xOff, zOff) => {
      const fGeo = new THREE.ConeGeometry(r, h, 7);
      fGeo.translate(0, h * 0.5, 0);
      const m = new THREE.Mesh(fGeo, new THREE.MeshBasicMaterial({ color }));
      m.position.set(xOff, 0.16, zOff);
      fireGroup.add(m);
      return m;
    };
    const outerFlameL = buildFlameTongue(0.24, 0.78, "#de682e", -0.1, 0.04);
    const outerFlameR = buildFlameTongue(0.22, 0.7, "#e87c35", 0.11, 0.06);
    const mainFlame = buildFlameTongue(0.27, 0.98, "#f3a849", 0, 0.09);
    const coreFlame = buildFlameTongue(0.14, 0.56, "#ffe9bd", 0, 0.18);

    const groundGlow = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: haloTex,
        color: "#ef8e42",
        transparent: true,
        opacity: 0.58,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    );
    groundGlow.position.set(0, 0.32, 0.1);
    groundGlow.scale.set(5.4, 2.3, 1);
    fireGroup.add(groundGlow);

    const upperFireHalo = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: haloTex,
        color: "#f5b056",
        transparent: true,
        opacity: 0.44,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    );
    upperFireHalo.position.set(0, 0.78, 0.15);
    upperFireHalo.scale.set(3.4, 3.8, 1);
    fireGroup.add(upperFireHalo);

    const emberCount = 14;
    const emberPos = new Float32Array(emberCount * 3);
    const emberPhase = new Float32Array(emberCount);
    const emberSeed = new Float32Array(emberCount);
    for (let i = 0; i < emberCount; i++) {
      emberPhase[i] = hash1(i * 3.7);
      emberSeed[i] = hash1(i * 7.1) * Math.PI * 2;
    }
    const emberGeo = new THREE.BufferGeometry();
    emberGeo.setAttribute("position", new THREE.BufferAttribute(emberPos, 3));
    fireGroup.add(
      new THREE.Points(
        emberGeo,
        new THREE.PointsMaterial({
          color: "#ffd28a",
          size: 0.13,
          transparent: true,
          opacity: 0.9,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        })
      )
    );
    mtnScene.add(fireGroup);

    // Distant V-wing birds
    const birdsGroup = new THREE.Group();
    const birdMat = new THREE.LineBasicMaterial({ color: "#1b2645", transparent: true, opacity: 0.8 });
    const birds = [];
    for (let i = 0; i < 6; i++) {
      const bGeo = new THREE.BufferGeometry();
      bGeo.setAttribute("position", new THREE.BufferAttribute(new Float32Array([-0.68, 0.2, 0, 0, 0, 0, 0.68, 0.2, 0]), 3));
      const bLine = new THREE.Line(bGeo, birdMat);
      bLine.scale.setScalar(0.85 + (i % 3) * 0.22);
      birdsGroup.add(bLine);
      birds.push({ mesh: bLine, geo: bGeo, offsetX: i * 2.1 - 5, offsetY: Math.sin(i * 1.9) * 1.1, phase: i * 1.1 });
    }
    birdsGroup.position.set(-14, 15.5, -62);
    mtnScene.add(birdsGroup);

    // Mountain snowfall (localized mouse proximity only)
    const buildSnowSystem = (targetScene, count, yMin, yMax, baseColor) => {
      const pos = new Float32Array(count * 3);
      const sz = new Float32Array(count);
      const spd = new Float32Array(count);
      const drf = new Float32Array(count);
      const vx = new Float32Array(count);
      const vy = new Float32Array(count);
      for (let i = 0; i < count; i++) {
        pos[i * 3] = (hash1(i * 2.7) - 0.5) * 86;
        pos[i * 3 + 1] = yMin + hash1(i * 4.3) * (yMax - yMin);
        pos[i * 3 + 2] = -34 + hash1(i * 7.9) * 50;
        sz[i] = 2.4 + hash1(i * 9.1) * 4.6;
        spd[i] = 0.78 + hash1(i * 11.7) * 1.38;
        drf[i] = hash1(i * 13.3) * Math.PI * 2;
      }
      const geo = new THREE.BufferGeometry();
      geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
      geo.setAttribute("aSize", new THREE.BufferAttribute(sz, 1));
      const mat = new THREE.ShaderMaterial({
        uniforms: { uColor: { value: new THREE.Color(baseColor) }, uPR: { value: dpr } },
        transparent: true,
        depthWrite: false,
        vertexShader: /* glsl */ `
          attribute float aSize;
          uniform float uPR;
          varying float vAlpha;
          void main() {
            vec4 mv = modelViewMatrix * vec4(position, 1.0);
            float dist = -mv.z;
            vAlpha = smoothstep(56.0, 10.0, dist) * 0.76;
            gl_PointSize = clamp(aSize * uPR * (28.0 / max(dist, 6.0)), 1.8, 9.2);
            gl_Position = projectionMatrix * mv;
          }
        `,
        fragmentShader: /* glsl */ `
          uniform vec3 uColor;
          varying float vAlpha;
          void main() {
            float d = length(gl_PointCoord - 0.5);
            if (d > 0.5) discard;
            gl_FragColor = vec4(uColor, smoothstep(0.5, 0.08, d) * vAlpha);
          }
        `,
      });
      targetScene.add(new THREE.Points(geo, mat));
      return { geo, mat, pos, spd, drf, vx, vy, count, yMin, yMax };
    };

    const mtnSnow = buildSnowSystem(mtnScene, 420, -14, 30, "#e6ebf7");

    /* ================================================================
       SCENE B — FROZEN ALPINE LAKE & ICE-FISHING WORLD
       Upper 60%: Winds, drifting layered fog & cold mist/smoke
       Lower 40%: Frozen lake, ONE ice hole, ONE fishing rod hooked in snow
                  with taut line into the hole, ONE bucket & ONE camp chair
    ================================================================ */
    const lakeScene = new THREE.Scene();
    const lakeCam = new THREE.PerspectiveCamera(34, w / h, 0.5, 220);
    lakeCam.position.set(isNarrowInit ? 3.8 : 0, 4.4, isNarrowInit ? 24 : 20);
    lakeCam.lookAt(isNarrowInit ? 3.8 : 1.0, 0.8, -18);

    // Upper 60% sky gradient: top color EXACTLY #040815 matching bottom of Mountain World!
    const lakeSkyUniforms = {
      uMist: { value: 0 },
    };
    const lakeSkyMat = new THREE.ShaderMaterial({
      uniforms: lakeSkyUniforms,
      side: THREE.BackSide,
      depthWrite: false,
      vertexShader: /* glsl */ `
        varying vec3 vDir;
        void main() {
          vDir = normalize(position);
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: /* glsl */ `
        uniform float uMist;
        varying vec3 vDir;
        void main() {
          float y = vDir.y;
          vec3 topCol = vec3(0.016, 0.031, 0.082);     // #040815 exact weld seam!
          vec3 midCol = vec3(0.055, 0.098, 0.212);     // deep winter fog navy
          vec3 horCol = vec3(0.149, 0.208, 0.365);     // cold hazy blue-slate horizon
          vec3 col = mix(horCol, midCol, smoothstep(-0.02, 0.11, y));
          col = mix(col, topCol, smoothstep(0.08, 0.23, y));

          // Brighten gently into warm alabaster Morning Mist (#efeae3) approaching Photography
          col = mix(col, vec3(0.937, 0.918, 0.890), smoothstep(0.0, 1.0, uMist) * 0.98);
          float dither = (fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - 0.5) * 0.006;
          gl_FragColor = vec4(col + dither, 1.0);
        }
      `,
    });
    const lakeSky = new THREE.Mesh(new THREE.SphereGeometry(180, 32, 24), lakeSkyMat);
    lakeSky.position.copy(lakeCam.position);
    lakeScene.add(lakeSky);

    // Subtle distant fog-veiled horizon ridge silhouette behind the mist
    const farLakeRidgeMat = new THREE.MeshBasicMaterial({ color: "#0f1a36", transparent: true, opacity: 0.72 });
    const farRidgeShape = new THREE.Shape();
    farRidgeShape.moveTo(-110, -4);
    for (let x = -110; x <= 110; x += 4) {
      const rh = 1.6 + Math.sin(x * 0.045 + 0.8) * 2.4 + Math.cos(x * 0.09) * 1.1;
      farRidgeShape.lineTo(x, rh);
    }
    farRidgeShape.lineTo(110, -4);
    farRidgeShape.closePath();
    const farLakeRidge = new THREE.Mesh(new THREE.ShapeGeometry(farRidgeShape), farLakeRidgeMat);
    farLakeRidge.position.set(0, -1.2, -74);
    lakeScene.add(farLakeRidge);

    // Upper 60%: Delicate sweeping WIND RIBBONS
    const windRibbons = [];
    for (let i = 0; i < 11; i++) {
      const len = 14 + hash1(i * 3.9) * 18;
      const pts = [];
      const amp = 0.25 + hash1(i * 5.1) * 0.35;
      for (let k = 0; k <= 24; k++) {
        const t = k / 24;
        pts.push(new THREE.Vector3((t - 0.5) * len, Math.sin(t * Math.PI * 2 + i) * amp, 0));
      }
      const curve = new THREE.CatmullRomCurve3(pts);
      const wGeo = new THREE.TubeGeometry(curve, 24, 0.045 + (i % 3) * 0.015, 4, false);
      const wMat = new THREE.ShaderMaterial({
        uniforms: {
          uOpacity: { value: 0.24 + (i % 3) * 0.06 },
          uColor: { value: new THREE.Color("#9db0d9") },
        },
        transparent: true,
        depthWrite: false,
        vertexShader: /* glsl */ `
          varying vec2 vUv;
          void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }
        `,
        fragmentShader: /* glsl */ `
          uniform float uOpacity;
          uniform vec3 uColor;
          varying vec2 vUv;
          void main() {
            float fade = sin(vUv.x * 3.14159265);
            gl_FragColor = vec4(uColor, fade * fade * uOpacity);
          }
        `,
      });
      const wm = new THREE.Mesh(wGeo, wMat);
      const bx = -42 + hash1(i * 6.3) * 84;
      const by = 2.0 + hash1(i * 8.1) * 10.5;
      const bz = -36 + (i % 4) * 7;
      wm.position.set(bx, by, bz);
      lakeScene.add(wm);
      windRibbons.push({ mesh: wm, mat: wMat, speed: 3.6 + hash1(i * 2.4) * 3.8, baseY: by, phase: i * 1.4 });
    }

    // Upper 60%: Layered drifting FOG BANKS & rising COLD MIST/SMOKE
    const fogBanks = [];
    for (let i = 0; i < 12; i++) {
      const fMat = new THREE.SpriteMaterial({
        map: smokeTex,
        color: i % 2 === 0 ? "#687da8" : "#8ea0c9",
        transparent: true,
        opacity: 0.22 + hash1(i * 4.4) * 0.14,
        depthWrite: false,
      });
      const sp = new THREE.Sprite(fMat);
      const bx = -48 + i * 9 + hash1(i * 1.9) * 5;
      const by = 0.2 + hash1(i * 3.7) * 9.8;
      const bz = -44 + (i % 4) * 10;
      sp.position.set(bx, by, bz);
      sp.scale.set(28 + hash1(i * 5.2) * 20, 6.5 + hash1(i * 7.3) * 4.5, 1);
      lakeScene.add(sp);
      fogBanks.push({ sprite: sp, mat: fMat, speed: 0.65 + hash1(i * 2.8) * 0.85, baseOpacity: fMat.opacity });
    }

    // Lower 40%: Expansive Frozen Lake Surface (GLSL Ice + cracks + snowdrifts, ZERO teal!)
    const lakeY = -1.25;
    const lakeUniforms = {
      uTime: { value: 0 },
      uMist: { value: 0 },
    };
    const lakePlaneGeo = new THREE.PlaneGeometry(180, 110, 1, 1);
    lakePlaneGeo.rotateX(-Math.PI / 2);
    const lakePlaneMat = new THREE.ShaderMaterial({
      uniforms: lakeUniforms,
      vertexShader: /* glsl */ `
        varying vec2 vUv;
        varying vec3 vWorldPos;
        void main() {
          vUv = uv;
          vec4 wp = modelMatrix * vec4(position, 1.0);
          vWorldPos = wp.xyz;
          gl_Position = projectionMatrix * viewMatrix * wp;
        }
      `,
      fragmentShader: /* glsl */ `
        uniform float uTime;
        uniform float uMist;
        varying vec2 vUv;
        varying vec3 vWorldPos;

        float hash21(vec2 p) {
          p = fract(p * vec2(123.34, 456.21));
          p += dot(p, p + 45.32);
          return fract(p.x * p.y);
        }
        float noise(vec2 p) {
          vec2 i = floor(p);
          vec2 f = fract(p);
          f = f * f * (3.0 - 2.0 * f);
          return mix(
            mix(hash21(i), hash21(i + vec2(1.0, 0.0)), f.x),
            mix(hash21(i + vec2(0.0, 1.0)), hash21(i + vec2(1.0, 1.0)), f.x),
            f.y
          );
        }

        void main() {
          vec2 wp = vWorldPos.xz;
          float n1 = noise(wp * vec2(0.09, 0.24));
          float n2 = noise(wp * vec2(0.28, 0.72) + 3.1);
          float snowDrift = smoothstep(0.45, 0.80, n1 * 0.72 + n2 * 0.28);

          // Crystalline hairline cracks radiating calmly across frozen ice
          float c1 = abs(sin(wp.x * 0.42 + noise(wp * 0.16) * 4.8));
          float c2 = abs(sin(wp.y * 0.55 - wp.x * 0.22 + noise(wp * 0.24 + 6.0) * 4.0));
          float crack = max(smoothstep(0.032, 0.0, c1) * 0.65, smoothstep(0.028, 0.0, c2) * 0.55);

          vec3 deepIce = vec3(0.070, 0.118, 0.235);     // calm midnight slate ice
          vec3 frostIce = vec3(0.275, 0.345, 0.505);    // moonlit frosted snow ice
          vec3 horizonFog = vec3(0.149, 0.208, 0.365);

          float farFade = smoothstep(0.18, 0.94, vUv.y);
          vec3 col = mix(deepIce, frostIce, snowDrift * 0.62 + farFade * 0.28);
          col = mix(col, horizonFog, farFade * 0.72);
          col += vec3(0.76, 0.82, 0.94) * crack * (1.0 - farFade * 0.75) * 0.32;

          // Subtle soft moonlight sheen across center-right around fishing spot
          float dSpot = length((wp - vec2(4.2, 4.0)) * vec2(0.11, 0.16));
          col += vec3(0.32, 0.40, 0.58) * exp(-dSpot * dSpot) * 0.25;

          // Smooth melt into alabaster Morning Mist white (#efeae3) at Photography
          col = mix(col, vec3(0.937, 0.918, 0.890), smoothstep(0.0, 1.0, uMist) * 0.98);
          float dither = (fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - 0.5) * 0.005;
          gl_FragColor = vec4(col + dither, 1.0);
        }
      `,
    });
    const lakePlane = new THREE.Mesh(lakePlaneGeo, lakePlaneMat);
    lakePlane.position.set(0, lakeY, -24);
    lakeScene.add(lakePlane);

    /* Ice-Fishing Vignette (Hole + Fishing Rod hooked in ground with Line into Hole + Bucket + Chair) */
    const fishGroup = new THREE.Group();
    fishGroup.position.set(4.2, lakeY, 3.8);
    lakeScene.add(fishGroup);

    const addShadowDisc = (x, z, sx, sz) => {
      const sm = new THREE.Mesh(
        new THREE.PlaneGeometry(sx, sz),
        new THREE.MeshBasicMaterial({ map: contactTex, transparent: true, depthWrite: false })
      );
      sm.rotation.x = -Math.PI / 2;
      sm.position.set(x, 0.015, z);
      fishGroup.add(sm);
    };

    // 1. ONE Ice-Fishing Hole (dark icy water interior + raised snow lip + subtle animated ripple)
    const holeWater = new THREE.Mesh(
      new THREE.CircleGeometry(0.95, 36),
      new THREE.MeshBasicMaterial({ color: "#040a18" })
    );
    holeWater.rotation.x = -Math.PI / 2;
    holeWater.scale.set(1.22, 0.88, 1);
    holeWater.position.set(0, 0.02, 0);
    fishGroup.add(holeWater);

    const holeRim = new THREE.Mesh(
      new THREE.TorusGeometry(0.98, 0.13, 10, 36),
      new THREE.MeshBasicMaterial({ color: "#cfd8ea" })
    );
    holeRim.rotation.x = Math.PI / 2;
    holeRim.scale.set(1.22, 0.88, 0.55);
    holeRim.position.set(0, 0.03, 0);
    fishGroup.add(holeRim);

    // Chipped snow shavings pile right beside the hole
    for (let i = 0; i < 4; i++) {
      const mound = new THREE.Mesh(
        new THREE.SphereGeometry(0.2 + hash1(i * 3.1) * 0.12, 10, 8),
        new THREE.MeshBasicMaterial({ color: "#b6c3db" })
      );
      mound.scale.set(1.5, 0.32, 1.1);
      mound.position.set(-1.12 + i * 0.18, 0.02, -0.58 + hash1(i * 2.7) * 0.25);
      fishGroup.add(mound);
    }

    // Gentle expanding ripple ring inside the dark hole
    const rippleMat = new THREE.MeshBasicMaterial({
      color: "#8ba0c9",
      transparent: true,
      opacity: 0.45,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    const holeRipple = new THREE.Mesh(new THREE.RingGeometry(0.1, 0.13, 32), rippleMat);
    holeRipple.rotation.x = -Math.PI / 2;
    holeRipple.position.set(0, 0.03, 0);
    fishGroup.add(holeRipple);

    // 2. ONE Fishing Rod planted/hooked firmly into the snow + Line going into the Hole!
    const rodGroup = new THREE.Group();
    fishGroup.add(rodGroup);
    const poleMat = new THREE.MeshBasicMaterial({ color: "#1c2438" });
    const gripMat = new THREE.MeshBasicMaterial({ color: "#8c6139" }); // warm cork wood matching amber system

    // Forked wooden ground stake anchored at right side of hole (stays completely planted!)
    addShadowDisc(1.55, -0.05, 0.55, 0.3);
    const stake = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.048, 0.92, 6), gripMat);
    stake.position.set(1.42, 0.44, -0.05);
    stake.rotation.z = 0.06;
    fishGroup.add(stake);

    // Tiny Y-prong cradle at top of stake
    const prongL = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.028, 0.24, 5), gripMat);
    prongL.position.set(1.36, 0.93, -0.1);
    prongL.rotation.x = -0.45;
    const prongR = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.028, 0.24, 5), gripMat);
    prongR.position.set(1.36, 0.93, 0.0);
    prongR.rotation.x = 0.45;
    fishGroup.add(prongL, prongR);

    // Curved fishing rod anchored in the snow at (2.5, 0.0, -0.05), resting over Y-stake, arcing cleanly over hole center (0, 2.35, 0)!
    const rodCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(2.48, 0.02, -0.05),
      new THREE.Vector3(1.42, 0.92, -0.05),
      new THREE.Vector3(0.65, 1.92, -0.02),
      new THREE.Vector3(0.0, 2.28, 0.0),
    ]);
    const rodMesh = new THREE.Mesh(new THREE.TubeGeometry(rodCurve, 28, 0.032, 6, false), poleMat);
    rodGroup.add(rodMesh);

    // Cork grip handle near base & small reel
    const grip = new THREE.Mesh(new THREE.CylinderGeometry(0.058, 0.052, 0.48, 8), gripMat);
    grip.position.set(2.26, 0.22, -0.05);
    grip.rotation.z = 0.85;
    rodGroup.add(grip);

    const reel = new THREE.Mesh(
      new THREE.CylinderGeometry(0.09, 0.09, 0.07, 12),
      new THREE.MeshBasicMaterial({ color: "#8c9bb8" })
    );
    reel.rotation.x = Math.PI / 2;
    reel.position.set(1.98, 0.46, 0.04);
    rodGroup.add(reel);

    // Crisp taut fishing line dropping straight from rod tip down into the center of the dark hole!
    const lineGeo = new THREE.BufferGeometry().setFromPoints([
      new THREE.Vector3(0, 2.28, 0),
      new THREE.Vector3(0, 0.02, 0),
    ]);
    const fishingLine = new THREE.Line(
      lineGeo,
      new THREE.LineBasicMaterial({ color: "#dce4f7", transparent: true, opacity: 0.78 })
    );
    rodGroup.add(fishingLine);

    // Tiny subtle Lantern-Amber bobber floating inside the ice hole
    const bobber = new THREE.Mesh(
      new THREE.SphereGeometry(0.085, 10, 8),
      new THREE.MeshBasicMaterial({ color: "#f0b36b" })
    );
    bobber.position.set(0, 0.05, 0);
    fishGroup.add(bobber);

    // 3. ONE Fishing Bucket resting cleanly beside the hole on the snow/ice
    const bucketGroup = new THREE.Group();
    bucketGroup.position.set(1.85, 0, 1.05);
    addShadowDisc(1.85, 1.05, 1.25, 0.72);
    const bucketMat = new THREE.MeshBasicMaterial({ color: "#28395e" });
    const rimMat = new THREE.MeshBasicMaterial({ color: "#9eb0d1" });
    const bucketBody = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.37, 0.76, 16), bucketMat);
    bucketBody.position.y = 0.38;
    const bucketRim = new THREE.Mesh(new THREE.TorusGeometry(0.46, 0.032, 8, 24), rimMat);
    bucketRim.rotation.x = Math.PI / 2;
    bucketRim.position.y = 0.76;
    const bucketHandle = new THREE.Mesh(new THREE.TorusGeometry(0.46, 0.018, 6, 20, Math.PI), rimMat);
    bucketHandle.position.y = 0.76;
    bucketHandle.rotation.z = 0.32;
    bucketHandle.rotation.x = 0.4;
    bucketGroup.add(bucketBody, bucketRim, bucketHandle);
    fishGroup.add(bucketGroup);

    // 4. ONE Folding Camp Chair (dark timber X-frame + warm amber-canvas seat echoing brand palette!)
    const chairGroup = new THREE.Group();
    chairGroup.position.set(-2.25, 0, 0.35);
    chairGroup.rotation.y = 0.42; // turned cozily toward the fishing hole!
    addShadowDisc(-2.25, 0.35, 1.75, 0.95);

    const chairWood = new THREE.MeshBasicMaterial({ color: "#131c30" });
    const chairCanvas = new THREE.MeshBasicMaterial({ color: "#c99259" });

    // X-frame legs on left & right sides
    const addXLeg = (zSide) => {
      const l1 = new THREE.Mesh(new THREE.BoxGeometry(0.07, 1.38, 0.06), chairWood);
      l1.position.set(0, 0.56, zSide);
      l1.rotation.z = 0.52;
      const l2 = new THREE.Mesh(new THREE.BoxGeometry(0.07, 1.38, 0.06), chairWood);
      l2.position.set(0, 0.56, zSide);
      l2.rotation.z = -0.52;
      chairGroup.add(l1, l2);
    };
    addXLeg(-0.46);
    addXLeg(0.46);

    // Backrest support posts extending gently upward behind seat
    [-0.46, 0.46].forEach((zs) => {
      const backPost = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.95, 0.06), chairWood);
      backPost.position.set(-0.44, 1.48, zs);
      backPost.rotation.z = 0.18;
      chairGroup.add(backPost);
    });

    // Warm canvas seat + backrest band
    const seat = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.06, 0.94), chairCanvas);
    seat.position.set(0, 0.92, 0);
    const backRest = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.48, 0.94), chairCanvas);
    backRest.position.set(-0.48, 1.66, 0);
    backRest.rotation.z = 0.18;
    chairGroup.add(seat, backRest);
    fishGroup.add(chairGroup);

    // Gentle snow falling across the frozen lake scene too!
    const lakeSnow = buildSnowSystem(lakeScene, 260, -4, 22, "#dfe6f5");

    /* ================================================================
       SHARED CHOREOGRAPHY, SCROLL & OVERDAMPED PROXIMITY PHYSICS
    ================================================================ */
    let marks = computeSectionMarks(lastH);
    let scrollTarget = 0;
    let scrollCurrent = 0;
    const mouseNDC = new THREE.Vector2(99, 99);
    const prevMouseNDC = new THREE.Vector2(99, 99);
    const mouseVel = new THREE.Vector2(0, 0);
    let mouseActive = 0;
    let mouseLastMove = -999;
    let fireLean = 0;
    let fireTargetHold = 0;
    let fireHoldTimer = 0;
    let rodSway = 0;
    let rodSwayVel = 0;
    let readyFired = false;
    let rafId = null;
    let clockTime = 0;
    let lastNow = performance.now();
    const tmpVec = new THREE.Vector3();
    const reducedMotion = window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;

    const updateScroll = () => {
      const maxScroll = Math.max(document.documentElement.scrollHeight - lastH, 1);
      scrollTarget = Math.min(Math.max(window.scrollY / maxScroll, 0), 1);
    };
    updateScroll();

    const onPointerMove = (e) => {
      const nx = (e.clientX / lastW) * 2 - 1;
      const ny = -(e.clientY / lastH) * 2 + 1;
      if (prevMouseNDC.x < 2) {
        // Gentle bounded pointer direction signal for snow, flames & slow tree sway
        const vx = THREE.MathUtils.clamp((nx - prevMouseNDC.x) * 16.0, -3.0, 3.0);
        const vy = THREE.MathUtils.clamp((ny - prevMouseNDC.y) * 16.0, -3.0, 3.0);
        mouseVel.x = THREE.MathUtils.lerp(mouseVel.x, vx, 0.55);
        mouseVel.y = THREE.MathUtils.lerp(mouseVel.y, vy, 0.55);
      }
      prevMouseNDC.set(nx, ny);
      mouseNDC.set(nx, ny);
      mouseLastMove = performance.now();
    };
    const onPointerLeave = () => mouseNDC.set(99, 99);

    const onResize = () => {
      const sz = getSize();
      if (sz.w === lastW && sz.h === lastH) return;
      // Ignore small height-only resizes on touch devices (mobile browser URL bar
      // collapse/expand in browsers without stable 100lvh support).
      if (isCoarsePointer() && sz.w === lastW && Math.abs(sz.h - lastH) < 220) {
        return;
      }
      lastW = sz.w;
      lastH = sz.h;
      const aspect = sz.w / sz.h;
      const narrow = aspect < 0.85;
      const pr = Math.min(window.devicePixelRatio || 1, 1.75);

      mtnCam.aspect = aspect;
      mtnCam.position.set(narrow ? 6.5 : 0, 8.2, narrow ? 38 : 28);
      mtnCam.lookAt(narrow ? 8.0 : 2.2, narrow ? 7.0 : 7.6, -26);
      mtnCam.updateProjectionMatrix();
      mtnRenderer.setPixelRatio(pr);
      mtnRenderer.setSize(sz.w, sz.h);

      lakeCam.aspect = aspect;
      lakeCam.position.set(narrow ? 3.8 : 0, 4.4, narrow ? 24 : 20);
      lakeCam.lookAt(narrow ? 3.8 : 1.0, 0.8, -18);
      lakeCam.updateProjectionMatrix();
      lakeRenderer.setPixelRatio(pr);
      lakeRenderer.setSize(sz.w, sz.h);

      skyDome.position.copy(mtnCam.position);
      lakeSky.position.copy(lakeCam.position);
      starMat.uniforms.uPR.value = pr;
      mtnSnow.mat.uniforms.uPR.value = pr;
      lakeSnow.mat.uniforms.uPR.value = pr;
      marks = computeSectionMarks(lastH);
      updateScroll();
    };

    window.addEventListener("scroll", updateScroll, { passive: true });
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("mousemove", onPointerMove, { passive: true });
    document.documentElement.addEventListener("pointerleave", onPointerLeave);
    window.addEventListener("resize", onResize, { passive: true });
    document.fonts?.ready?.then(() => {
      marks = computeSectionMarks(lastH);
    });

    /* Pixel-calibrated, overdamped, NO-BOUNCE realistic tree sway:
       Uses exponential first-order smoothing + lingering breeze memory (`swayHold`),
       so even a lightning-fast cursor whip makes nearby pines bow VISIBLY (~28-40px),
       smoothly and slowly, then drift calmly back upright with zero spring snap! */
    const updateForestSway = (forest, dt, cam) => {
      cam.updateMatrixWorld();
      const aspect = cam.aspect;
      const radius = 0.36;
      const { anchors, swayArr, swayTarget, swayHold, swayAttr, count } = forest;
      let dirty = false;

      for (let i = 0; i < count; i++) {
        if (mouseNDC.x < 2) {
          tmpVec.copy(anchors[i]).project(cam);
          if (tmpVec.z >= -1 && tmpVec.z <= 1) {
            const dx = (tmpVec.x - mouseNDC.x) * aspect;
            const dy = tmpVec.y - mouseNDC.y;
            const dist = Math.hypot(dx, dy);
            if (dist < radius) {
              const prox = Math.pow(1 - dist / radius, 0.9);
              const breezeDir = Math.abs(mouseVel.x) > 0.08
                ? Math.sign(mouseVel.x)
                : Math.sign(dx || 1);
              // Visible ~30-42px calm bow regardless of cursor speed!
              swayTarget[i] = breezeDir * (0.48 + prox * 0.62);
              swayHold[i] = 0.48; // brief breeze linger so fast cursor whips stay silky & visible!
            }
          }
        }

        if (swayHold[i] > 0) {
          swayHold[i] -= dt;
        } else {
          swayTarget[i] = 0;
        }

        // First-order exponential easing: mathematically ZERO overshoot / spring bounce!
        const rate = swayHold[i] > 0 ? 3.2 : 1.35;
        const next = swayArr[i] + (swayTarget[i] - swayArr[i]) * (1 - Math.exp(-rate * dt));
        if (Math.abs(next - swayArr[i]) > 0.0004 || Math.abs(next) > 0.001) dirty = true;
        swayArr[i] = next;
      }

      if (dirty) swayAttr.needsUpdate = true;
    };

    /* Localized proximity snow parting & swirl — crisp visible wake around cursor */
    const updateSnow = (sys, dt, cam, windBase) => {
      cam.updateMatrixWorld();
      const { pos, spd, drf, vx, vy, count, yMin, yMax, geo } = sys;
      const aspect = cam.aspect;
      const radius = 0.36;
      for (let i = 0; i < count; i++) {
        const ix = i * 3;
        if (mouseNDC.x < 2) {
          tmpVec.set(pos[ix], pos[ix + 1], pos[ix + 2]).project(cam);
          if (tmpVec.z >= -1 && tmpVec.z <= 1) {
            const ddx = (tmpVec.x - mouseNDC.x) * aspect;
            const ddy = tmpVec.y - mouseNDC.y;
            const dist = Math.hypot(ddx, ddy);
            if (dist < radius) {
              const prox = 1 - dist / radius;
              const invD = 1 / Math.max(dist, 0.03);
              const dirX = ddx * invD;
              const dirY = ddy * invD;
              // Crisp visible radial parting + cursor wake velocity
              vx[i] = THREE.MathUtils.clamp(vx[i] + (dirX * 14.0 + mouseVel.x * 7.5) * prox * dt * 3.8, -16, 16);
              vy[i] = THREE.MathUtils.clamp(vy[i] + (dirY * 8.5 + mouseVel.y * 5.0) * prox * dt * 3.2, -9, 9);
            }
          }
        }
        vx[i] *= Math.exp(-dt * 1.15);
        vy[i] *= Math.exp(-dt * 1.45);
        pos[ix] += (windBase + Math.sin(clockTime * 0.9 + drf[i]) * 0.55 + vx[i]) * dt;
        pos[ix + 1] += (-spd[i] * 1.32 + vy[i]) * dt;
        if (pos[ix + 1] < yMin) {
          pos[ix + 1] = yMax;
          pos[ix] = cam.position.x + (hash1(i * 17.3 + clockTime) - 0.5) * 86;
          vx[i] = 0;
          vy[i] = 0;
        }
        if (pos[ix] > cam.position.x + 44) pos[ix] -= 88;
        if (pos[ix] < cam.position.x - 44) pos[ix] += 88;
      }
      geo.attributes.position.needsUpdate = true;
    };

    const animate = (now) => {
      rafId = requestAnimationFrame(animate);
      if (document.hidden) return;

      const dt = Math.min((now - lastNow) / 1000, 0.05);
      lastNow = now;
      if (!reducedMotion) clockTime += dt;

      scrollCurrent = THREE.MathUtils.lerp(scrollCurrent, scrollTarget, 0.085);

      const msSinceMove = now - mouseLastMove;
      const targetActive = mouseNDC.x < 2 && msSinceMove < 1200 ? 1 : 0;
      mouseActive = THREE.MathUtils.lerp(mouseActive, targetActive, dt * 3.8);
      mouseVel.multiplyScalar(Math.max(0, 1 - dt * 3.6));

      /* 1. Scroll-Past Transition: ENTIRE Mountain World moves UP -> Frozen Lake moves UP behind it! */
      const pastSpan = Math.max(marks.scrollPastEnd - marks.scrollPastStart, 0.14);
      const pastProgress = THREE.MathUtils.clamp(
        (scrollCurrent - marks.scrollPastStart) / pastSpan,
        0,
        1
      );
      if (mtnWrapRef.current) {
        mtnWrapRef.current.style.transform = `translate3d(0, ${-pastProgress * 100}%, 0)`;
        mtnWrapRef.current.style.visibility = pastProgress >= 0.999 ? "hidden" : "visible";
      }
      if (lakeWrapRef.current) {
        lakeWrapRef.current.style.transform = `translate3d(0, ${(1 - pastProgress) * 100}%, 0)`;
        lakeWrapRef.current.style.visibility = pastProgress <= 0.001 ? "hidden" : "visible";
      }

      /* 2. Fast Nightfall inside Scene A (Twilight -> FULL Midnight by #work!) */
      const nightEnd = Math.max(marks.nightEnd, 0.09);
      if (scrollCurrent < nightEnd * 0.5) {
        lerpPalette(PALETTES.twilight, PALETTES.bluehour, THREE.MathUtils.clamp(scrollCurrent / (nightEnd * 0.5), 0, 1), live);
      } else {
        lerpPalette(PALETTES.bluehour, PALETTES.midnight, THREE.MathUtils.clamp((scrollCurrent - nightEnd * 0.5) / (nightEnd * 0.5), 0, 1), live);
      }

      /* 3. Smooth Alabaster Frost Mist Melt into White Photography (#efeae3) */
      const frostSpan = Math.max(marks.photoStart - marks.frostStart, 0.12);
      const frostMist = THREE.MathUtils.smoothstep(
        THREE.MathUtils.clamp((scrollCurrent - marks.frostStart) / frostSpan, 0, 1),
        0,
        1
      );
      if (mistOverlayRef.current) {
        mistOverlayRef.current.style.opacity = String(THREE.MathUtils.smoothstep(frostMist, 0.15, 0.95));
      }

      /* ---- Update & Render Scene A (only while visible!) ---- */
      if (pastProgress < 0.999) {
        skyUniforms.uZenith.value.copy(live.zenith);
        skyUniforms.uMid.value.copy(live.mid);
        skyUniforms.uHorizon.value.copy(live.horizon);
        skyUniforms.uNadir.value.copy(live.nadir);
        skyUniforms.uSunGlow.value.copy(live.sunGlow);
        skyUniforms.uSunGlowAmt.value = live.sunGlowAmt;

        const isNarrow = mtnCam.aspect < 0.85;
        const arcX = isNarrow ? 16 : live.sunPos.x;
        const arcY = live.sunPos.y + (isNarrow ? 5.0 : 0.0);
        celestialGroup.position.set(arcX, arcY, live.sunPos.z);

        const pastHeroDim = THREE.MathUtils.smoothstep(THREE.MathUtils.clamp((scrollCurrent - 0.05) / 0.14, 0, 1), 0, 1);
        discMat.color.copy(live.sunDisc);
        discMat.opacity = 1 - pastHeroDim * 0.78;
        haloMat.color.copy(live.sunGlow);
        haloMat.opacity = (0.5 + live.sunGlowAmt * 0.42) * (1 - pastHeroDim * 0.62);

        sunDir.set(arcX - mtnCam.position.x, arcY - 2, live.sunPos.z).normalize();
        skyUniforms.uSunDir.value.copy(sunDir);

        cloudMat.uniforms.uColor.value.copy(live.cloud);
        cloudMat.uniforms.uRim.value.copy(live.cloudRim);
        starMat.uniforms.uOpacity.value = live.stars;
        starMat.uniforms.uTime.value = clockTime;
        birdMat.opacity = live.birds * 0.78;
        mtnSnow.mat.uniforms.uColor.value.copy(live.snowTint);

        for (let i = 0; i < 6; i++) {
          ridgeUniformsList[i].uBaseColor.value.copy(live.ridges[i]);
          ridgeUniformsList[i].uRimColor.value.copy(live.ridgeRim[i]);
          ridgeUniformsList[i].uFogColor.value.copy(live.fog);
          ridgeUniformsList[i].uSunDir.value.copy(sunDir);
        }

        farForest.mat.uniforms.uColor.value.copy(live.pine[0]);
        farForest.mat.uniforms.uRimColor.value.copy(live.ridgeRim[3]);
        farForest.mat.uniforms.uSunDir.value.copy(sunDir);
        nearForest.mat.uniforms.uColor.value.copy(live.pine[1]);
        nearForest.mat.uniforms.uRimColor.value.copy(live.ridgeRim[4]);
        nearForest.mat.uniforms.uSunDir.value.copy(sunDir);
        roofSnowMat.color.copy(live.ridgeRim[3]).lerp(live.snowTint, 0.52);

        if (!reducedMotion) {
          for (const c of clouds) {
            c.mesh.position.x += c.speed * dt;
            if (c.mesh.position.x > 130) c.mesh.position.x = -95;
          }
          if (live.stars > 0.35) {
            for (const s of shootingStars) {
              if (!s.active) {
                s.timer -= dt;
                if (s.timer <= 0) {
                  s.active = true;
                  s.progress = 0;
                  s.startX = mtnCam.position.x - 16 + Math.random() * 42;
                  s.startY = 24 + Math.random() * 14;
                }
              } else {
                s.progress += dt * 0.9;
                const p = s.progress;
                s.mesh.position.set(s.startX + p * 34, s.startY - p * 12, -102);
                s.mat.uniforms.uOpacity.value = Math.sin(p * Math.PI) * 0.85 * live.stars;
                if (s.progress >= 1) {
                  s.active = false;
                  s.mat.uniforms.uOpacity.value = 0;
                  s.timer = 8 + Math.random() * 10;
                }
              }
            }
          }
          if (live.birds > 0.05) {
            birdsGroup.position.x += dt * 2.2;
            if (birdsGroup.position.x > mtnCam.position.x + 80) birdsGroup.position.x = mtnCam.position.x - 80;
            birdsGroup.position.y = 16.5 + Math.sin(clockTime * 0.35) * 1.2;
            for (const b of birds) {
              const flap = Math.sin(clockTime * 5.2 + b.phase) * 0.32;
              const arr = b.geo.attributes.position.array;
              arr[1] = 0.08 + flap;
              arr[7] = 0.08 + flap;
              b.geo.attributes.position.needsUpdate = true;
              b.mesh.position.set(b.offsetX, b.offsetY + Math.sin(clockTime * 1.4 + b.phase) * 0.22, 0);
            }
          }
          updateSnow(mtnSnow, dt, mtnCam, 0.78);
        }

        // Slow, heavy, realistic localized tree sway (never snappy!)
        updateForestSway(farForest, dt, mtnCam);
        updateForestSway(nearForest, dt, mtnCam);

        // Chimney smoke — steady rising plume (no cursor interaction)
        for (const s of smokeSprites) {
          const cycle = (s.phase + clockTime * 0.125) % 1;
          const bx = -0.98 + cycle * 1.25;
          const by = 3.9 + cycle * 3.8;
          s.sprite.position.set(bx, by, -0.35);
          const sc = 0.85 + cycle * 2.3;
          s.sprite.scale.set(sc, sc, 1);
          s.mat.opacity = Math.sin(cycle * Math.PI) * 0.34;
        }

        // Campfire flicker + smooth NO-BOUNCE localized breeze lean on flames, glow & embers!
        tmpVec.set(fireX, fireY + 0.55, fireZ).project(mtnCam);
        const fdx = (tmpVec.x - mouseNDC.x) * mtnCam.aspect;
        const fdy = tmpVec.y - mouseNDC.y;
        const fdist = Math.hypot(fdx, fdy);
        if (mouseNDC.x < 2 && fdist < 0.40) {
          const fprox = 1 - fdist / 0.40;
          const fdir = Math.abs(mouseVel.x) > 0.08 ? Math.sign(mouseVel.x) : Math.sign(fdx || 1);
          fireTargetHold = fdir * (0.34 + fprox * 0.42);
          fireHoldTimer = 0.42;
        }
        if (fireHoldTimer > 0) fireHoldTimer -= dt;
        else fireTargetHold = 0;

        const fRate = fireHoldTimer > 0 ? 4.8 : 1.8;
        fireLean += (fireTargetHold - fireLean) * (1 - Math.exp(-fRate * dt));

        const f1 = 1 + Math.sin(clockTime * 8.4) * 0.1 + Math.cos(clockTime * 13.1) * 0.05;
        const f2 = 1 + Math.cos(clockTime * 9.7 + 1.2) * 0.12;
        const f3 = 1 + Math.sin(clockTime * 11.3 + 2.4) * 0.11;
        mainFlame.scale.set(1, f1, 1);
        mainFlame.rotation.z = Math.sin(clockTime * 5.2) * 0.06 - fireLean;
        outerFlameL.scale.set(1, f2, 1);
        outerFlameL.rotation.z = 0.14 + Math.cos(clockTime * 6.4) * 0.07 - fireLean * 1.18;
        outerFlameR.scale.set(1, f3, 1);
        outerFlameR.rotation.z = -0.14 + Math.sin(clockTime * 5.9) * 0.07 - fireLean * 1.18;
        coreFlame.scale.set(1, 0.92 + f1 * 0.08, 1);
        coreFlame.rotation.z = -fireLean * 0.8;
        groundGlow.position.x = fireLean * 0.9;
        groundGlow.scale.set(5.4 * (0.94 + f1 * 0.06), 2.3 * (0.95 + f2 * 0.05), 1);
        upperFireHalo.position.x = fireLean * 1.2;
        upperFireHalo.scale.set(3.4 * f1, 3.8 * (0.95 + f2 * 0.05), 1);

        const ep = emberGeo.attributes.position.array;
        for (let i = 0; i < emberCount; i++) {
          const c = (emberPhase[i] + clockTime * 0.36) % 1;
          ep[i * 3] = Math.sin(clockTime * 2.8 + emberSeed[i]) * (0.28 + c * 0.45) + fireLean * c * 4.8;
          ep[i * 3 + 1] = 0.35 + c * 2.6;
          ep[i * 3 + 2] = Math.cos(clockTime * 2.1 + emberSeed[i]) * 0.16;
        }
        emberGeo.attributes.position.needsUpdate = true;

        mtnRenderer.render(mtnScene, mtnCam);
      }

      /* ---- Update & Render Scene B: Frozen Lake & Ice-Fishing World ---- */
      if (pastProgress > 0.001) {
        lakeSkyUniforms.uMist.value = frostMist;
        lakeUniforms.uMist.value = frostMist;
        lakeUniforms.uTime.value = clockTime;
        farLakeRidgeMat.color.set("#0f1a36").lerp(new THREE.Color("#d9d5ce"), frostMist);

        if (!reducedMotion) {
          for (const w of windRibbons) {
            w.mesh.position.x += w.speed * dt;
            w.mesh.position.y = w.baseY + Math.sin(clockTime * 0.8 + w.phase) * 0.28;
            if (w.mesh.position.x > 58) w.mesh.position.x = -58;
            w.mat.uniforms.uColor.value.set("#9db0d9").lerp(new THREE.Color("#efeae3"), frostMist * 0.8);
          }
          for (const f of fogBanks) {
            f.sprite.position.x += f.speed * dt;
            if (f.sprite.position.x > 58) f.sprite.position.x = -58;
            f.mat.color.set("#7c91bd").lerp(new THREE.Color("#efeae3"), frostMist * 0.9);
          }
          updateSnow(lakeSnow, dt, lakeCam, 1.35);
        }

        // Subtle expanding ripple inside the ice-fishing hole + gentle bobber float
        const ripCycle = (clockTime * 0.42) % 1;
        holeRipple.scale.set(1 + ripCycle * 5.2, (1 + ripCycle * 5.2) * 0.72, 1);
        rippleMat.opacity = (1 - ripCycle) * 0.42 * (1 - frostMist);
        bobber.position.y = 0.05 + Math.sin(clockTime * 2.1) * 0.015;

        // Subtle overdamped slow breeze sway if cursor drifts near the fishing rod!
        tmpVec.set(4.2, lakeY + 1.8, 3.8).project(lakeCam);
        if (mouseActive > 0.05) {
          const rdx = (tmpVec.x - mouseNDC.x) * lakeCam.aspect;
          const rdy = tmpVec.y - mouseNDC.y;
          if (Math.hypot(rdx, rdy) < 0.24) {
            rodSwayVel += THREE.MathUtils.clamp(mouseVel.x * 0.35, -0.22, 0.22) * dt * 2.0;
          }
        }
        rodSwayVel += (-1.8 * rodSway - 3.6 * rodSwayVel) * dt;
        rodSway = THREE.MathUtils.clamp(rodSway + rodSwayVel * dt, -0.025, 0.025);
        rodGroup.rotation.z = rodSway;

        lakeRenderer.render(lakeScene, lakeCam);
      }

      if (!readyFired) {
        readyFired = true;
        setSceneReady(true);
      }
    };

    rafId = requestAnimationFrame(animate);

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", updateScroll);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("mousemove", onPointerMove);
      document.documentElement.removeEventListener("pointerleave", onPointerLeave);
      window.removeEventListener("resize", onResize);
      [mtnScene, lakeScene].forEach((sc) =>
        sc.traverse((obj) => {
          if (obj.geometry) obj.geometry.dispose();
          if (obj.material) {
            if (Array.isArray(obj.material)) obj.material.forEach((m) => m.dispose());
            else obj.material.dispose();
          }
        })
      );
      haloTex.dispose();
      smokeTex.dispose();
      contactTex.dispose();
      mtnRenderer.dispose();
      lakeRenderer.dispose();
      if (mtnRenderer.domElement.parentNode === mtnMount) mtnMount.removeChild(mtnRenderer.domElement);
      if (lakeRenderer.domElement.parentNode === lakeMount) lakeMount.removeChild(lakeRenderer.domElement);
    };
  }, [setSceneReady]);

  return (
    <div ref={backdropRef} className="alto-backdrop" aria-hidden="true">
      {/* Frame-1 Instant Painterly Fallback Poster */}
      <div className="alto-fallback-poster absolute inset-0" />

      {/* Stacked Scene A: Upper Alpine World (scrolls straight UP off screen past #work!) */}
      <div ref={mtnWrapRef} className="absolute inset-0 will-change-transform">
        <div ref={mtnMountRef} className="absolute inset-0" />
        <div className="alto-readability-scrim absolute inset-0" />
      </div>

      {/* Stacked Scene B: Frozen Alpine Lake Ice-Fishing World (scrolls straight UP directly behind Scene A!) */}
      <div
        ref={lakeWrapRef}
        className="absolute inset-0 will-change-transform"
        style={{ transform: "translate3d(0, 100%, 0)", visibility: "hidden" }}
      >
        <div ref={lakeMountRef} className="absolute inset-0" />
        {/* Soft weld gradient along very top edge matching Mountain World's #040815 base */}
        <div
          className="absolute inset-x-0 top-0 h-28 pointer-events-none"
          style={{
            background: "linear-gradient(180deg, #040815 0%, rgba(4, 8, 21, 0) 100%)",
          }}
        />
      </div>

      {/* Seamless Alabaster Frost Mist handoff into white Photography section (#efeae3) */}
      <div
        ref={mistOverlayRef}
        className="absolute inset-0 pointer-events-none"
        style={{ backgroundColor: "#efeae3", opacity: 0 }}
      />
    </div>
  );
}
