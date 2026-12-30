"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import { useAlto } from "./AltoContext";

/* ------------------------------------------------------------------
   Alto's Adventure — Curated Diurnal Sky Palettes (Midnight Navy, ZERO Teal)
   Designed with wide open skies (top ~60%) & sweeping layered horizons (~40%).
------------------------------------------------------------------- */
const PALETTES = {
  // Opening Hero: Rich Royal Navy Twilight with luminous warm apricot horizon
  twilight: {
    zenith: "#071026",
    mid: "#1d3369",
    horizon: "#b5746e",
    nadir: "#081228",
    sunGlow: "#f5bd82",
    sunDisc: "#ffebd1",
    sunGlowAmt: 0.78,
    sunPos: [26, 20, -108],
    cloud: "#5c6591",
    cloudRim: "#e8a58c",
    stars: 0.72,
    birds: 0.95,
    fog: "#334170",
    ridges: ["#475687", "#303f6e", "#202f59", "#152245", "#0c1630", "#060d1f"],
    ridgeRim: ["#dfa197", "#a8a1cf", "#788cc2", "#55699e", "#3a4b78", "#233154"],
    pine: ["#131e3b", "#091124"],
    snowTint: "#e6ebf7",
  },
  // Alpenglow Dusk: Vivid plum-indigo zenith & glowing golden-peach alpine sunset
  alpenglow: {
    zenith: "#11183b",
    mid: "#3b3e75",
    horizon: "#e08d6c",
    nadir: "#0c1129",
    sunGlow: "#ffc878",
    sunDisc: "#fff2d9",
    sunGlowAmt: 1.0,
    sunPos: [22, 14, -108],
    cloud: "#7d6185",
    cloudRim: "#f7b586",
    stars: 0.3,
    birds: 1.0,
    fog: "#5b4c78",
    ridges: ["#695985", "#48406e", "#302d57", "#1e2145", "#111633", "#070c1f"],
    ridgeRim: ["#f7b588", "#d6998c", "#a3839c", "#736c94", "#4d4c75", "#2c2f52"],
    pine: ["#191d3b", "#0c1126"],
    snowTint: "#f7e6da",
  },
  // Blue Hour: Crisp serene slate-indigo & subtle lavender valley mist
  bluehour: {
    zenith: "#060d21",
    mid: "#172a57",
    horizon: "#566a9e",
    nadir: "#060e21",
    sunGlow: "#e3c5a6",
    sunDisc: "#f2f5fc",
    sunGlowAmt: 0.56,
    sunPos: [28, 22, -108],
    cloud: "#3a4d7d",
    cloudRim: "#96a8d1",
    stars: 0.85,
    birds: 0.45,
    fog: "#243563",
    ridges: ["#394e80", "#273a66", "#1a294f", "#111e3d", "#0b142c", "#050b1c"],
    ridgeRim: ["#b0c1e8", "#889dcd", "#647cb0", "#495f91", "#31426b", "#1e2b4a"],
    pine: ["#111c38", "#081022"],
    snowTint: "#e2e9f7",
  },
  // Deep Midnight Starlight: Pure peaceful indigo-navy & silver moonlit ridges
  midnight: {
    zenith: "#040817",
    mid: "#0e1c3f",
    horizon: "#2b4175",
    nadir: "#040917",
    sunGlow: "#b8c7ed",
    sunDisc: "#f7f9ff",
    sunGlowAmt: 0.52,
    sunPos: [20, 24, -108],
    cloud: "#22335e",
    cloudRim: "#6c82b8",
    stars: 1.0,
    birds: 0.0,
    fog: "#182850",
    ridges: ["#273b69", "#1b2b52", "#121f40", "#0c1630", "#070f24", "#040917"],
    ridgeRim: ["#9fb3de", "#798fc2", "#586e9e", "#3e517d", "#283759", "#17223d"],
    pine: ["#0b142b", "#050b1a"],
    snowTint: "#dde5f7",
  },
};

function hash1(n) {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453123;
  return s - Math.floor(s);
}

/* Perspective-calibrated alpine ridge silhouettes:
   With camera at (0, 9, 26) looking at (2, 10.5, -22) and fov=34°,
   these heights compose sweeping layered mountains in the LOWER ~42%
   while keeping the UPPER ~58% wide open for sky, moon, clouds & stars! */
function ridgeHeight(x, layerIdx) {
  const t = x * 0.025;
  if (layerIdx === 0) {
    // Ultra-far monumental jagged alpine peaks (z = -98)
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
    // Far serrated massif (z = -72)
    return (
      1.8 +
      (1 - Math.abs(Math.sin(t * 1.15 + 1.2))) * 6.8 +
      Math.sin(t * 2.2 + 0.4) * 2.2 +
      Math.cos(t * 4.6 + 2.0) * 0.9
    );
  }
  if (layerIdx === 2) {
    // Mid-far rolling glacial range (z = -48)
    return (
      -0.8 +
      Math.sin(t * 0.95 + 2.4) * 3.2 +
      Math.sin(t * 1.9 + 0.7) * 1.8 +
      Math.cos(t * 3.5) * 0.7
    );
  }
  if (layerIdx === 3) {
    // Midground forested dune slope (z = -26)
    return (
      -2.2 +
      Math.sin(t * 1.0 + 0.6) * 2.1 +
      Math.cos(t * 2.0 - 0.8) * 1.1 -
      x * 0.014
    );
  }
  if (layerIdx === 4) {
    // Foreground landmark ridge supporting chalet & bunting (z = -9)
    // Gentle valley low-point on left (calm space under Hero headline),
    // sweeping scenic rise on right where chalet rests cleanly in lower-right third!
    const slope =
      -2.2 +
      Math.sin(t * 1.1 - 0.8) * 1.65 +
      Math.cos(t * 2.15 + 0.6) * 0.6 -
      x * 0.012;
    const chaletPlateau = Math.exp(-Math.pow((x - 9.2) / 6.2, 2)) * 2.45;
    return slope + chaletPlateau;
  }
  // Layer 5: Immediate framing foreground snow bank (z = 5)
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
    const hBottom = -42;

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
      varying vec3 vNormal;
      varying float vRim;
      varying float vUvY;

      void main() {
        float ndl = max(dot(normalize(vNormal), normalize(uSunDir)), 0.0);
        // Alto directional lit slope face + crisp moon/sunset snow-crest rim
        float slopeLight = smoothstep(0.1, 0.85, ndl) * (0.25 + 0.4 * vRim);
        float crestLine = smoothstep(0.88, 1.0, vUvY) * (0.48 + 0.52 * ndl);
        vec3 col = mix(uBaseColor * 0.84, uBaseColor * 1.15, smoothstep(0.0, 0.86, vUvY));
        col = mix(col, uRimColor, slopeLight * 0.62 + crestLine * 0.78);

        // Atmospheric valley mist fading lower slopes seamlessly into distant haze
        float mistBand = (1.0 - smoothstep(0.2, 0.94, vUvY)) * uFogAmt;
        col = mix(col, uFogColor, mistBand * 0.65);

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

export default function AltoScene3D() {
  const containerRef = useRef(null);
  const { mood, paused, setSceneReady } = useAlto();
  const moodRef = useRef(mood);
  const pausedRef = useRef(paused);

  useEffect(() => {
    moodRef.current = mood;
  }, [mood]);

  useEffect(() => {
    pausedRef.current = paused;
  }, [paused]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        powerPreference: "high-performance",
        alpha: false,
      });
    } catch {
      return;
    }

    const getSize = () => ({
      w: Math.max(window.innerWidth, 1),
      h: Math.max(window.innerHeight, 1),
    });

    const { w, h } = getSize();
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
    renderer.setSize(w, h);
    renderer.toneMapping = THREE.AgXToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.domElement.style.cssText =
      "display:block;width:100%;height:100%;position:absolute;inset:0;";
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(34, w / h, 0.5, 340);
    camera.position.set(0, 8.6, 28);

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

    /* Soft radial glow texture shared by moon halo, lanterns, campfire & chimney smoke */
    const haloCanvas = document.createElement("canvas");
    haloCanvas.width = 256;
    haloCanvas.height = 256;
    const hctx = haloCanvas.getContext("2d");
    const hgrad = hctx.createRadialGradient(128, 128, 4, 128, 128, 128);
    hgrad.addColorStop(0.0, "rgba(255, 244, 224, 0.85)");
    hgrad.addColorStop(0.26, "rgba(255, 225, 190, 0.32)");
    hgrad.addColorStop(0.62, "rgba(205, 190, 215, 0.08)");
    hgrad.addColorStop(1.0, "rgba(0, 0, 0, 0)");
    hctx.fillStyle = hgrad;
    hctx.fillRect(0, 0, 256, 256);
    const haloTex = new THREE.CanvasTexture(haloCanvas);

    // Extra soft smoke puff texture
    const smokeCanvas = document.createElement("canvas");
    smokeCanvas.width = 128;
    smokeCanvas.height = 128;
    const sctx = smokeCanvas.getContext("2d");
    const sgrad = sctx.createRadialGradient(64, 64, 4, 64, 64, 64);
    sgrad.addColorStop(0.0, "rgba(220, 226, 242, 0.42)");
    sgrad.addColorStop(0.55, "rgba(180, 190, 215, 0.14)");
    sgrad.addColorStop(1.0, "rgba(180, 190, 215, 0)");
    sctx.fillStyle = sgrad;
    sctx.fillRect(0, 0, 128, 128);
    const smokeTex = new THREE.CanvasTexture(smokeCanvas);

    /* 1. Dithered Atmospheric Sky Dome */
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
            float t1 = smoothstep(-0.05, 0.10, y);
            float t2 = smoothstep(0.05, 0.32, y);
            col = mix(uHorizon, uMid, t1);
            col = mix(col, uZenith, t2);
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
    scene.add(skyDome);

    /* 2. Luminous Moon / Sun Disc + Soft Radial Atmospheric Halo */
    const celestialGroup = new THREE.Group();
    const discMat = new THREE.MeshBasicMaterial({
      color: live.sunDisc.clone(),
      fog: false,
      depthWrite: false,
    });
    const celestialDisc = new THREE.Mesh(new THREE.CircleGeometry(4.4, 48), discMat);
    celestialGroup.add(celestialDisc);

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
    scene.add(celestialGroup);

    /* 3. Crisp Twinkling Starfield in Upper Sky */
    const starCount = 520;
    const starPos = new Float32Array(starCount * 3);
    const starSize = new Float32Array(starCount);
    const starPhase = new Float32Array(starCount);
    const starTint = new Float32Array(starCount);
    for (let i = 0; i < starCount; i++) {
      starPos[i * 3] = (hash1(i * 3.1) - 0.35) * 260;
      starPos[i * 3 + 1] = 12 + hash1(i * 5.7) * 56;
      starPos[i * 3 + 2] = -104 - hash1(i * 7.3) * 42;
      starSize[i] = 1.9 + Math.pow(hash1(i * 11.1), 2.3) * 4.4;
      starPhase[i] = hash1(i * 13.7) * Math.PI * 2;
      starTint[i] = hash1(i * 19.3);
    }
    const starGeo = new THREE.BufferGeometry();
    starGeo.setAttribute("position", new THREE.BufferAttribute(starPos, 3));
    starGeo.setAttribute("aSize", new THREE.BufferAttribute(starSize, 1));
    starGeo.setAttribute("aPhase", new THREE.BufferAttribute(starPhase, 1));
    starGeo.setAttribute("aTint", new THREE.BufferAttribute(starTint, 1));
    const starMat = new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uOpacity: { value: live.stars },
        uPR: { value: Math.min(window.devicePixelRatio || 1, 1.75) },
      },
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
    scene.add(new THREE.Points(starGeo, starMat));

    /* 4. Rare Shooting Stars */
    const shootingStars = [0, 1].map((idx) => {
      const sGeo = new THREE.PlaneGeometry(16, 0.26);
      const sMat = new THREE.ShaderMaterial({
        uniforms: { uOpacity: { value: 0 } },
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        vertexShader: /* glsl */ `
          varying vec2 vUv;
          void main() {
            vUv = uv;
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
          }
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
      scene.add(m);
      return {
        mesh: m,
        mat: sMat,
        timer: 3.5 + idx * 8.0,
        active: false,
        progress: 0,
        startX: 0,
        startY: 0,
      };
    });

    /* 5. Minimalist Layered Alto Cloud Ribbons */
    const cloudMat = new THREE.ShaderMaterial({
      uniforms: {
        uColor: { value: live.cloud.clone() },
        uRim: { value: live.cloudRim.clone() },
      },
      transparent: true,
      depthWrite: false,
      vertexShader: /* glsl */ `
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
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
          gl_FragColor = vec4(col, shape * 0.44);
        }
      `,
    });

    const clouds = [];
    for (let i = 0; i < 11; i++) {
      const cw = 22 + hash1(i * 4.2) * 32;
      const ch = 2.0 + hash1(i * 6.9) * 2.6;
      const cm = new THREE.Mesh(new THREE.PlaneGeometry(cw, ch), cloudMat);
      const bx = -72 + i * 23 + hash1(i * 2.1) * 10;
      const by = 14 + hash1(i * 8.3) * 18;
      const bz = -96 + (i % 3) * 9;
      cm.position.set(bx, by, bz);
      scene.add(cm);
      clouds.push({ mesh: cm, speed: 0.4 + hash1(i * 3.8) * 0.5 });
    }

    /* 6. Six True 3D Alpine Mountain Ridges */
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
      scene.add(createRidgeMesh(i, cfg.z, -110, 190, cfg.segs, cfg.span, u));
    });

    /* 7. Instanced 3D Conical Pine Forests */
    const pineGeo = createPineGeometry();
    const createPineMaterial = (color) =>
      new THREE.ShaderMaterial({
        uniforms: {
          uColor: { value: color.clone() },
          uRimColor: { value: live.ridgeRim[3].clone() },
          uSunDir: { value: sunDir.clone() },
        },
        vertexShader: /* glsl */ `
          varying vec3 vNormal;
          varying float vLocalY;
          void main() {
            vLocalY = position.y;
            vNormal = normalize(mat3(modelMatrix) * mat3(instanceMatrix) * normal);
            gl_Position = projectionMatrix * viewMatrix * modelMatrix * instanceMatrix * vec4(position, 1.0);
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

    const dummy = new THREE.Object3D();

    const farPineMat = createPineMaterial(live.pine[0]);
    const farPineCount = 128;
    const farPines = new THREE.InstancedMesh(pineGeo, farPineMat, farPineCount);
    let placedFar = 0;
    for (let i = 0; i < farPineCount; i++) {
      const px = -56 + i * 1.45 + (hash1(i * 4.7) - 0.5) * 1.2;
      if (hash1(i * 9.3) < 0.14) continue;
      const py = ridgeHeight(px, 3) - 1.0;
      const s = 0.65 + hash1(i * 6.1) * 0.78;
      dummy.position.set(px, py, -26 - 1.4 + (hash1(i * 2.9) - 0.5) * 2.0);
      dummy.rotation.set(0, hash1(i * 8.1) * Math.PI * 2, (hash1(i * 3.3) - 0.5) * 0.04);
      dummy.scale.set(s * 0.85, s * 1.08, s * 0.85);
      dummy.updateMatrix();
      farPines.setMatrixAt(placedFar++, dummy.matrix);
    }
    farPines.count = placedFar;
    farPines.instanceMatrix.needsUpdate = true;
    scene.add(farPines);

    const nearPineMat = createPineMaterial(live.pine[1]);
    const nearPineCount = 58;
    const nearPines = new THREE.InstancedMesh(pineGeo, nearPineMat, nearPineCount);
    let placedNear = 0;
    for (let i = 0; i < nearPineCount; i++) {
      const px = -30 + i * 1.85 + (hash1(i * 5.3) - 0.5) * 1.3;
      if (px > 3.8 && px < 17.5) continue;
      if (px > -12 && px < -3 && hash1(i * 7.7) < 0.6) continue;
      const py = ridgeHeight(px, 4) - 0.85;
      const s = 0.7 + hash1(i * 3.9) * 0.85;
      dummy.position.set(px, py, -9 - 1.3 + (hash1(i * 4.4) - 0.5) * 1.2);
      dummy.rotation.set(0, hash1(i * 2.2) * Math.PI * 2, (hash1(i * 5.9) - 0.5) * 0.05);
      dummy.scale.set(s * 0.88, s * 1.12, s * 0.88);
      dummy.updateMatrix();
      nearPines.setMatrixAt(placedNear++, dummy.matrix);
    }
    nearPines.count = placedNear;
    nearPines.instanceMatrix.needsUpdate = true;
    scene.add(nearPines);

    /* 8. Sculpted Nordic Lookout Chalet, Flush Snow Roof, Soft Smoke, Campfire & Bunting */
    const landmarkGroup = new THREE.Group();
    const chaletX = 9.2;
    const chaletY = ridgeHeight(chaletX, 4) - 0.45;
    const chaletZ = -10.2;

    const woodDarkMat = new THREE.MeshBasicMaterial({ color: "#0b1122" });
    const windowGlowMat = new THREE.MeshBasicMaterial({ color: "#f8c67c" });
    const roofSnowMat = new THREE.MeshBasicMaterial({ color: "#c2cee6" });

    const cabin = new THREE.Group();
    cabin.position.set(chaletX, chaletY, chaletZ);

    // Cabin base timber box
    const body = new THREE.Mesh(new THREE.BoxGeometry(3.4, 2.05, 2.5), woodDarkMat);
    body.position.y = 1.02;
    cabin.add(body);

    // Front gable triangle closing seamlessly beneath pitched roof planes
    const gableShape = new THREE.Shape();
    gableShape.moveTo(-1.7, 0);
    gableShape.lineTo(1.7, 0);
    gableShape.lineTo(0, 1.55);
    gableShape.closePath();
    const gableGeo = new THREE.ExtrudeGeometry(gableShape, { depth: 2.5, bevelEnabled: false });
    gableGeo.translate(0, 2.04, -1.25);
    cabin.add(new THREE.Mesh(gableGeo, woodDarkMat));

    // Flush pitched roof slabs with timber overhang + direct contact snow layer (ZERO floating!)
    const roofAngle = Math.atan2(1.55, 1.7);
    const roofLen = Math.hypot(1.7, 1.55) + 0.55;
    const makeRoofSlope = (side) => {
      const slopeGroup = new THREE.Group();
      const slab = new THREE.Mesh(new THREE.BoxGeometry(roofLen, 0.16, 3.05), woodDarkMat);
      const snow = new THREE.Mesh(new THREE.BoxGeometry(roofLen + 0.04, 0.12, 3.09), roofSnowMat);
      snow.position.y = 0.12;
      slopeGroup.add(slab, snow);
      slopeGroup.position.set(side * 0.92, 2.75, 0);
      slopeGroup.rotation.z = -side * roofAngle;
      return slopeGroup;
    };
    cabin.add(makeRoofSlope(-1));
    cabin.add(makeRoofSlope(1));

    // Stone chimney emerging cleanly through left slope
    const chimney = new THREE.Mesh(new THREE.BoxGeometry(0.42, 1.35, 0.42), woodDarkMat);
    chimney.position.set(-0.98, 3.15, -0.35);
    cabin.add(chimney);

    // Warm glowing mullioned windows
    const addWindow = (wx, wy, ww, wh) => {
      const pane = new THREE.Mesh(new THREE.PlaneGeometry(ww, wh), windowGlowMat);
      pane.position.set(wx, wy, 1.27);
      cabin.add(pane);
      // Subtle timber mullion crossbars
      const vBar = new THREE.Mesh(new THREE.PlaneGeometry(0.05, wh + 0.02), woodDarkMat);
      vBar.position.set(wx, wy, 1.28);
      const hBar = new THREE.Mesh(new THREE.PlaneGeometry(ww + 0.02, 0.05), woodDarkMat);
      hBar.position.set(wx, wy, 1.28);
      cabin.add(vBar, hBar);
    };
    addWindow(-0.78, 1.15, 0.62, 0.72);
    addWindow(0.78, 1.15, 0.62, 0.72);
    addWindow(0, 2.52, 0.44, 0.48);

    // Soft warm amber light bloom spilling across snowy ridge
    const warmHaloMat = new THREE.SpriteMaterial({
      map: haloTex,
      color: "#f2ac57",
      transparent: true,
      opacity: 0.48,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const cabinHalo = new THREE.Sprite(warmHaloMat);
    cabinHalo.position.set(0, 1.5, 1.65);
    cabinHalo.scale.set(10.5, 8.2, 1);
    cabin.add(cabinHalo);

    // Soft organic radial-gradient chimney smoke sprites (no hard overlapping circles!)
    const smokeSprites = [];
    for (let i = 0; i < 6; i++) {
      const smMat = new THREE.SpriteMaterial({
        map: smokeTex,
        color: "#c8d2e8",
        transparent: true,
        opacity: 0.28,
        depthWrite: false,
      });
      const sp = new THREE.Sprite(smMat);
      sp.position.set(-0.98, 4.0 + i * 0.5, -0.35);
      cabin.add(sp);
      smokeSprites.push({ sprite: sp, mat: smMat, phase: i / 6 });
    }
    landmarkGroup.add(cabin);

    // Cozy campfire right beside chalet
    const fireX = 12.1;
    const fireY = ridgeHeight(fireX, 4) - 0.15;
    const fireHaloMat = new THREE.SpriteMaterial({
      map: haloTex,
      color: "#f0994f",
      transparent: true,
      opacity: 0.72,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const fireHalo = new THREE.Sprite(fireHaloMat);
    fireHalo.position.set(fireX, fireY + 0.35, -9.8);
    fireHalo.scale.set(4.8, 3.8, 1);
    landmarkGroup.add(fireHalo);

    const flame = new THREE.Mesh(
      new THREE.ConeGeometry(0.22, 0.68, 6),
      new THREE.MeshBasicMaterial({ color: "#ffd89e" })
    );
    flame.position.set(fireX, fireY + 0.32, -9.8);
    landmarkGroup.add(flame);

    // Flanking wooden lantern posts keeping bunting framed cleanly inside viewport
    const leftPoleX = 2.6;
    const leftPoleY = ridgeHeight(leftPoleX, 4) - 0.4;
    const leftPole = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.1, 3.2, 5), woodDarkMat);
    leftPole.position.set(leftPoleX, leftPoleY + 1.6, -10.2);
    landmarkGroup.add(leftPole);

    const rightPoleX = 17.6;
    const rightPoleY = ridgeHeight(rightPoleX, 4) - 0.4;
    const rightPole = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.11, 3.7, 5), woodDarkMat);
    rightPole.position.set(rightPoleX, rightPoleY + 1.85, -10.2);
    landmarkGroup.add(rightPole);

    // Festive fluttering bunting flags (Warm Gold, Terracotta, Cream, Slate — ZERO Teal)
    const buntingColors = ["#f0b36b", "#c96e5d", "#ede5d8", "#4d6396"];
    const buntingFlags = [];
    const buildBuntingSpan = (pStart, pEnd, sag, flagCount) => {
      const curvePts = [];
      for (let i = 0; i <= 16; i++) {
        const t = i / 16;
        const p = new THREE.Vector3().lerpVectors(pStart, pEnd, t);
        p.y -= Math.sin(t * Math.PI) * sag;
        curvePts.push(p);
      }
      landmarkGroup.add(
        new THREE.Line(
          new THREE.BufferGeometry().setFromPoints(curvePts),
          new THREE.LineBasicMaterial({ color: "#222e4f", transparent: true, opacity: 0.8 })
        )
      );

      const triGeo = new THREE.BufferGeometry();
      triGeo.setAttribute(
        "position",
        new THREE.BufferAttribute(
          new Float32Array([-0.22, 0, 0, 0.22, 0, 0, 0, -0.52, 0]),
          3
        )
      );

      for (let i = 1; i < flagCount; i++) {
        const t = i / flagCount;
        const p = new THREE.Vector3().lerpVectors(pStart, pEnd, t);
        p.y -= Math.sin(t * Math.PI) * sag;
        const flag = new THREE.Mesh(
          triGeo,
          new THREE.MeshBasicMaterial({
            color: buntingColors[i % buntingColors.length],
            side: THREE.DoubleSide,
          })
        );
        flag.position.copy(p);
        landmarkGroup.add(flag);
        buntingFlags.push({ mesh: flag, phase: i * 0.72 + pStart.x * 0.25 });

        if (i % 3 === 1) {
          const lantern = new THREE.Sprite(
            new THREE.SpriteMaterial({
              map: haloTex,
              color: "#f6c177",
              transparent: true,
              opacity: 0.85,
              blending: THREE.AdditiveBlending,
              depthWrite: false,
            })
          );
          lantern.position.set(p.x, p.y - 0.14, p.z + 0.06);
          lantern.scale.set(1.5, 1.5, 1);
          landmarkGroup.add(lantern);
        }
      }
    };

    buildBuntingSpan(
      new THREE.Vector3(leftPoleX, leftPoleY + 3.05, -10.1),
      new THREE.Vector3(chaletX - 1.7, chaletY + 2.15, -10.1),
      0.95,
      8
    );
    buildBuntingSpan(
      new THREE.Vector3(chaletX + 1.7, chaletY + 2.15, -10.1),
      new THREE.Vector3(rightPoleX, rightPoleY + 3.45, -10.1),
      1.15,
      9
    );

    scene.add(landmarkGroup);

    /* 9. Distant Flock of Minimalist V-Wing Birds gliding across open sky */
    const birdsGroup = new THREE.Group();
    const birdMat = new THREE.LineBasicMaterial({
      color: "#1b2645",
      transparent: true,
      opacity: 0.8,
    });
    const birds = [];
    for (let i = 0; i < 6; i++) {
      const bGeo = new THREE.BufferGeometry();
      bGeo.setAttribute(
        "position",
        new THREE.BufferAttribute(new Float32Array([-0.68, 0.2, 0, 0, 0, 0, 0.68, 0.2, 0]), 3)
      );
      const bLine = new THREE.Line(bGeo, birdMat);
      bLine.scale.setScalar(0.85 + (i % 3) * 0.22);
      birdsGroup.add(bLine);
      birds.push({
        mesh: bLine,
        geo: bGeo,
        offsetX: i * 2.1 - 5,
        offsetY: Math.sin(i * 1.9) * 1.1,
        phase: i * 1.1,
      });
    }
    birdsGroup.position.set(-14, 15.5, -62);
    scene.add(birdsGroup);

    /* 10. Luminous Multi-Plane Drifting Snowfall */
    const snowCount = 460;
    const snowPos = new Float32Array(snowCount * 3);
    const snowSize = new Float32Array(snowCount);
    const snowSpeed = new Float32Array(snowCount);
    const snowDrift = new Float32Array(snowCount);
    for (let i = 0; i < snowCount; i++) {
      snowPos[i * 3] = (hash1(i * 2.7) - 0.35) * 110;
      snowPos[i * 3 + 1] = hash1(i * 4.3) * 42 - 8;
      snowPos[i * 3 + 2] = -36 + hash1(i * 7.9) * 56;
      snowSize[i] = 2.4 + hash1(i * 9.1) * 4.6;
      snowSpeed[i] = 0.8 + hash1(i * 11.7) * 1.45;
      snowDrift[i] = hash1(i * 13.3) * Math.PI * 2;
    }
    const snowGeo = new THREE.BufferGeometry();
    snowGeo.setAttribute("position", new THREE.BufferAttribute(snowPos, 3));
    snowGeo.setAttribute("aSize", new THREE.BufferAttribute(snowSize, 1));
    const snowMat = new THREE.ShaderMaterial({
      uniforms: {
        uColor: { value: live.snowTint.clone() },
        uPR: { value: Math.min(window.devicePixelRatio || 1, 1.75) },
      },
      transparent: true,
      depthWrite: false,
      vertexShader: /* glsl */ `
        attribute float aSize;
        uniform float uPR;
        varying float vAlpha;
        void main() {
          vec4 mv = modelViewMatrix * vec4(position, 1.0);
          float dist = -mv.z;
          vAlpha = smoothstep(58.0, 10.0, dist) * 0.78;
          gl_PointSize = clamp(aSize * uPR * (28.0 / max(dist, 6.0)), 1.8, 9.5);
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
    scene.add(new THREE.Points(snowGeo, snowMat));

    /* 11. Smooth Scroll & Pointer State */
    let scrollTarget = 0;
    let scrollCurrent = 0;
    let ptrX = 0;
    let ptrY = 0;
    let smoothPtrX = 0;
    let smoothPtrY = 0;
    let windBias = 0;
    let prevPtrX = 0;
    let readyFired = false;
    let rafId = null;
    let clockTime = 0;
    let lastNow = performance.now();

    const updateScroll = () => {
      const maxScroll = Math.max(
        document.documentElement.scrollHeight - window.innerHeight,
        1
      );
      scrollTarget = Math.min(Math.max(window.scrollY / maxScroll, 0), 1);
    };
    updateScroll();

    const onPointerMove = (e) => {
      const nx = (e.clientX / window.innerWidth) * 2 - 1;
      const ny = (e.clientY / window.innerHeight) * 2 - 1;
      windBias = THREE.MathUtils.clamp(windBias + (nx - prevPtrX) * 2.4, -1.8, 1.8);
      prevPtrX = nx;
      ptrX = nx;
      ptrY = ny;
    };

    const onResize = () => {
      const sz = getSize();
      camera.aspect = sz.w / sz.h;
      camera.updateProjectionMatrix();
      renderer.setSize(sz.w, sz.h);
      const pr = Math.min(window.devicePixelRatio || 1, 1.75);
      renderer.setPixelRatio(pr);
      starMat.uniforms.uPR.value = pr;
      snowMat.uniforms.uPR.value = pr;
    };

    const onContextLost = (e) => {
      e.preventDefault();
      if (rafId) cancelAnimationFrame(rafId);
    };

    window.addEventListener("scroll", updateScroll, { passive: true });
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("resize", onResize, { passive: true });
    renderer.domElement.addEventListener("webglcontextlost", onContextLost);

    const applyPalette = () => {
      const m = moodRef.current;
      if (m === "twilight") {
        lerpPalette(PALETTES.twilight, PALETTES.twilight, 0, live);
      } else if (m === "alpenglow") {
        lerpPalette(PALETTES.alpenglow, PALETTES.alpenglow, 0, live);
      } else if (m === "midnight") {
        lerpPalette(PALETTES.midnight, PALETTES.midnight, 0, live);
      } else if (scrollCurrent < 0.42) {
        lerpPalette(PALETTES.twilight, PALETTES.bluehour, scrollCurrent / 0.42, live);
      } else {
        lerpPalette(
          PALETTES.bluehour,
          PALETTES.midnight,
          Math.min((scrollCurrent - 0.42) / 0.42, 1),
          live
        );
      }

      skyUniforms.uZenith.value.copy(live.zenith);
      skyUniforms.uMid.value.copy(live.mid);
      skyUniforms.uHorizon.value.copy(live.horizon);
      skyUniforms.uNadir.value.copy(live.nadir);
      skyUniforms.uSunGlow.value.copy(live.sunGlow);
      skyUniforms.uSunGlowAmt.value = live.sunGlowAmt;

      const isNarrow = camera.aspect < 0.85;
      const arcX = (isNarrow ? 18 : live.sunPos.x + 2) + scrollCurrent * 18;
      const arcY = live.sunPos.y + (isNarrow ? 11.5 : 6.2) + Math.sin(scrollCurrent * Math.PI) * 2.0;
      celestialGroup.position.set(arcX, arcY, live.sunPos.z);
      discMat.color.copy(live.sunDisc);
      haloMat.color.copy(live.sunGlow);
      haloMat.opacity = 0.5 + live.sunGlowAmt * 0.42;

      sunDir.set(arcX - camera.position.x, arcY - 2, live.sunPos.z).normalize();
      skyUniforms.uSunDir.value.copy(sunDir);

      cloudMat.uniforms.uColor.value.copy(live.cloud);
      cloudMat.uniforms.uRim.value.copy(live.cloudRim);
      starMat.uniforms.uOpacity.value = live.stars;
      birdMat.opacity = live.birds * 0.78;
      snowMat.uniforms.uColor.value.copy(live.snowTint);

      for (let i = 0; i < 6; i++) {
        ridgeUniformsList[i].uBaseColor.value.copy(live.ridges[i]);
        ridgeUniformsList[i].uRimColor.value.copy(live.ridgeRim[i]);
        ridgeUniformsList[i].uFogColor.value.copy(live.fog);
        ridgeUniformsList[i].uSunDir.value.copy(sunDir);
      }

      farPineMat.uniforms.uColor.value.copy(live.pine[0]);
      farPineMat.uniforms.uRimColor.value.copy(live.ridgeRim[3]);
      farPineMat.uniforms.uSunDir.value.copy(sunDir);
      nearPineMat.uniforms.uColor.value.copy(live.pine[1]);
      nearPineMat.uniforms.uRimColor.value.copy(live.ridgeRim[4]);
      nearPineMat.uniforms.uSunDir.value.copy(sunDir);
      roofSnowMat.color.copy(live.ridgeRim[3]).lerp(live.snowTint, 0.52);
    };

    const animate = (now) => {
      rafId = requestAnimationFrame(animate);
      if (document.hidden) return;

      const dt = Math.min((now - lastNow) / 1000, 0.05);
      lastNow = now;
      const isPaused = pausedRef.current;

      if (!isPaused) clockTime += dt;

      scrollCurrent = THREE.MathUtils.lerp(scrollCurrent, scrollTarget, 0.075);
      smoothPtrX = THREE.MathUtils.lerp(smoothPtrX, ptrX, 0.055);
      smoothPtrY = THREE.MathUtils.lerp(smoothPtrY, ptrY, 0.055);
      windBias = THREE.MathUtils.lerp(windBias, 0, dt * 1.4);

      const isNarrow = camera.aspect < 0.85;
      // On narrow mobile screens, pull back slightly & center cleanly around chalet & open sky
      const baseX = isNarrow ? 6.5 : 0.0;
      const baseZ = isNarrow ? 38.0 : 28.0;
      const baseY = isNarrow ? 7.2 : 8.2;

      camera.position.x = baseX + scrollCurrent * 22.0 + smoothPtrX * 1.9;
      camera.position.y = baseY - scrollCurrent * 1.6 - smoothPtrY * 0.7;
      camera.position.z = baseZ - scrollCurrent * 2.5;
      camera.lookAt(
        camera.position.x + (isNarrow ? 1.5 : 2.2) + smoothPtrX * 1.0,
        (isNarrow ? 7.0 : 7.6) - scrollCurrent * 1.4 - smoothPtrY * 0.4,
        -26
      );

      skyDome.position.copy(camera.position);

      applyPalette();

      starMat.uniforms.uTime.value = clockTime;

      if (!isPaused) {
        for (const c of clouds) {
          c.mesh.position.x += c.speed * dt;
          if (c.mesh.position.x > 130) c.mesh.position.x = -95;
        }
      }

      if (!isPaused && live.stars > 0.35) {
        for (const s of shootingStars) {
          if (!s.active) {
            s.timer -= dt;
            if (s.timer <= 0) {
              s.active = true;
              s.progress = 0;
              s.startX = camera.position.x - 16 + Math.random() * 44;
              s.startY = 25 + Math.random() * 14;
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

      // Soft organic chimney smoke wisps
      for (const s of smokeSprites) {
        const cycle = (s.phase + clockTime * 0.13) % 1;
        s.sprite.position.x = -0.98 + cycle * (2.1 + windBias * 0.8);
        s.sprite.position.y = 3.9 + cycle * 3.6;
        const sc = 0.8 + cycle * 2.2;
        s.sprite.scale.set(sc, sc, 1);
        s.mat.opacity = Math.sin(cycle * Math.PI) * 0.28;
      }

      const fireFlicker = 1 + Math.sin(clockTime * 7.2) * 0.08 + Math.cos(clockTime * 11.4) * 0.04;
      fireHalo.scale.set(4.8 * fireFlicker, 3.8 * fireFlicker, 1);
      flame.scale.set(1, fireFlicker, 1);

      for (const f of buntingFlags) {
        f.mesh.rotation.z =
          0.08 + Math.sin(clockTime * 2.8 + f.phase) * 0.12 + windBias * 0.2;
      }

      if (!isPaused && live.birds > 0.05) {
        birdsGroup.position.x += dt * 2.2;
        if (birdsGroup.position.x > camera.position.x + 80) {
          birdsGroup.position.x = camera.position.x - 80;
        }
        birdsGroup.position.y = 16.5 + Math.sin(clockTime * 0.35) * 1.2;
        for (const b of birds) {
          const flap = Math.sin(clockTime * 5.2 + b.phase) * 0.32;
          const posArr = b.geo.attributes.position.array;
          posArr[1] = 0.08 + flap;
          posArr[7] = 0.08 + flap;
          b.geo.attributes.position.needsUpdate = true;
          b.mesh.position.set(b.offsetX, b.offsetY + Math.sin(clockTime * 1.4 + b.phase) * 0.22, 0);
        }
      }

      if (!isPaused) {
        const sp = snowGeo.attributes.position.array;
        const wind = 1.65 + windBias * 2.2;
        for (let i = 0; i < snowCount; i++) {
          sp[i * 3] += (wind + Math.sin(clockTime * 0.9 + snowDrift[i]) * 0.65) * dt;
          sp[i * 3 + 1] -= snowSpeed[i] * 1.4 * dt;
          if (sp[i * 3 + 1] < -10) {
            sp[i * 3 + 1] = 32;
            sp[i * 3] = camera.position.x + (hash1(i * 17.3 + clockTime) - 0.5) * 98;
          }
          if (sp[i * 3] > camera.position.x + 56) sp[i * 3] -= 112;
          if (sp[i * 3] < camera.position.x - 56) sp[i * 3] += 112;
        }
        snowGeo.attributes.position.needsUpdate = true;
      }

      renderer.render(scene, camera);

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
      window.removeEventListener("resize", onResize);
      renderer.domElement.removeEventListener("webglcontextlost", onContextLost);
      scene.traverse((obj) => {
        if (obj.geometry) obj.geometry.dispose();
        if (obj.material) {
          if (Array.isArray(obj.material)) obj.material.forEach((m) => m.dispose());
          else obj.material.dispose();
        }
      });
      haloTex.dispose();
      smokeTex.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [setSceneReady]);

  return (
    <div
      className="fixed inset-0 z-0 pointer-events-none overflow-hidden"
      aria-hidden="true"
    >
      {/* Frame-1 Instant Painterly Alto Fallback Poster */}
      <div className="alto-fallback-poster absolute inset-0" />
      <svg
        viewBox="0 0 1440 900"
        preserveAspectRatio="xMidYMax slice"
        className="absolute inset-0 w-full h-full opacity-90"
      >
        <circle cx="1100" cy="240" r="46" fill="#ffebd1" opacity="0.9" />
        <path
          d="M0 640 L180 560 L370 615 L590 500 L820 595 L1050 475 L1260 570 L1440 520 L1440 900 L0 900 Z"
          fill="#22325a"
        />
        <path
          d="M0 705 L230 620 L460 680 L710 580 L960 660 L1210 585 L1440 655 L1440 900 L0 900 Z"
          fill="#152242"
        />
        <path
          d="M0 770 L320 695 L640 755 L920 685 L1220 740 L1440 685 L1440 900 L0 900 Z"
          fill="#0b152c"
        />
      </svg>

      {/* Live Full-3D Alto Alpine World */}
      <div ref={containerRef} className="absolute inset-0" />

      {/* Delicate edge vignette preserving full open twilight/alpenglow sky */}
      <div className="alto-readability-scrim absolute inset-0" />
    </div>
  );
}
