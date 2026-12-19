"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";

export default function PortraitScene({ motionOn }: { motionOn: boolean }) {
  const stageRef = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (!motionOn || !stageRef.current || !canvasRef.current) return;

    const stage = stageRef.current;
    const canvas = canvasRef.current;
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (media.matches) return;

    const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: "low-power" });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.6));
    renderer.setClearColor(0x000000, 0);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(33, 1, 0.1, 80);
    camera.position.z = 7.2;

    const pointer = new THREE.Vector2(0, 0);
    const smoothPointer = new THREE.Vector2(0, 0);
    const clock = new THREE.Clock();
    let points: THREE.Points | null = null;
    let frame = 0;
    let disposed = false;

    const buildPortrait = (image: HTMLImageElement) => {
      if (disposed) return;
      const width = Math.min(window.innerWidth < 680 ? 180 : 280, image.naturalWidth);
      const height = Math.round(width * image.naturalHeight / image.naturalWidth);
      const sample = document.createElement("canvas");
      sample.width = width;
      sample.height = height;
      const context = sample.getContext("2d", { willReadFrequently: true });
      if (!context) return;
      context.drawImage(image, 0, 0, width, height);
      const pixels = context.getImageData(0, 0, width, height).data;
      const count = width * height;
      const positions = new Float32Array(count * 3);
      const colors = new Float32Array(count * 3);
      const alphas = new Float32Array(count);
      const seeds = new Float32Array(count);
      const portraitHeight = 4.7;
      const portraitWidth = portraitHeight * width / height;

      for (let y = 0; y < height; y++) {
        for (let x = 0; x < width; x++) {
          const index = y * width + x;
          const pixel = index * 4;
          const red = pixels[pixel] / 255;
          const green = pixels[pixel + 1] / 255;
          const blue = pixels[pixel + 2] / 255;
          const alpha = pixels[pixel + 3] / 255;
          const brightness = (red + green + blue) / 3;
          positions[index * 3] = (x / (width - 1) - 0.5) * portraitWidth;
          positions[index * 3 + 1] = (0.5 - y / (height - 1)) * portraitHeight;
          positions[index * 3 + 2] = (0.46 - brightness) * 0.42;
          colors[index * 3] = red;
          colors[index * 3 + 1] = green;
          colors[index * 3 + 2] = blue;
          alphas[index] = alpha;
          seeds[index] = Math.random();
        }
      }

      const geometry = new THREE.BufferGeometry();
      geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
      geometry.setAttribute("color", new THREE.BufferAttribute(colors, 3));
      geometry.setAttribute("aAlpha", new THREE.BufferAttribute(alphas, 1));
      geometry.setAttribute("aSeed", new THREE.BufferAttribute(seeds, 1));
      const material = new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        uniforms: { uTime: { value: 0 }, uPointer: { value: new THREE.Vector2(0, 0) }, uPixelRatio: { value: renderer.getPixelRatio() } },
        vertexShader: `
          attribute float aSeed;
          attribute float aAlpha;
          varying vec3 vColor;
          varying float vAlpha;
          varying float vDepth;
          uniform float uTime;
          uniform vec2 uPointer;
          uniform float uPixelRatio;
          void main() {
            vec3 p = position;
            float influence = exp(-distance(p.xy, uPointer * vec2(2.7, 3.6)) * 1.25);
            float wave = sin(p.x * 2.0 + uTime * 0.7 + aSeed * 5.0) * 0.025;
            p.z += wave + influence * sin(uTime * 1.6 + aSeed * 6.28) * 0.12;
            vec4 mvPosition = modelViewMatrix * vec4(p, 1.0);
            gl_Position = projectionMatrix * mvPosition;
            gl_PointSize = clamp((1.95 * uPixelRatio) * (6.0 / -mvPosition.z), 1.0, 3.0);
            vColor = color;
            vAlpha = aAlpha;
            vDepth = influence;
          }
        `,
        fragmentShader: `
          varying vec3 vColor;
          varying float vAlpha;
          varying float vDepth;
          void main() {
            vec2 uv = gl_PointCoord - 0.5;
            float circle = 1.0 - smoothstep(0.32, 0.5, length(uv));
            if (circle < 0.02 || vAlpha < 0.04) discard;
            gl_FragColor = vec4(vColor * (1.0 + vDepth * 0.12), circle * 0.32 * vAlpha);
          }
        `,
        vertexColors: true,
      });
      points = new THREE.Points(geometry, material);
      scene.add(points);
      stage.classList.add("portrait-ready");
    };

    const image = new Image();
    image.decoding = "async";
    image.onload = () => buildPortrait(image);
    image.src = "/jitendra-cutout.webp";

    const resize = () => {
      if (!stage.clientWidth || !stage.clientHeight) return;
      renderer.setSize(stage.clientWidth, stage.clientHeight, false);
      camera.aspect = stage.clientWidth / stage.clientHeight;
      camera.updateProjectionMatrix();
    };
    const move = (event: PointerEvent) => {
      const rect = stage.getBoundingClientRect();
      pointer.x = ((event.clientX - rect.left) / rect.width - 0.5) * 2;
      pointer.y = -((event.clientY - rect.top) / rect.height - 0.5) * 2;
    };
    const leave = () => pointer.set(0, 0);
    const observer = new ResizeObserver(resize);
    observer.observe(stage);
    stage.addEventListener("pointermove", move, { passive: true });
    stage.addEventListener("pointerleave", leave);
    resize();

    const draw = () => {
      if (disposed) return;
      frame = requestAnimationFrame(draw);
      const time = clock.getElapsedTime();
      smoothPointer.lerp(pointer, 0.045);
      if (points) {
        points.rotation.y += ((smoothPointer.x * 0.1) - points.rotation.y) * 0.035;
        points.rotation.x += ((smoothPointer.y * -0.06) - points.rotation.x) * 0.035;
        const shader = points.material as THREE.ShaderMaterial;
        shader.uniforms.uTime.value = time;
        shader.uniforms.uPointer.value.copy(smoothPointer);
      }
      renderer.render(scene, camera);
    };
    draw();

    return () => {
      disposed = true;
      cancelAnimationFrame(frame);
      observer.disconnect();
      stage.removeEventListener("pointermove", move);
      stage.removeEventListener("pointerleave", leave);
      if (points) {
        points.geometry.dispose();
        (points.material as THREE.Material).dispose();
      }
      renderer.dispose();
      stage.classList.remove("portrait-ready");
    };
  }, [motionOn]);

  return (
    <figure className="portrait-stage" ref={stageRef} aria-label="Interactive 3D portrait of Jitendra Barik">
      <img src="/jitendra-cutout.webp" alt="Jitendra Barik wearing a pale pink shirt" className="portrait-fallback" />
      <canvas ref={canvasRef} className="portrait-canvas" aria-hidden="true" />
      <div className="portrait-frame" aria-hidden="true" />
      <div className="portrait-caption"><span>JT / 01</span><span>MORE TO DISCOVER ↘</span></div>
      <figcaption className="sr-only">A subtle, interactive Three.js point-cloud portrait. Move a pointer over the portrait to shift its perspective.</figcaption>
    </figure>
  );
}
