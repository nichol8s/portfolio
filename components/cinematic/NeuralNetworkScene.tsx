"use client";

import { useEffect, useRef, type RefObject } from "react";
import type { SceneState } from "./useChoreography";

const ACCENT_HEX = ["#F5E642", "#FFB52E", "#FFF45C", "#B88A24"];
const SECONDARY_HEX = ["#FFF45C", "#F5E642", "#FFB52E", "#FFFBE0"];

// Dramatic 6-act scroll-controlled camera & neural core narrative
// [progress, xDesktop, yDesktop, zCam, scaleDesktop, helixMix, spreadMult]
const SCENE_ACTS = [
  [0.0, 2.05, 0.06, 9.8, 1.06, 0.0, 1.0],      // Home: vibrant neural hero
  [0.14, 0.0, 0.05, 6.7, 1.38, 0.0, 1.28],     // Hero -> About DIVE into core!
  [0.32, 0.0, 0.0, 9.4, 1.08, 0.85, 1.0],      // Education: helix wraps timeline spine
  [0.52, -1.6, 0.06, 9.0, 1.12, 0.15, 1.12],   // Expertise: vibrant cluster alongside topology
  [0.72, 0.4, -0.1, 12.2, 0.94, 0.0, 1.18],    // Projects: wide pullback behind horizontal stage
  [1.0, 1.5, 0.0, 8.6, 1.24, 0.0, 0.72],       // Contact: CONVERGE tightly into closing centerpiece!
] as const;

/**
 * High-impact persistent WebGL 3D Neural Network & AI Core.
 * Drives unmistakable cinematic transformations across the entire scroll journey:
 * - Intro assembly bloom (nodes expand outward from core as loader opens)
 * - 6-act camera dive, helix spread, discipline shockwave, pullback, & closing convergence
 * - Brighter luminous nodes, flowing energy pulses, and dramatic cursor-responsive tilt
 * - Respects OS reduced-motion unless user explicitly enables Full Motion override
 */
export default function NeuralNetworkScene({
  state,
  forceMotion = false,
  introReady = true,
}: {
  state: RefObject<SceneState>;
  forceMotion?: boolean;
  introReady?: boolean;
}) {
  const hostRef = useRef<HTMLDivElement>(null);
  const forceMotionRef = useRef(forceMotion);
  const introReadyRef = useRef(introReady);

  useEffect(() => {
    forceMotionRef.current = forceMotion;
    introReadyRef.current = introReady;
    window.dispatchEvent(new Event("portfolio-scene-change"));
  }, [forceMotion, introReady]);

  useEffect(() => {
    let disposed = false;
    let cleanup = () => {};

    import("three")
      .then((THREE) => {
        if (disposed || !hostRef.current) return;
        const element = hostRef.current;

        let renderer: InstanceType<typeof THREE.WebGLRenderer>;
        try {
          renderer = new THREE.WebGLRenderer({
            alpha: true,
            antialias: true,
            powerPreference: "low-power",
          });
        } catch {
          element.dataset.fallback = "true";
          return;
        }

        element.appendChild(renderer.domElement);

        const scene = new THREE.Scene();
        const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 80);
        camera.position.set(0, 0, 14.5);

        const rootGroup = new THREE.Group();
        scene.add(rootGroup);

        const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
        const finePointer = window.matchMedia("(pointer: fine)");
        const isMobile =
          window.innerWidth < 768 || (window.innerHeight < 500 && !finePointer.matches);
        const nav = navigator as Navigator & { deviceMemory?: number };
        const isLowPower =
          isMobile && ((nav.deviceMemory ?? 8) <= 4 || (nav.hardwareConcurrency ?? 8) <= 4);

        // Crisp luminous radial sprite texture (white-yellow plasma core with burnished falloff)
        const glowCanvas = document.createElement("canvas");
        glowCanvas.width = 64;
        glowCanvas.height = 64;
        const gctx = glowCanvas.getContext("2d");
        if (gctx) {
          const grad = gctx.createRadialGradient(32, 32, 0, 32, 32, 32);
          grad.addColorStop(0, "rgba(255, 251, 224, 1)");
          grad.addColorStop(0.2, "rgba(255, 244, 92, 0.88)");
          grad.addColorStop(0.48, "rgba(245, 230, 66, 0.24)");
          grad.addColorStop(1, "rgba(184, 138, 36, 0)");
          gctx.fillStyle = grad;
          gctx.fillRect(0, 0, 64, 64);
        }
        const glowTexture = new THREE.CanvasTexture(glowCanvas);

        // --- Central Living Plasma-Yellow AI Reactor Core ---
        const coreGroup = new THREE.Group();
        rootGroup.add(coreGroup);

        // 1. Emissive inner reactor sphere (custom GLSL: #FFFBE0 core -> #F5E642 plasma -> #B88A24 Fresnel)
        const innerCoreGeo = new THREE.SphereGeometry(
          0.62,
          isMobile ? 24 : 40,
          isMobile ? 24 : 40
        );
        const coreUniforms = {
          uTime: { value: 0 },
          uEnergy: { value: 0 },
          uCenter: { value: new THREE.Color("#FFFBE0") },
          uMid: { value: new THREE.Color("#F5E642") },
          uOuter: { value: new THREE.Color("#B88A24") },
        };
        const innerCoreMat = new THREE.ShaderMaterial({
          uniforms: coreUniforms,
          transparent: true,
          depthWrite: true,
          vertexShader: `
            varying vec3 vNormal;
            varying vec3 vViewPos;
            varying vec3 vLocalPos;
            void main() {
              vLocalPos = position;
              vec4 mv = modelViewMatrix * vec4(position, 1.0);
              vNormal = normalize(normalMatrix * normal);
              vViewPos = -mv.xyz;
              gl_Position = projectionMatrix * mv;
            }
          `,
          fragmentShader: `
            uniform float uTime;
            uniform float uEnergy;
            uniform vec3 uCenter;
            uniform vec3 uMid;
            uniform vec3 uOuter;
            varying vec3 vNormal;
            varying vec3 vViewPos;
            varying vec3 vLocalPos;
            void main() {
              vec3 n = normalize(vNormal);
              vec3 v = normalize(vViewPos);
              float ndotv = clamp(dot(n, v), 0.0, 1.0);
              float fresnel = pow(1.0 - ndotv, 2.2);

              // Subtle animated energy veins flowing across the reactor core
              float wave = sin(vLocalPos.y * 9.0 - uTime * 2.4 + sin(vLocalPos.x * 6.0 + uTime * 1.4)) * 0.5 + 0.5;
              float band = pow(wave, 3.0) * 0.35;

              float coreHot = pow(ndotv, 2.6);
              vec3 col = mix(uOuter * 0.45, uMid, smoothstep(0.05, 0.72, ndotv));
              col = mix(col, uCenter, coreHot * (0.72 + uEnergy * 0.28));
              col += uMid * (band * (0.55 + uEnergy * 0.45));
              col += uOuter * fresnel * (0.75 + uEnergy * 0.5);

              // Controlled emission without overexposure
              col *= (0.86 + uEnergy * 0.32);
              float alpha = clamp(0.84 + fresnel * 0.16, 0.0, 1.0);
              gl_FragColor = vec4(col, alpha);
            }
          `,
        });
        const innerCoreMesh = new THREE.Mesh(innerCoreGeo, innerCoreMat);
        coreGroup.add(innerCoreMesh);

        // 2. Inner luminous energy shell wrapping closely around the reactor
        const shellGeo = new THREE.SphereGeometry(
          0.71,
          isMobile ? 20 : 32,
          isMobile ? 20 : 32
        );
        const shellUniforms = {
          uEnergy: { value: 0 },
          uColor: { value: new THREE.Color("#F5E642") },
          uRim: { value: new THREE.Color("#FFB52E") },
        };
        const shellMat = new THREE.ShaderMaterial({
          uniforms: shellUniforms,
          transparent: true,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
          side: THREE.FrontSide,
          vertexShader: `
            varying vec3 vNormal;
            varying vec3 vViewPos;
            void main() {
              vec4 mv = modelViewMatrix * vec4(position, 1.0);
              vNormal = normalize(normalMatrix * normal);
              vViewPos = -mv.xyz;
              gl_Position = projectionMatrix * mv;
            }
          `,
          fragmentShader: `
            uniform float uEnergy;
            uniform vec3 uColor;
            uniform vec3 uRim;
            varying vec3 vNormal;
            varying vec3 vViewPos;
            void main() {
              float ndotv = clamp(dot(normalize(vNormal), normalize(vViewPos)), 0.0, 1.0);
              float rim = pow(1.0 - ndotv, 1.9);
              float centerGlow = pow(ndotv, 3.0) * 0.28;
              vec3 col = mix(uColor, uRim, rim);
              float alpha = (rim * 0.5 + centerGlow) * (0.68 + uEnergy * 0.42);
              gl_FragColor = vec4(col, alpha);
            }
          `,
        });
        coreGroup.add(new THREE.Mesh(shellGeo, shellMat));

        // 3. Controlled selective bloom halo sprite (tight plasma core falloff, no foggy blob)
        const haloCanvas = document.createElement("canvas");
        haloCanvas.width = 128;
        haloCanvas.height = 128;
        const hctx = haloCanvas.getContext("2d");
        if (hctx) {
          const hg = hctx.createRadialGradient(64, 64, 4, 64, 64, 64);
          hg.addColorStop(0, "rgba(255, 251, 224, 0.68)");
          hg.addColorStop(0.18, "rgba(245, 230, 66, 0.36)");
          hg.addColorStop(0.42, "rgba(255, 181, 46, 0.12)");
          hg.addColorStop(0.72, "rgba(184, 138, 36, 0.03)");
          hg.addColorStop(1, "rgba(184, 138, 36, 0)");
          hctx.fillStyle = hg;
          hctx.fillRect(0, 0, 128, 128);
        }
        const haloTexture = new THREE.CanvasTexture(haloCanvas);
        const haloMat = new THREE.SpriteMaterial({
          map: haloTexture,
          transparent: true,
          opacity: 0.76,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        });
        const haloSprite = new THREE.Sprite(haloMat);
        haloSprite.scale.set(3.15, 3.15, 1);
        coreGroup.add(haloSprite);

        // 4. Glowing wireframe shells + luminous vertex intersection nodes
        const wireGeo = new THREE.IcosahedronGeometry(0.84, 1);
        const wireMat = new THREE.MeshBasicMaterial({
          color: "#F5E642",
          wireframe: true,
          transparent: true,
          opacity: 0.56,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        });
        const wireMesh = new THREE.Mesh(wireGeo, wireMat);
        coreGroup.add(wireMesh);

        // Extract unique vertices from wireGeo for crisp glowing edge intersections
        const wirePosAttr = wireGeo.attributes.position;
        const uniqueVerts = new Map<string, [number, number, number]>();
        for (let i = 0; i < wirePosAttr.count; i++) {
          const x = wirePosAttr.getX(i);
          const y = wirePosAttr.getY(i);
          const z = wirePosAttr.getZ(i);
          const key = `${x.toFixed(3)},${y.toFixed(3)},${z.toFixed(3)}`;
          if (!uniqueVerts.has(key)) uniqueVerts.set(key, [x, y, z]);
        }
        const vertexArr = new Float32Array(uniqueVerts.size * 3);
        let vi = 0;
        uniqueVerts.forEach(([x, y, z]) => {
          vertexArr[vi++] = x;
          vertexArr[vi++] = y;
          vertexArr[vi++] = z;
        });
        const wireVertsGeo = new THREE.BufferGeometry();
        wireVertsGeo.setAttribute("position", new THREE.BufferAttribute(vertexArr, 3));
        const wireVertsMat = new THREE.PointsMaterial({
          color: "#FFFBE0",
          size: isMobile ? 0.15 : 0.17,
          map: glowTexture,
          transparent: true,
          opacity: 0.9,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
          sizeAttenuation: true,
        });
        const wireVerts = new THREE.Points(wireVertsGeo, wireVertsMat);
        wireMesh.add(wireVerts);

        const outerWireGeo = new THREE.IcosahedronGeometry(1.18, 1);
        const outerWireMat = new THREE.MeshBasicMaterial({
          color: "#B88A24",
          wireframe: true,
          transparent: true,
          opacity: 0.28,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        });
        const outerWire = new THREE.Mesh(outerWireGeo, outerWireMat);
        coreGroup.add(outerWire);

        // 5. Periodic ambient energy wave rings emitted outward from the core
        const ambientWaveGeo = new THREE.RingGeometry(0.76, 0.81, isMobile ? 48 : 72);
        const ambientWaves = [0, 0.5].map((phase) => {
          const mat = new THREE.MeshBasicMaterial({
            color: "#F5E642",
            side: THREE.DoubleSide,
            transparent: true,
            opacity: 0,
            blending: THREE.AdditiveBlending,
            depthWrite: false,
          });
          const mesh = new THREE.Mesh(ambientWaveGeo, mat);
          rootGroup.add(mesh);
          return { mesh, mat, phase };
        });

        // Expanding shockwave ring triggered on discipline change, click, or touch
        const shockGeo = new THREE.RingGeometry(0.88, 1.0, isMobile ? 48 : 72);
        const shockMat = new THREE.MeshBasicMaterial({
          color: "#FFF45C",
          side: THREE.DoubleSide,
          transparent: true,
          opacity: 0,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        });
        const shockRing = new THREE.Mesh(shockGeo, shockMat);
        rootGroup.add(shockRing);
        let shockProgress = 1;

        // Secondary click/tap pointer ripple ring positioned where user clicked/tapped
        const clickRippleGeo = new THREE.RingGeometry(0.22, 0.28, isMobile ? 36 : 48);
        const clickRippleMat = new THREE.MeshBasicMaterial({
          color: "#FFB52E",
          side: THREE.DoubleSide,
          transparent: true,
          opacity: 0,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        });
        const clickRipple = new THREE.Mesh(clickRippleGeo, clickRippleMat);
        scene.add(clickRipple);
        let clickRippleProgress = 1;
        let coreEnergyBoost = 0;

        // Luminous orbital filament arcs
        const orbitGeometries: InstanceType<typeof THREE.BufferGeometry>[] = [];
        const orbitMaterials: InstanceType<typeof THREE.Material>[] = [];
        const orbitCount = isMobile ? 3 : 6;
        const orbitsGroup = new THREE.Group();
        rootGroup.add(orbitsGroup);

        for (let o = 0; o < orbitCount; o++) {
          const pts: InstanceType<typeof THREE.Vector3>[] = [];
          const radius = 1.95 + o * 0.4;
          const segments = 96;
          for (let j = 0; j <= segments; j++) {
            const t = (j / segments) * Math.PI * 2;
            const wave = Math.sin(t * (2 + (o % 2)) + o * 1.1) * 0.22;
            pts.push(new THREE.Vector3(Math.cos(t) * radius, Math.sin(t) * radius * 0.85, wave));
          }
          const curve = new THREE.CatmullRomCurve3(pts, true);
          const geo = new THREE.TubeGeometry(curve, isMobile ? 56 : 112, o % 2 === 0 ? 0.011 : 0.007, isMobile ? 3 : 4, true);
          const mat = new THREE.MeshBasicMaterial({
            color: o % 2 === 0 ? "#B88A24" : "#4A3C19",
            transparent: true,
            opacity: o % 2 === 0 ? 0.34 : 0.22,
            blending: THREE.AdditiveBlending,
            depthWrite: false,
          });
          orbitGeometries.push(geo);
          orbitMaterials.push(mat);
          const mesh = new THREE.Mesh(geo, mat);
          mesh.rotation.set(0.55 + o * 0.44, o * 0.65, -0.3 + o * 0.25);
          orbitsGroup.add(mesh);
        }

        // Architectural wide reticle rings
        const reticleGeometries: InstanceType<typeof THREE.BufferGeometry>[] = [];
        const reticleMaterials: InstanceType<typeof THREE.Material>[] = [];
        const reticleGroup = new THREE.Group();
        scene.add(reticleGroup);
        (isMobile ? [2.9, 4.1] : [3.4, 4.8, 6.4]).forEach((r, idx) => {
          const rGeo = new THREE.RingGeometry(r - 0.01, r + 0.01, isMobile ? 72 : 128);
          const rMat = new THREE.MeshBasicMaterial({
            color: idx === 1 ? "#F5E642" : idx === 0 ? "#B88A24" : "#4A3C19",
            side: THREE.DoubleSide,
            transparent: true,
            opacity: idx === 0 ? 0.14 : idx === 1 ? 0.09 : 0.06,
            blending: THREE.AdditiveBlending,
            depthWrite: false,
          });
          reticleGeometries.push(rGeo);
          reticleMaterials.push(rMat);
          reticleGroup.add(new THREE.Mesh(rGeo, rMat));
        });

        // --- Neural Graph (with sphere base + helix target for scroll morph!) ---
        let seed = 4219;
        const rand = () => {
          const x = Math.sin(seed++) * 10000;
          return x - Math.floor(x);
        };

        const nodeCount = isLowPower ? 40 : isMobile ? 54 : 96;
        const hubCount = isLowPower ? 10 : isMobile ? 12 : 20;
        const nodes: {
          base: InstanceType<typeof THREE.Vector3>;
          helix: InstanceType<typeof THREE.Vector3>;
          pos: InstanceType<typeof THREE.Vector3>;
          phase: number;
          speed: number;
          isHub: boolean;
          energy: number;
        }[] = [];

        for (let i = 0; i < nodeCount; i++) {
          const isHub = i < hubCount;
          const u = rand();
          const v = rand();
          const theta = u * Math.PI * 2;
          const phi = Math.acos(2 * v - 1);
          const r = isHub ? 1.6 + rand() * 1.4 : 2.15 + rand() * (isMobile ? 2.15 : 3.05);
          const base = new THREE.Vector3(
            r * Math.sin(phi) * Math.cos(theta) * 1.22,
            r * Math.sin(phi) * Math.sin(theta) * 0.98,
            r * Math.cos(phi) * 0.88
          );

          // Alternate DNA/synaptic double-helix layout for the Education act
          const strand = i % 2 === 0 ? 1 : -1;
          const ht = (i / nodeCount) * Math.PI * 4;
          const hy = ((i / nodeCount) - 0.5) * 7.2;
          const hr = (isHub ? 2.0 : 2.8) + (rand() - 0.5) * 0.5;
          const helix = new THREE.Vector3(Math.cos(ht) * hr * strand, hy, Math.sin(ht) * hr * 0.65 * strand);

          nodes.push({
            base,
            helix,
            pos: new THREE.Vector3(0, 0, 0),
            phase: rand() * Math.PI * 2,
            speed: 0.48 + rand() * 0.65,
            isHub,
            energy: 0,
          });
        }

        const edges: { a: number; b: number; hubLink: boolean }[] = [];
        const edgeKeys = new Set<string>();
        const addEdge = (a: number, b: number, hubLink = false) => {
          const key = a < b ? `${a}-${b}` : `${b}-${a}`;
          if (edgeKeys.has(key) || a === b) return;
          edgeKeys.add(key);
          edges.push({ a, b, hubLink });
        };

        for (let i = 0; i < nodeCount; i++) {
          const ranked = nodes
            .map((n, idx) => ({ idx, d: n.base.distanceTo(nodes[i].base) }))
            .sort((p, q) => p.d - q.d);
          const links = nodes[i].isHub ? (isMobile ? 3 : 4) : isMobile ? 2 : 3;
          for (let j = 1; j <= links; j++) {
            if (ranked[j] && ranked[j].d < 3.55) {
              addEdge(i, ranked[j].idx, nodes[i].isHub || nodes[ranked[j].idx].isHub);
            }
          }
        }

        // Map adjacency list so cursor proximity can propagate energy along connected pathways
        const adjacency: number[][] = Array.from({ length: nodeCount }, () => []);
        edges.forEach((e, idx) => {
          adjacency[e.a].push(idx);
          adjacency[e.b].push(idx);
        });

        const nodePositions = new Float32Array(nodeCount * 3);
        const nodeColors = new Float32Array(nodeCount * 3);
        const nodeGeo = new THREE.BufferGeometry();
        nodeGeo.setAttribute("position", new THREE.BufferAttribute(nodePositions, 3));
        nodeGeo.setAttribute("color", new THREE.BufferAttribute(nodeColors, 3));
        const nodeMat = new THREE.PointsMaterial({
          size: isMobile ? 0.3 : 0.34,
          map: glowTexture,
          vertexColors: true,
          transparent: true,
          opacity: 1,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
          sizeAttenuation: true,
        });
        rootGroup.add(new THREE.Points(nodeGeo, nodeMat));

        const linePositions = new Float32Array(edges.length * 2 * 3);
        const lineColors = new Float32Array(edges.length * 2 * 3);
        const lineGeo = new THREE.BufferGeometry();
        lineGeo.setAttribute("position", new THREE.BufferAttribute(linePositions, 3));
        lineGeo.setAttribute("color", new THREE.BufferAttribute(lineColors, 3));
        const lineMat = new THREE.LineBasicMaterial({
          vertexColors: true,
          transparent: true,
          opacity: 0.88,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        });
        rootGroup.add(new THREE.LineSegments(lineGeo, lineMat));

        const coreLinePositions = new Float32Array(hubCount * 2 * 3);
        const coreLineGeo = new THREE.BufferGeometry();
        coreLineGeo.setAttribute("position", new THREE.BufferAttribute(coreLinePositions, 3));
        const coreLineMat = new THREE.LineBasicMaterial({
          color: "#B88A24",
          transparent: true,
          opacity: 0.28,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        });
        rootGroup.add(new THREE.LineSegments(coreLineGeo, coreLineMat));

        // Brighter, faster synaptic energy pulses
        const pulseCount = isLowPower ? 36 : isMobile ? 54 : 116;
        const pulses = Array.from({ length: pulseCount }, (_, idx) => ({
          edgeIdx: idx % edges.length,
          t: rand(),
          speed: 0.42 + rand() * 0.65,
          dir: rand() > 0.5 ? 1 : -1,
        }));
        const pulsePositions = new Float32Array(pulseCount * 3);
        const pulseColors = new Float32Array(pulseCount * 3);
        const pulseGeo = new THREE.BufferGeometry();
        pulseGeo.setAttribute("position", new THREE.BufferAttribute(pulsePositions, 3));
        pulseGeo.setAttribute("color", new THREE.BufferAttribute(pulseColors, 3));
        const pulseMat = new THREE.PointsMaterial({
          size: isMobile ? 0.22 : 0.26,
          map: glowTexture,
          vertexColors: true,
          transparent: true,
          opacity: 1,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
          sizeAttenuation: true,
        });
        rootGroup.add(new THREE.Points(pulseGeo, pulseMat));

        // Dedicated outward connection pulses streaming from the core into hub nodes
        const corePulseCount = isMobile ? 10 : 18;
        const corePulses = Array.from({ length: corePulseCount }, (_, idx) => ({
          hubIdx: idx % hubCount,
          t: (idx / corePulseCount + rand() * 0.15) % 1,
          speed: 0.46 + rand() * 0.34,
        }));
        const corePulsePositions = new Float32Array(corePulseCount * 3);
        const corePulseColors = new Float32Array(corePulseCount * 3);
        const corePulseGeo = new THREE.BufferGeometry();
        corePulseGeo.setAttribute("position", new THREE.BufferAttribute(corePulsePositions, 3));
        corePulseGeo.setAttribute("color", new THREE.BufferAttribute(corePulseColors, 3));
        const corePulseMat = new THREE.PointsMaterial({
          size: isMobile ? 0.2 : 0.24,
          map: glowTexture,
          vertexColors: true,
          transparent: true,
          opacity: 0.98,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
          sizeAttenuation: true,
        });
        rootGroup.add(new THREE.Points(corePulseGeo, corePulseMat));

        // Ambient star field
        const starCount = isLowPower ? 48 : isMobile ? 70 : 140;
        const starPositions = new Float32Array(starCount * 3);
        for (let i = 0; i < starCount; i++) {
          starPositions[i * 3] = (rand() - 0.5) * 24;
          starPositions[i * 3 + 1] = (rand() - 0.5) * 16;
          starPositions[i * 3 + 2] = (rand() - 0.5) * 12 - 2;
        }
        const starGeo = new THREE.BufferGeometry();
        starGeo.setAttribute("position", new THREE.BufferAttribute(starPositions, 3));
        const starMat = new THREE.PointsMaterial({
          color: "#F5E642",
          size: 0.048,
          map: glowTexture,
          transparent: true,
          opacity: 0.34,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        });
        const stars = new THREE.Points(starGeo, starMat);
        scene.add(stars);

        const pointer = { x: 0, y: 0, tx: 0, ty: 0 };
        const onPointerMove = (event: PointerEvent) => {
          if (!finePointer.matches) return;
          pointer.tx = (event.clientX / window.innerWidth) * 2 - 1;
          pointer.ty = -(event.clientY / window.innerHeight) * 2 + 1;
        };

        // Smooth click / mobile touch emerald ripple without interfering with page controls
        let nextPulseToSpawn = 0;
        const triggerRipple = (clientX: number, clientY: number) => {
          const isReduced = motionQuery.matches && !forceMotionRef.current;
          if (isReduced || state.current.paused) return;
          const nx = (clientX / window.innerWidth) * 2 - 1;
          const ny = -(clientY / window.innerHeight) * 2 + 1;
          clickRipple.position.set(nx * 5.2, ny * 3.1, 0.4);
          clickRippleProgress = 0;
          shockProgress = 0;
          coreEnergyBoost = 1;

          // Launch a wave of fast emerald pulses from edges near the interaction
          for (let k = 0; k < (isMobile ? 4 : 8); k++) {
            const p = pulses[nextPulseToSpawn % pulseCount];
            nextPulseToSpawn++;
            p.t = 0.01;
            p.speed = 0.95 + (k % 3) * 0.25;
          }
        };

        const onPointerDown = (event: PointerEvent) => {
          const target = event.target as HTMLElement | null;
          if (target?.closest("a, button, dialog, summary, input, textarea")) return;
          triggerRipple(event.clientX, event.clientY);
        };

        const pointerWorld = new THREE.Vector3();
        const localPointer = new THREE.Vector3();
        const tempPrimary = new THREE.Color(ACCENT_HEX[0]);
        const tempSecondary = new THREE.Color(SECONDARY_HEX[0]);
        const targetPrimary = new THREE.Color(ACCENT_HEX[0]);
        const targetSecondary = new THREE.Color(SECONDARY_HEX[0]);
        const dimColor = new THREE.Color("#1F1E14");
        const edgeBaseColor = new THREE.Color("#B88A24");
        const pulseCoreColor = new THREE.Color("#FFF45C");
        const nodeCoreColor = new THREE.Color("#FFFBE0");
        const workColor = new THREE.Color();

        let visible = !document.hidden;
        let frame = 0;
        let last = 0;
        let elapsed = 0;
        let introBloom = 0;
        let lastFocus = state.current.focus;
        let samples = 0;
        let totalDelta = 0;
        let dpr = Math.min(window.devicePixelRatio || 1, isLowPower ? 1 : isMobile ? 1.25 : 1.6);

        const resize = () => {
          const { width, height } = element.getBoundingClientRect();
          if (width <= 0 || height <= 0) return;
          camera.aspect = width / height;
          camera.updateProjectionMatrix();
          renderer.setPixelRatio(dpr);
          renderer.setSize(width, height);
        };

        const draw = (now: number) => {
          frame = 0;
          if (!visible || disposed) return;

          const delta = last ? Math.min((now - last) / 1000, 0.05) : 0;
          last = now;
          const isReduced = motionQuery.matches && !forceMotionRef.current;
          const isStatic = isReduced || state.current.paused;
          if (!isStatic) elapsed += delta;

          // Progressive neural assembly bloom after intro opens
          if (isReduced) {
            introBloom = 1;
          } else if (introReadyRef.current) {
            introBloom = Math.min(1, introBloom + delta * 0.85);
          }
          const bloomEase = 1 - Math.pow(1 - introBloom, 3);

          pointer.x += (pointer.tx - pointer.x) * 0.085;
          pointer.y += (pointer.ty - pointer.y) * 0.085;

          const progress = isReduced ? 0 : state.current.progress;
          const focusIdx = state.current.focus % ACCENT_HEX.length;
          if (focusIdx !== lastFocus) {
            lastFocus = focusIdx;
            shockProgress = 0;
          }

          targetPrimary.set(ACCENT_HEX[focusIdx]);
          targetSecondary.set(SECONDARY_HEX[focusIdx]);
          tempPrimary.lerp(targetPrimary, 0.06);
          tempSecondary.lerp(targetSecondary, 0.06);

          wireMat.color.copy(tempPrimary);
          outerWireMat.color.copy(tempSecondary);
          coreLineMat.color.copy(tempPrimary);
          shockMat.color.copy(tempSecondary);

          // Expanding shockwave ring on discipline change, click, or touch
          if (shockProgress < 1 && !isStatic) {
            shockProgress = Math.min(1, shockProgress + delta * 1.45);
            shockRing.scale.setScalar(0.8 + shockProgress * 5.2);
            shockMat.opacity = (1 - shockProgress) * 0.62;
          } else {
            shockMat.opacity = 0;
          }

          // Secondary click/tap pointer ripple
          if (clickRippleProgress < 1 && !isStatic) {
            clickRippleProgress = Math.min(1, clickRippleProgress + delta * 1.6);
            clickRipple.scale.setScalar(0.8 + clickRippleProgress * 7.8);
            clickRippleMat.opacity = (1 - clickRippleProgress) * 0.58;
          } else {
            clickRippleMat.opacity = 0;
          }

          coreEnergyBoost = Math.max(0, coreEnergyBoost - delta * 1.5);

          const mobile =
            window.innerWidth < 768 || (window.innerHeight < 500 && !finePointer.matches);

          let a0: readonly number[] = SCENE_ACTS[0];
          let a1: readonly number[] = SCENE_ACTS[SCENE_ACTS.length - 1];
          for (let i = 0; i < SCENE_ACTS.length - 1; i++) {
            if (progress >= SCENE_ACTS[i][0] && progress <= SCENE_ACTS[i + 1][0]) {
              a0 = SCENE_ACTS[i];
              a1 = SCENE_ACTS[i + 1];
              break;
            }
          }
          const span = Math.max(0.0001, a1[0] - a0[0]);
          const localT = Math.max(0, Math.min(1, (progress - a0[0]) / span));
          const easeT = localT * localT * (3 - 2 * localT);

          const actX = a0[1] + (a1[1] - a0[1]) * easeT;
          const actY = a0[2] + (a1[2] - a0[2]) * easeT;
          const actZ = a0[3] + (a1[3] - a0[3]) * easeT;
          const actScale = a0[4] + (a1[4] - a0[4]) * easeT;
          const helixMix = a0[5] + (a1[5] - a0[5]) * easeT;
          const spreadMult = (a0[6] + (a1[6] - a0[6]) * easeT) * bloomEase;

          const targetX = mobile ? Math.sin(progress * Math.PI * 2.2) * 0.4 : actX;
          const targetY = mobile ? 0.95 - Math.min(progress * 2.0, 1) * 1.15 : actY;
          const targetScale = mobile ? (0.72 + Math.sin(progress * Math.PI) * 0.22) : actScale;
          const velocityBoost = Math.min(2.2, Math.abs(state.current.velocity || 0) * 0.05);

          rootGroup.position.x += (targetX + pointer.x * 0.35 - rootGroup.position.x) * 0.09;
          rootGroup.position.y += (targetY + pointer.y * 0.22 - rootGroup.position.y) * 0.09;
          const curScale = rootGroup.scale.x + (targetScale - rootGroup.scale.x) * 0.09;
          rootGroup.scale.setScalar(curScale);

          rootGroup.rotation.y = elapsed * 0.11 + progress * 4.4 + pointer.x * 0.52;
          rootGroup.rotation.x = Math.sin(elapsed * 0.12) * 0.18 - pointer.y * 0.36 + progress * 0.55;
          rootGroup.rotation.z = Math.cos(elapsed * 0.08) * 0.1;

          const introCamOffset = (1 - bloomEase) * 5.2;
          const desiredZ = (mobile ? 11.4 - Math.sin(progress * Math.PI) * 2.2 : actZ) + introCamOffset;
          camera.position.z += (desiredZ - camera.position.z) * 0.09;
          camera.position.x += (pointer.x * 0.45 - camera.position.x) * 0.07;
          camera.position.y += (pointer.y * 0.28 - camera.position.y) * 0.07;
          camera.lookAt(0, 0, 0);

          wireMesh.rotation.y = -elapsed * 0.34;
          wireMesh.rotation.x = elapsed * 0.22;
          outerWire.rotation.y = elapsed * 0.19;
          outerWire.rotation.z = -elapsed * 0.15;

          const pointerCoreDist = Math.hypot(pointer.x, pointer.y);
          const coreProx = finePointer.matches ? Math.max(0, 1 - pointerCoreDist / 1.2) * 0.48 : 0;
          // Smooth breathing illumination + gentle scroll emission lift at hero dive & finale
          const breathe = Math.sin(elapsed * 2.0) * 0.5 + 0.5;
          const scrollGlow = Math.max(
            Math.max(0, 1 - Math.abs(progress - 0.14) / 0.14) * 0.35,
            Math.max(0, (progress - 0.8) / 0.2) * 0.32
          );
          const activeCoreGlow = Math.min(1.4, coreEnergyBoost + coreProx + scrollGlow + breathe * 0.22);

          coreUniforms.uTime.value = elapsed;
          coreUniforms.uEnergy.value = activeCoreGlow;
          shellUniforms.uEnergy.value = activeCoreGlow;

          haloMat.opacity = Math.min(0.95, 0.58 + activeCoreGlow * 0.26);
          const haloScale = 2.95 + breathe * 0.34 + activeCoreGlow * 0.55;
          haloSprite.scale.set(haloScale, haloScale, 1);

          wireMat.opacity = Math.min(0.95, 0.54 + activeCoreGlow * 0.34);
          wireMat.color.copy(tempPrimary).lerp(nodeCoreColor, Math.min(1, activeCoreGlow * 0.48));
          wireVertsMat.opacity = Math.min(1, 0.78 + activeCoreGlow * 0.22);
          wireVertsMat.size = (isMobile ? 0.15 : 0.17) + breathe * 0.025 + Math.min(0.06, coreEnergyBoost * 0.06);
          outerWireMat.opacity = Math.min(0.6, 0.24 + activeCoreGlow * 0.22);
          coreGroup.scale.setScalar(1 + Math.sin(elapsed * 2.0) * 0.048 + Math.min(0.16, activeCoreGlow * 0.085));

          // Periodic expanding energy waves emitted softly from the reactor core
          ambientWaves.forEach((w) => {
            const cycle = ((elapsed * 0.28 + w.phase) % 1);
            const easeOut = 1 - Math.pow(1 - cycle, 2.2);
            w.mesh.scale.setScalar(0.82 + easeOut * 3.15);
            w.mesh.lookAt(camera.position);
            w.mat.opacity = Math.sin(cycle * Math.PI) * (0.2 + Math.min(0.2, activeCoreGlow * 0.12)) * (1 - cycle * 0.55);
          });

          orbitsGroup.children.forEach((child, i) => {
            child.rotation.z += delta * (i % 2 === 0 ? 0.14 : -0.11) * (1 + velocityBoost * 0.5);
            child.rotation.x += delta * 0.045;
          });

          reticleGroup.position.x = rootGroup.position.x * 0.78;
          reticleGroup.position.y = rootGroup.position.y * 0.78;
          reticleGroup.rotation.z = elapsed * 0.03 + progress * 1.4;
          reticleGroup.scale.setScalar((mobile ? 0.8 : 1) * (0.9 + Math.sin(progress * Math.PI) * 0.28));

          pointerWorld.set(pointer.x * 4.5, pointer.y * 3.0, 1.5);
          localPointer.copy(pointerWorld).sub(rootGroup.position).divideScalar(Math.max(0.2, curScale));

          for (let i = 0; i < nodeCount; i++) {
            const n = nodes[i];
            const drift = n.isHub ? 0.2 : 0.3;
            const bx = n.base.x * (1 - helixMix) + n.helix.x * helixMix;
            const by = n.base.y * (1 - helixMix) + n.helix.y * helixMix;
            const bz = n.base.z * (1 - helixMix) + n.helix.z * helixMix;

            n.pos.set(
              bx * spreadMult + Math.sin(elapsed * n.speed + n.phase) * drift,
              by * spreadMult + Math.cos(elapsed * n.speed * 0.9 + n.phase * 1.3) * drift,
              bz * spreadMult + Math.sin(elapsed * n.speed * 0.7 + n.phase * 0.7) * drift
            );

            const distToPointer = n.pos.distanceTo(localPointer);
            const targetEnergy = finePointer.matches ? Math.max(0, 1 - distToPointer / 3.15) : 0;
            const prevEnergy = n.energy;
            n.energy += (targetEnergy - n.energy) * 0.14;

            // Trigger energy pulse propagation when cursor enters a node's proximity
            if (!isStatic && prevEnergy < 0.35 && n.energy >= 0.35 && adjacency[i].length > 0) {
              const chosenEdge = adjacency[i][i % adjacency[i].length];
              const p = pulses[nextPulseToSpawn % pulseCount];
              nextPulseToSpawn++;
              p.edgeIdx = chosenEdge;
              p.t = 0.02;
              p.dir = edges[chosenEdge].a === i ? 1 : -1;
              p.speed = 0.95;
            }

            nodePositions[i * 3] = n.pos.x;
            nodePositions[i * 3 + 1] = n.pos.y;
            nodePositions[i * 3 + 2] = n.pos.z;

            // Emerald base nodes brightening toward crisp white-green core (#FFF0B0) on proximity
            workColor.copy(n.isHub ? tempPrimary : edgeBaseColor).lerp(nodeCoreColor, Math.min(1, n.energy * 0.85 + (n.isHub ? 0.2 : 0)));
            const brightness = n.isHub ? 0.92 + n.energy * 0.48 + coreEnergyBoost * 0.25 : 0.62 + n.energy * 0.65;
            nodeColors[i * 3] = Math.min(1, workColor.r * brightness);
            nodeColors[i * 3 + 1] = Math.min(1, workColor.g * brightness);
            nodeColors[i * 3 + 2] = Math.min(1, workColor.b * brightness);
          }

          nodeGeo.attributes.position.needsUpdate = true;
          nodeGeo.attributes.color.needsUpdate = true;

          for (let i = 0; i < hubCount; i++) {
            const n = nodes[i];
            coreLinePositions[i * 6] = 0;
            coreLinePositions[i * 6 + 1] = 0;
            coreLinePositions[i * 6 + 2] = 0;
            coreLinePositions[i * 6 + 3] = n.pos.x;
            coreLinePositions[i * 6 + 4] = n.pos.y;
            coreLinePositions[i * 6 + 5] = n.pos.z;
          }
          coreLineGeo.attributes.position.needsUpdate = true;

          for (let i = 0; i < edges.length; i++) {
            const e = edges[i];
            const na = nodes[e.a];
            const nb = nodes[e.b];
            const baseIdx = i * 6;
            linePositions[baseIdx] = na.pos.x;
            linePositions[baseIdx + 1] = na.pos.y;
            linePositions[baseIdx + 2] = na.pos.z;
            linePositions[baseIdx + 3] = nb.pos.x;
            linePositions[baseIdx + 4] = nb.pos.y;
            linePositions[baseIdx + 5] = nb.pos.z;

            const boostA = Math.min(1, (e.hubLink ? 0.52 : 0.3) + na.energy * 0.85 + coreEnergyBoost * 0.25);
            const boostB = Math.min(1, (e.hubLink ? 0.52 : 0.3) + nb.energy * 0.85 + coreEnergyBoost * 0.25);

            workColor.copy(dimColor).lerp(e.hubLink ? tempPrimary : edgeBaseColor, boostA);
            lineColors[baseIdx] = workColor.r;
            lineColors[baseIdx + 1] = workColor.g;
            lineColors[baseIdx + 2] = workColor.b;

            workColor.copy(dimColor).lerp(e.hubLink ? tempPrimary : edgeBaseColor, boostB);
            lineColors[baseIdx + 3] = workColor.r;
            lineColors[baseIdx + 4] = workColor.g;
            lineColors[baseIdx + 5] = workColor.b;
          }
          lineGeo.attributes.position.needsUpdate = true;
          lineGeo.attributes.color.needsUpdate = true;

          for (let i = 0; i < pulseCount; i++) {
            const p = pulses[i];
            if (!isStatic) {
              p.t += delta * p.speed * (1 + velocityBoost);
              if (p.t >= 1) {
                p.t -= 1;
                p.edgeIdx = (p.edgeIdx + 1 + (i % 7)) % edges.length;
              }
            }
            const edge = edges[p.edgeIdx];
            const na = nodes[edge.a];
            const nb = nodes[edge.b];
            const u = p.dir > 0 ? p.t : 1 - p.t;
            pulsePositions[i * 3] = na.pos.x + (nb.pos.x - na.pos.x) * u;
            pulsePositions[i * 3 + 1] = na.pos.y + (nb.pos.y - na.pos.y) * u;
            pulsePositions[i * 3 + 2] = na.pos.z + (nb.pos.z - na.pos.z) * u;

            const fade = Math.sin(p.t * Math.PI);
            const hot = Math.max(na.energy, nb.energy);
            const energyGain = fade * (0.85 + hot * 0.55 + coreEnergyBoost * 0.3);
            workColor.copy(i % 4 === 0 ? tempSecondary : pulseCoreColor).lerp(nodeCoreColor, fade * 0.35);
            pulseColors[i * 3] = Math.min(1, workColor.r * energyGain);
            pulseColors[i * 3 + 1] = Math.min(1, workColor.g * energyGain);
            pulseColors[i * 3 + 2] = Math.min(1, workColor.b * energyGain);
          }
          pulseGeo.attributes.position.needsUpdate = true;
          pulseGeo.attributes.color.needsUpdate = true;

          // Outward connection pulses streaming straight from the reactor core into hub nodes
          for (let i = 0; i < corePulseCount; i++) {
            const cp = corePulses[i];
            if (!isStatic) {
              cp.t += delta * cp.speed * (1 + velocityBoost * 0.6 + coreEnergyBoost * 0.9);
              if (cp.t >= 1) {
                cp.t -= 1;
                cp.hubIdx = (cp.hubIdx + 1) % hubCount;
              }
            }
            const hub = nodes[cp.hubIdx];
            const distT = 0.18 + cp.t * 0.82;
            corePulsePositions[i * 3] = hub.pos.x * distT;
            corePulsePositions[i * 3 + 1] = hub.pos.y * distT;
            corePulsePositions[i * 3 + 2] = hub.pos.z * distT;

            const fade = Math.sin(cp.t * Math.PI);
            const gain = fade * (0.95 + coreEnergyBoost * 0.45);
            workColor.copy(pulseCoreColor).lerp(nodeCoreColor, (1 - cp.t) * 0.72);
            corePulseColors[i * 3] = Math.min(1, workColor.r * gain);
            corePulseColors[i * 3 + 1] = Math.min(1, workColor.g * gain);
            corePulseColors[i * 3 + 2] = Math.min(1, workColor.b * gain);
          }
          corePulseGeo.attributes.position.needsUpdate = true;
          corePulseGeo.attributes.color.needsUpdate = true;

          stars.rotation.y = elapsed * 0.018 + progress * 0.6;
          stars.rotation.x = pointer.y * 0.07;

          renderer.render(scene, camera);

          if (delta > 0 && samples < 45) {
            samples++;
            totalDelta += delta;
          }
          if (samples === 45 && totalDelta / samples > 0.024 && dpr > 1) {
            dpr = 1;
            resize();
            samples++;
          }

          if (!isStatic) frame = requestAnimationFrame(draw);
        };

        const resume = () => {
          last = 0;
          if (!frame && visible && !disposed) frame = requestAnimationFrame(draw);
        };

        const onVisibility = () => {
          visible = !document.hidden;
          if (!visible) {
            cancelAnimationFrame(frame);
            frame = 0;
          } else {
            resume();
          }
        };

        const onMotionChange = () => {
          cancelAnimationFrame(frame);
          frame = 0;
          resume();
        };

        const onSceneChange = () => resume();

        const observer = new ResizeObserver(() => {
          resize();
          resume();
        });
        observer.observe(element);

        const onContextLost = (event: Event) => {
          event.preventDefault();
          cancelAnimationFrame(frame);
          frame = 0;
          element.dataset.fallback = "true";
        };

        window.addEventListener("pointermove", onPointerMove, { passive: true });
        window.addEventListener("pointerdown", onPointerDown, { passive: true });
        window.addEventListener("portfolio-scene-change", onSceneChange);
        document.addEventListener("visibilitychange", onVisibility);
        motionQuery.addEventListener("change", onMotionChange);
        renderer.domElement.addEventListener("webglcontextlost", onContextLost);

        resize();
        resume();

        cleanup = () => {
          cancelAnimationFrame(frame);
          observer.disconnect();
          window.removeEventListener("pointermove", onPointerMove);
          window.removeEventListener("pointerdown", onPointerDown);
          window.removeEventListener("portfolio-scene-change", onSceneChange);
          document.removeEventListener("visibilitychange", onVisibility);
          motionQuery.removeEventListener("change", onMotionChange);
          renderer.domElement.removeEventListener("webglcontextlost", onContextLost);

          innerCoreGeo.dispose();
          innerCoreMat.dispose();
          shellGeo.dispose();
          shellMat.dispose();
          haloTexture.dispose();
          haloMat.dispose();
          wireGeo.dispose();
          wireMat.dispose();
          wireVertsGeo.dispose();
          wireVertsMat.dispose();
          outerWireGeo.dispose();
          outerWireMat.dispose();
          ambientWaveGeo.dispose();
          ambientWaves.forEach((w) => w.mat.dispose());
          shockGeo.dispose();
          shockMat.dispose();
          clickRippleGeo.dispose();
          clickRippleMat.dispose();
          orbitGeometries.forEach((g) => g.dispose());
          orbitMaterials.forEach((m) => m.dispose());
          reticleGeometries.forEach((g) => g.dispose());
          reticleMaterials.forEach((m) => m.dispose());
          nodeGeo.dispose();
          nodeMat.dispose();
          lineGeo.dispose();
          lineMat.dispose();
          coreLineGeo.dispose();
          coreLineMat.dispose();
          pulseGeo.dispose();
          pulseMat.dispose();
          corePulseGeo.dispose();
          corePulseMat.dispose();
          starGeo.dispose();
          starMat.dispose();
          glowTexture.dispose();
          renderer.dispose();
          renderer.domElement.remove();
        };
      })
      .catch(() => {
        if (hostRef.current) hostRef.current.dataset.fallback = "true";
      });

    return () => {
      disposed = true;
      cleanup();
    };
  }, [state]);

  return (
    <div className="sculpture" ref={hostRef} aria-hidden="true">
      <div className="sculpture-fallback">
        <svg viewBox="0 0 400 400" className="fallback-network" role="presentation">
          <g stroke="rgba(184, 138, 36, 0.48)" strokeWidth="1">
            <line x1="200" y1="200" x2="110" y2="115" />
            <line x1="200" y1="200" x2="305" y2="120" />
            <line x1="200" y1="200" x2="310" y2="265" />
            <line x1="200" y1="200" x2="115" y2="290" />
            <line x1="110" y1="115" x2="305" y2="120" />
            <line x1="305" y1="120" x2="310" y2="265" />
            <line x1="310" y1="265" x2="115" y2="290" />
            <line x1="115" y1="290" x2="110" y2="115" />
          </g>
          <g fill="#FFF45C">
            <circle cx="200" cy="200" r="14" fill="#F5E642" />
            <circle cx="110" cy="115" r="6" />
            <circle cx="305" cy="120" r="6" />
            <circle cx="310" cy="265" r="6" />
            <circle cx="115" cy="290" r="6" />
          </g>
          <circle cx="200" cy="200" r="88" fill="none" stroke="rgba(245, 230, 66, 0.24)" strokeDasharray="6 8" />
          <circle cx="200" cy="200" r="138" fill="none" stroke="rgba(184, 138, 36, 0.24)" />
        </svg>
      </div>
    </div>
  );
}
