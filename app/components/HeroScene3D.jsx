"use client";

import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";

/**
 * Optical Identity Monolith — live Three.js centerpiece merging
 * SSO identity layers (nested sapphire rings & trust nodes)
 * with camera shutter geometry (6 beveled iris blades).
 *
 * Uses RoomEnvironment + PMREMGenerator reflections, AgXToneMapping,
 * warm/cool studio key lighting, zero floating blobs, and pauses off-screen.
 */
export default function HeroScene3D({ exploded = false, onReady }) {
  const hostRef = useRef(null);
  const explodedRef = useRef(exploded);
  const [webglReady, setWebglReady] = useState(false);

  useEffect(() => {
    explodedRef.current = exploded;
  }, [exploded]);

  useEffect(() => {
    const container = hostRef.current;
    if (!container) return;

    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let renderer;

    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: "high-performance",
      });
    } catch {
      return; // Fallback SVG poster remains visible
    }

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    renderer.setPixelRatio(dpr);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.AgXToneMapping;
    renderer.toneMappingExposure = 1.18;
    renderer.setClearColor(0x000000, 0);

    const canvas = renderer.domElement;
    canvas.setAttribute("aria-hidden", "true");
    canvas.style.width = "100%";
    canvas.style.height = "100%";
    canvas.style.display = "block";
    container.appendChild(canvas);

    const scene = new THREE.Scene();

    // Long editorial lens (32 deg) — calm hardware photography feel with full headroom for orbital arcs
    const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 40);
    camera.position.set(0, 0.22, 10.15);

    // Procedural studio reflections so metals & glass catch authentic highlights
    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTexture = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTexture;

    // Two-source cinematography: cool ice-cerulean rim + warm champagne key
    const hemi = new THREE.HemisphereLight(0x8db8ee, 0x091628, 0.55);
    scene.add(hemi);

    const warmKey = new THREE.DirectionalLight(0xffe1bd, 2.35);
    warmKey.position.set(5.2, 4.4, 5.5);
    scene.add(warmKey);

    const coolRim = new THREE.DirectionalLight(0x64dfd2, 2.1);
    coolRim.position.set(-5.8, 2.0, -3.2);
    scene.add(coolRim);

    const backEdge = new THREE.DirectionalLight(0x4b8dff, 1.35);
    backEdge.position.set(0.5, -5.0, -4.0);
    scene.add(backEdge);

    // Root rig
    const rig = new THREE.Group();
    rig.position.set(0, 0.08, 0);
    rig.rotation.x = -0.14;
    rig.rotation.y = -0.22;
    scene.add(rig);

    // ---- Materials ----
    const anodizedNavy = new THREE.MeshPhysicalMaterial({
      color: 0x0e213d,
      metalness: 0.78,
      roughness: 0.32,
      clearcoat: 0.35,
      clearcoatRoughness: 0.28,
    });

    const brushedSteel = new THREE.MeshPhysicalMaterial({
      color: 0x8ea9c9,
      metalness: 0.94,
      roughness: 0.26,
      clearcoat: 0.2,
    });

    const darkTitanium = new THREE.MeshPhysicalMaterial({
      color: 0x162944,
      metalness: 0.88,
      roughness: 0.36,
    });

    const warmBrass = new THREE.MeshPhysicalMaterial({
      color: 0xe2c396,
      metalness: 0.96,
      roughness: 0.22,
    });

    const opticalGlass = new THREE.MeshPhysicalMaterial({
      color: 0x8ac9f5,
      metalness: 0.08,
      roughness: 0.08,
      transmission: 0.72,
      thickness: 0.45,
      ior: 1.52,
      transparent: true,
      opacity: 0.92,
      attenuationColor: new THREE.Color(0x1f6aa5),
      attenuationDistance: 2.2,
    });

    const seaGlassEdge = new THREE.MeshStandardMaterial({
      color: 0x64dfd2,
      emissive: 0x64dfd2,
      emissiveIntensity: 1.15,
      metalness: 0.2,
      roughness: 0.15,
    });

    const sapphireCoreMat = new THREE.MeshPhysicalMaterial({
      color: 0x0c345e,
      metalness: 0.18,
      roughness: 0.08,
      clearcoat: 1.0,
      clearcoatRoughness: 0.05,
      reflectivity: 0.95,
      emissive: 0x0a3b5c,
      emissiveIntensity: 0.45,
    });

    // Helper: extruded beveled ring
    const createBeveledRing = (outerR, innerR, depth, material, segments = 72) => {
      const shape = new THREE.Shape();
      shape.absarc(0, 0, outerR, 0, Math.PI * 2, false);
      const hole = new THREE.Path();
      hole.absarc(0, 0, innerR, 0, Math.PI * 2, true);
      shape.holes.push(hole);

      const geom = new THREE.ExtrudeGeometry(shape, {
        depth,
        bevelEnabled: true,
        bevelThickness: 0.035,
        bevelSize: 0.03,
        bevelSegments: 4,
        curveSegments: segments,
      });
      geom.center();
      return new THREE.Mesh(geom, material);
    };

    // ---- Layer 1: Outer precision lens barrel ----
    const outerGroup = new THREE.Group();
    const outerBarrel = createBeveledRing(2.18, 1.84, 0.34, anodizedNavy);
    outerGroup.add(outerBarrel);

    const outerBezelTrim = new THREE.Mesh(
      new THREE.TorusGeometry(2.01, 0.014, 14, 96),
      brushedSteel
    );
    outerBezelTrim.position.z = 0.205;
    outerGroup.add(outerBezelTrim);

    // 36 instanced machined lens tick marks around outer face (1 draw call)
    const tickGeom = new THREE.BoxGeometry(0.018, 0.1, 0.02);
    const ticks = new THREE.InstancedMesh(tickGeom, warmBrass, 36);
    const dummy = new THREE.Object3D();
    for (let i = 0; i < 36; i++) {
      const angle = (i / 36) * Math.PI * 2;
      const major = i % 3 === 0;
      const r = 1.98;
      dummy.position.set(Math.cos(angle) * r, Math.sin(angle) * r, 0.215);
      dummy.rotation.set(0, 0, angle - Math.PI / 2);
      dummy.scale.set(major ? 1.35 : 0.75, major ? 1.25 : 0.65, 1);
      dummy.updateMatrix();
      ticks.setMatrixAt(i, dummy.matrix);
    }
    ticks.instanceMatrix.needsUpdate = true;
    outerGroup.add(ticks);
    rig.add(outerGroup);

    // ---- Layer 2: Mid Optical Glass Identity Ring ----
    const glassGroup = new THREE.Group();
    const glassRing = createBeveledRing(1.76, 1.34, 0.14, opticalGlass);
    glassGroup.add(glassRing);

    const innerGlowSeam = new THREE.Mesh(
      new THREE.TorusGeometry(1.36, 0.011, 12, 88),
      seaGlassEdge
    );
    glassGroup.add(innerGlowSeam);
    rig.add(glassGroup);

    // ---- Layer 3: Inner Mechanical 6-Blade Iris Shutter ----
    const irisGroup = new THREE.Group();
    const irisRingHousing = createBeveledRing(1.32, 1.12, 0.18, darkTitanium);
    irisGroup.add(irisRingHousing);

    const bladeShape = new THREE.Shape();
    bladeShape.moveTo(0, 0);
    bladeShape.quadraticCurveTo(0.45, 0.1, 0.92, 0.36);
    bladeShape.lineTo(0.76, 0.66);
    bladeShape.quadraticCurveTo(0.32, 0.42, 0, 0.22);
    bladeShape.closePath();

    const bladeGeom = new THREE.ExtrudeGeometry(bladeShape, {
      depth: 0.025,
      bevelEnabled: true,
      bevelThickness: 0.006,
      bevelSize: 0.006,
      bevelSegments: 2,
    });
    bladeGeom.center();

    const bladePivots = [];
    for (let i = 0; i < 6; i++) {
      const pivot = new THREE.Group();
      const angle = (i / 6) * Math.PI * 2;
      pivot.rotation.z = angle;

      const blade = new THREE.Mesh(bladeGeom, i % 2 === 0 ? brushedSteel : darkTitanium);
      blade.position.set(0.62, 0.16, i * 0.003 - 0.01);
      blade.rotation.z = -0.35;
      pivot.add(blade);
      irisGroup.add(pivot);
      bladePivots.push({ pivot, blade, baseZ: -0.35 });
    }
    rig.add(irisGroup);

    // ---- Layer 4: Faceted Central Sapphire Identity Core ----
    const coreGroup = new THREE.Group();
    const coreOcta = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.46, 0),
      sapphireCoreMat
    );
    coreOcta.scale.set(1, 1, 0.82);
    coreGroup.add(coreOcta);

    const coreHalo = new THREE.Mesh(
      new THREE.TorusGeometry(0.56, 0.012, 12, 64),
      seaGlassEdge
    );
    coreGroup.add(coreHalo);

    const coreWire = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.58, 0),
      new THREE.MeshBasicMaterial({
        color: 0x92a7c4,
        wireframe: true,
        transparent: true,
        opacity: 0.24,
      })
    );
    coreWire.scale.set(1, 1, 0.82);
    coreGroup.add(coreWire);
    rig.add(coreGroup);

    // ---- Orbital Trust Rings & App Nodes (LastBenchScholar ecosystem) ----
    const orbitGroup = new THREE.Group();
    const orbitConfigs = [
      { radius: 2.55, tiltX: 1.08, tiltY: 0.42, speed: 0.22, color: 0x64dfd2, nodeAngle: 0.4 },
      { radius: 2.78, tiltX: 0.68, tiltY: -0.82, speed: -0.17, color: 0xe2c396, nodeAngle: 2.2 },
      { radius: 2.42, tiltX: -0.95, tiltY: 0.25, speed: 0.14, color: 0x8ea9c9, nodeAngle: 4.1 },
    ];

    const orbits = orbitConfigs.map((cfg) => {
      const g = new THREE.Group();
      g.rotation.set(cfg.tiltX, cfg.tiltY, 0);

      const lineRing = new THREE.Mesh(
        new THREE.TorusGeometry(cfg.radius, 0.0055, 8, 128),
        new THREE.MeshBasicMaterial({
          color: 0x92a7c4,
          transparent: true,
          opacity: 0.26,
        })
      );
      g.add(lineRing);

      const node = new THREE.Mesh(
        new THREE.OctahedronGeometry(0.068, 1),
        new THREE.MeshStandardMaterial({
          color: cfg.color,
          emissive: cfg.color,
          emissiveIntensity: 0.65,
          metalness: 0.8,
          roughness: 0.2,
        })
      );
      node.position.set(
        Math.cos(cfg.nodeAngle) * cfg.radius,
        Math.sin(cfg.nodeAngle) * cfg.radius,
        0
      );
      g.add(node);

      orbitGroup.add(g);
      return { g, node, radius: cfg.radius, speed: cfg.speed, angle: cfg.nodeAngle };
    });
    rig.add(orbitGroup);

    // ---- Resize handling ----
    const resize = () => {
      const rect = container.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      camera.aspect = rect.width / rect.height;
      // Fit sculpture cleanly on narrower mobile/tablet containers
      const compactScale = rect.width < 460 ? 1.02 : 1;
      rig.scale.setScalar(compactScale);
      camera.updateProjectionMatrix();
      renderer.setSize(rect.width, rect.height, false);
    };

    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(container);

    // ---- Interaction state ----
    let targetX = 0;
    let targetY = 0;
    let smoothX = 0;
    let smoothY = 0;
    let scrollFactor = 0;
    let explodeMix = explodedRef.current ? 1 : 0;
    let visible = true;
    let rafId = 0;

    const onPointerMove = (e) => {
      if (prefersReduced) return;
      const nx = (e.clientX / window.innerWidth) * 2 - 1;
      const ny = (e.clientY / window.innerHeight) * 2 - 1;
      targetX = nx * 0.42;
      targetY = ny * 0.28;
    };

    const onScroll = () => {
      const y = window.scrollY;
      scrollFactor = Math.max(0, Math.min(1, y / Math.max(window.innerHeight * 0.85, 500)));
    };

    const io = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting;
      },
      { threshold: 0.02 }
    );
    io.observe(container);

    const onContextLost = (e) => {
      e.preventDefault();
      cancelAnimationFrame(rafId);
    };
    canvas.addEventListener("webglcontextlost", onContextLost);
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();

    // Render first frame immediately
    const clock = new THREE.Clock();
    const renderFrame = () => {
      rafId = requestAnimationFrame(renderFrame);
      if (!visible) return;

      const dt = Math.min(clock.getDelta(), 0.05);
      const t = clock.elapsedTime;

      smoothX += (targetX - smoothX) * Math.min(1, dt * 4.5);
      smoothY += (targetY - smoothY) * Math.min(1, dt * 4.5);

      const targetExplode = explodedRef.current ? 1 : Math.min(1, scrollFactor * 1.15);
      explodeMix += (targetExplode - explodeMix) * Math.min(1, dt * 5.2);

      // Gentle breathing lean
      const idleY = prefersReduced ? 0 : Math.sin(t * 0.35) * 0.09;
      const idleX = prefersReduced ? 0 : Math.cos(t * 0.28) * 0.05;

      rig.rotation.y = -0.22 + smoothX + idleY + explodeMix * 0.26;
      rig.rotation.x = -0.14 + smoothY + idleX + explodeMix * 0.08;

      // Exploded hardware separation along Z
      outerGroup.position.z = -0.45 * explodeMix;
      glassGroup.position.z = 0.28 * explodeMix;
      irisGroup.position.z = 0.88 * explodeMix;
      coreGroup.position.z = 1.48 * explodeMix;

      if (!prefersReduced) {
        glassGroup.rotation.z = t * 0.14;
        irisGroup.rotation.z = -t * 0.11;
        coreOcta.rotation.y = t * 0.45;
        coreOcta.rotation.x = t * 0.26;
        coreWire.rotation.y = -t * 0.24;
        coreHalo.rotation.x = Math.sin(t * 0.4) * 0.25;
      }

      // Iris aperture opens subtly on explode or pointer move
      const apertureOpen = Math.min(0.45, explodeMix * 0.32 + Math.abs(smoothX) * 0.28);
      bladePivots.forEach(({ blade, baseZ }) => {
        blade.rotation.z = baseZ - apertureOpen;
      });

      // Orbital node travel
      if (!prefersReduced) {
        orbits.forEach((o) => {
          o.angle += dt * o.speed;
          o.node.position.set(
            Math.cos(o.angle) * o.radius,
            Math.sin(o.angle) * o.radius,
            0
          );
        });
      }

      renderer.render(scene, camera);
    };

    renderFrame();
    setWebglReady(true);
    onReady?.();

    return () => {
      cancelAnimationFrame(rafId);
      io.disconnect();
      ro.disconnect();
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("scroll", onScroll);
      canvas.removeEventListener("webglcontextlost", onContextLost);
      envTexture.dispose();
      pmrem.dispose();
      scene.traverse((obj) => {
        if (obj.geometry) obj.geometry.dispose();
        if (obj.material) {
          if (Array.isArray(obj.material)) obj.material.forEach((m) => m.dispose());
          else obj.material.dispose();
        }
      });
      renderer.dispose();
      if (canvas.parentNode === container) container.removeChild(canvas);
    };
  }, [onReady]);

  return (
    <div
      ref={hostRef}
      className="relative w-full h-full flex items-center justify-center"
    >
      {/* Static architectural SVG aperture poster — instant LCP & reduced-motion fallback */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 flex items-center justify-center transition-opacity duration-700 ${
          webglReady ? "opacity-0" : "opacity-100"
        }`}
      >
        <svg viewBox="0 0 420 420" className="w-[82%] max-w-[420px] aspect-square">
          <defs>
            <radialGradient id="coreGlow" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#64dfd2" stopOpacity="0.35" />
              <stop offset="55%" stopColor="#1b4d82" stopOpacity="0.18" />
              <stop offset="100%" stopColor="#071324" stopOpacity="0" />
            </radialGradient>
          </defs>
          <circle cx="210" cy="210" r="190" fill="url(#coreGlow)" />
          <circle cx="210" cy="210" r="142" fill="none" stroke="rgba(146,178,224,0.28)" strokeWidth="1" />
          <circle cx="210" cy="210" r="108" fill="none" stroke="rgba(100,223,210,0.4)" strokeWidth="1.2" />
          <circle cx="210" cy="210" r="68" fill="none" stroke="rgba(229,201,161,0.35)" strokeWidth="1" />
          <polygon points="210,170 245,210 210,250 175,210" fill="#0d2b4d" stroke="#64dfd2" strokeWidth="1.2" />
        </svg>
      </div>
    </div>
  );
}
