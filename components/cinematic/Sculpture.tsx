"use client";

import { useEffect, useRef, type RefObject } from "react";
import type { SceneState } from "./useChoreography";

export default function Sculpture({ state }: { state: RefObject<SceneState> }) {
  const host = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let disposed = false;
    let cleanup = () => {};
    // Load WebGL independently of the accessible, server-rendered content.
    import("three").then((THREE) => {
      if (disposed || !host.current) return;
      const element = host.current;
      let renderer: InstanceType<typeof THREE.WebGLRenderer>;
      try { renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, powerPreference: "low-power" }); }
      catch { element.dataset.fallback = "true"; return; }
      element.appendChild(renderer.domElement);
      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 50);
      camera.position.z = 9;
      const group = new THREE.Group();
      scene.add(group);
      const mobile = window.innerWidth < 768;
      const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
      const finePointer = window.matchMedia("(pointer: fine)");
      const uniforms = { uTime: { value: 0 }, uAccent: { value: new THREE.Color("#F5E642") } };
      const material = new THREE.ShaderMaterial({
        uniforms, transparent: true,
        vertexShader: `uniform float uTime; varying vec3 vNormal; varying vec3 vPosition;
          void main() {
            vec3 p = position;
            p += normal * sin(position.y * 2.8 + position.x * 2. + uTime * .65) * .045;
            vNormal = normalize(normalMatrix * normal);
            vec4 mv = modelViewMatrix * vec4(p, 1.);
            vPosition = mv.xyz;
            gl_Position = projectionMatrix * mv;
          }`,
        fragmentShader: `uniform vec3 uAccent; varying vec3 vNormal; varying vec3 vPosition;
          void main() {
            vec3 n = normalize(vNormal);
            vec3 viewDir = normalize(-vPosition);
            float rim = pow(1. - abs(dot(n, viewDir)), 2.2);
            float light = pow(max(dot(n, normalize(vec3(-1., 2., 3.))), 0.), 3.);
            float blue = pow(max(dot(n, normalize(vec3(2., -1., 1.))), 0.), 4.);
            vec3 col = uAccent * (.19 + light * 1.8) + vec3(.0, .48, 1.) * blue + vec3(.0, .9, 1.) * rim * .8;
            gl_FragColor = vec4(col, .97);
          }`,
      });
      // A family of closed filament paths forms one original folded toroidal sculpture.
      const count = mobile ? 24 : 44;
      const geometries: InstanceType<typeof THREE.BufferGeometry>[] = [];
      for (let strand = 0; strand < count; strand++) {
        const phase = strand / count * Math.PI * 2;
        const points = [];
        for (let j = 0; j <= 180; j++) {
          const t = j / 180 * Math.PI * 2;
          const r = 1.43 + .46 * Math.cos(3 * t + phase);
          points.push(new THREE.Vector3(r * Math.cos(2 * t), r * Math.sin(2 * t), .58 * Math.sin(3 * t + phase)));
        }
        const curve = new THREE.CatmullRomCurve3(points, true);
        const geometry = new THREE.TubeGeometry(curve, mobile ? 160 : 240, strand % 6 === 0 ? .025 : .012, 5, true);
        geometries.push(geometry);
        const mesh = new THREE.Mesh(geometry, material);
        mesh.userData.phase = phase;
        group.add(mesh);
      }
      const starGeometry = new THREE.BufferGeometry();
      const positions = new Float32Array(100 * 3);
      for (let i = 0; i < positions.length; i++) positions[i] = Math.sin(i * 127.1 + 3) * 12;
      starGeometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
      const starMaterial = new THREE.PointsMaterial({ color: "#9ed8ff", size: .012, transparent: true, opacity: .5 });
      const stars = new THREE.Points(starGeometry, starMaterial);
      scene.add(stars);
      const pointer = { x: 0, y: 0 };
      const onPointer = (event: PointerEvent) => {
        if (!finePointer.matches || motion.matches) return;
        pointer.x = event.clientX / window.innerWidth - .5;
        pointer.y = event.clientY / window.innerHeight - .5;
      };
      let visible = !document.hidden;
      let frame = 0, last = 0, time = 0, samples = 0, total = 0;
      let dpr = Math.min(window.devicePixelRatio, mobile ? 1.2 : 1.6);
      const resize = () => {
        const { width, height } = element.getBoundingClientRect();
        camera.aspect = width / height;
        camera.updateProjectionMatrix();
        renderer.setPixelRatio(dpr);
        renderer.setSize(width, height);
      };
      const targetColor = new THREE.Color();
      const accents = ["#F5E642", "#FFB52E", "#FFF45C", "#B88A24"];
      const draw = (now: number) => {
        frame = 0;
        if (!visible || disposed) return;
        const delta = last ? Math.min((now - last) / 1000, .05) : 0;
        last = now;
        if (!motion.matches && !state.current.paused) time += delta;
        const progress = motion.matches ? 0 : state.current.progress;
        const intro = motion.matches ? 1 : Math.min(1, time / 1.6);
        const opening = 1 - Math.pow(1 - intro, 3);
        const width = window.innerWidth;
        const p = Math.min(progress * 5, 1);
        group.position.x = width < 768 ? .35 : 1.42 - p * .8 + Math.sin(progress * 9) * .55;
        group.position.y = width < 768 ? .25 : .12;
        group.rotation.set(.3 + Math.sin(time * .11) * .15 + pointer.y * .15, .3 + time * .09 + progress * 3, -.45 + pointer.x * .12 + progress * 1.2);
        const scale = (width < 768 ? .8 : 1.03) * opening * (1 - p * .28);
        group.scale.setScalar(Math.max(.02, scale));
        group.children.forEach((child, i) => {
          const spread = Math.sin(Math.min(progress * 4, 1) * Math.PI) * .13;
          child.position.z = Math.sin(i * .5) * spread;
        });
        uniforms.uTime.value = time;
        targetColor.set(accents[state.current.focus]);
        uniforms.uAccent.value.lerp(targetColor, .04);
        stars.rotation.y = time * .007;
        renderer.render(scene, camera);
        // Reduce fill cost after sustained slow frames; never exceed the DPR cap.
        if (delta > 0 && samples < 100) { samples++; total += delta; }
        if (samples === 100 && total / samples > .026 && dpr > 1) { dpr = 1; resize(); samples++; }
        if (!motion.matches && !state.current.paused) frame = requestAnimationFrame(draw);
      };
      const resume = () => { last = 0; if (!frame && visible) frame = requestAnimationFrame(draw); };
      const onVisibility = () => { visible = !document.hidden; if (!visible) { cancelAnimationFrame(frame); frame = 0; } else resume(); };
      const onMotion = () => { cancelAnimationFrame(frame); frame = 0; resume(); };
      const onSceneChange = () => resume();
      const observer = new ResizeObserver(() => { resize(); resume(); });
      observer.observe(element);
      window.addEventListener("pointermove", onPointer, { passive: true });
      window.addEventListener("portfolio-scene-change", onSceneChange);
      document.addEventListener("visibilitychange", onVisibility);
      motion.addEventListener("change", onMotion);
      const lost = (event: Event) => { event.preventDefault(); cancelAnimationFrame(frame); frame = 0; element.dataset.fallback = "true"; };
      renderer.domElement.addEventListener("webglcontextlost", lost);
      resize(); resume();
      cleanup = () => {
        cancelAnimationFrame(frame); observer.disconnect();
        window.removeEventListener("pointermove", onPointer);
        window.removeEventListener("portfolio-scene-change", onSceneChange);
        document.removeEventListener("visibilitychange", onVisibility);
        motion.removeEventListener("change", onMotion);
        renderer.domElement.removeEventListener("webglcontextlost", lost);
        geometries.forEach((geometry) => geometry.dispose());
        material.dispose(); starGeometry.dispose(); starMaterial.dispose(); renderer.dispose();
        renderer.domElement.remove();
      };
    }).catch(() => { if (host.current) host.current.dataset.fallback = "true"; });
    return () => { disposed = true; cleanup(); };
  }, [state]);

  return <div className="sculpture" ref={host} aria-hidden="true"><div className="sculpture-fallback" /></div>;
}
