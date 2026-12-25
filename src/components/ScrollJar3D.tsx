import {useEffect, useRef} from 'react';
import * as THREE from 'three';
import {RoomEnvironment} from 'three/examples/jsm/environments/RoomEnvironment.js';
import {createJarModel} from '../three/createJarModel';

const JAR_BOTTOM_LOCAL_Y = 0.68;

function smoothstep(t: number): number {
  const c = Math.max(0, Math.min(1, t));
  return c * c * (3 - 2 * c);
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

interface AnchorInfo {
  cx: number;
  bottomY: number;
  width: number;
  pageCenterY: number;
}

function getAnchor(name: string): AnchorInfo | null {
  const el = document.querySelector<HTMLElement>(`[data-jar-anchor="${name}"]`);
  if (!el) return null;
  const r = el.getBoundingClientRect();
  return {
    cx: r.left + r.width / 2,
    bottomY: r.bottom,
    width: r.width,
    pageCenterY: r.top + r.height / 2 + window.scrollY,
  };
}

/**
 * Deterministic, zero-lag scroll-choreographed 3D iGow jar.
 *
 * Uses strict HOLD zones at all three real photographic stages so the jar:
 * 1) Stays 100% locked above the Hero mossy branch (lid closed)
 * 2) Glides smoothly into Botanica, opens its lid, and locks 1:1 with ZERO drift
 *    onto the exact limestone slab contact line between bark and moss
 * 3) Glides smoothly IN FRONT of the Ingredients section (z-30) and locks 1:1
 *    with ZERO drift right inside the cupped palm hollow
 */
export function ScrollJar3D() {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const pointerRef = useRef({x: 0, y: 0});

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches;

    const isSoftwareGl = (() => {
      try {
        const probe = document.createElement('canvas').getContext('webgl2');
        if (!probe) return true;
        const ext = probe.getExtension('WEBGL_debug_renderer_info');
        const param = ext ? ext.UNMASKED_RENDERER_WEBGL : probe.RENDERER;
        const gpu = String(probe.getParameter(param));
        probe.getExtension('WEBGL_lose_context')?.loseContext();
        return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
      } catch {
        return true;
      }
    })();

    const signalJarReady = () => {
      (window as Window & {__igowJarReady?: boolean}).__igowJarReady = true;
      window.dispatchEvent(new CustomEvent('igow:jar3d-ready'));
    };

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      signalJarReady();
      return;
    }

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.NeutralToneMapping;
    renderer.toneMappingExposure = 0.94;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 1.75));
    renderer.setClearColor(0x000000, 0);
    renderer.shadowMap.enabled = false;
    renderer.setSize(window.innerWidth, window.innerHeight);

    const canvas = renderer.domElement;
    canvas.style.width = '100%';
    canvas.style.height = '100%';
    canvas.style.display = 'block';
    canvas.style.pointerEvents = 'none';
    canvas.setAttribute('aria-hidden', 'true');
    container.appendChild(canvas);

    const scene = new THREE.Scene();

    let viewW = window.innerWidth;
    let viewH = window.innerHeight;
    const camera = new THREE.OrthographicCamera(
      -viewW / 2,
      viewW / 2,
      viewH / 2,
      -viewH / 2,
      -1200,
      1200,
    );
    camera.position.set(0, 0, 600);
    camera.lookAt(0, 0, 0);

    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTex = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;
    scene.environmentIntensity = 0.52;
    pmremGenerator.dispose();

    const hemiLight = new THREE.HemisphereLight(0xf6f7f3, 0x7a7e6e, 0.78);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfffaf2, 1.44);
    keyLight.position.set(-240, 320, 420);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xe4ece2, 0.68);
    rimLight.position.set(320, 140, -180);
    scene.add(rimLight);

    const fillLight = new THREE.DirectionalLight(0xf2f0e8, 0.36);
    fillLight.position.set(200, -100, 300);
    scene.add(fillLight);

    const maxAniso = Math.min(4, renderer.capabilities.getMaxAnisotropy());
    const jar = createJarModel(isSoftwareGl, maxAniso);
    scene.add(jar.root);

    let disposed = false;
    let frameId = 0;
    let renderBusy = false;
    let renderDirty = false;
    let readySignaled = false;
    let fontsLoaded = false;

    const smoothPtr = {x: 0, y: 0};

    const renderNow = () => {
      if (disposed) return;

      const hero = getAnchor('hero');
      const botanica = getAnchor('botanica');
      const hand = getAnchor('hand');
      if (!hero || !botanica || !hand) return;

      // Exact unit scale from anchor width (jar outer diameter = 2.08 units)
      const heroScale = Math.max(42, Math.min(220, hero.width * 0.48));
      const botanicaScale = Math.max(36, Math.min(120, botanica.width * 0.48));
      const handScale = Math.max(32, Math.min(108, hand.width * 0.48));

      // Responsive cursor-tracking follow & 3D tilt (clearly turns & shifts toward pointer)
      smoothPtr.x += (pointerRef.current.x - smoothPtr.x) * 0.18;
      smoothPtr.y += (pointerRef.current.y - smoothPtr.y) * 0.18;
      const px = smoothPtr.x;
      const py = smoothPtr.y;

      const ptrRotY = px * 0.42;
      const ptrRotX = py * 0.22;
      const ptrRotZ = -px * 0.06;

      // Compute exact world center Y so jar's bottom edge sits FLUSH on each anchor.bottomY
      const centerFromBottom = (anchor: AnchorInfo, scale: number, rotX: number) => {
        const tiltDrop = Math.sin(Math.max(0, rotX)) * 0.18;
        return viewH / 2 - anchor.bottomY + (JAR_BOTTOM_LOCAL_Y - tiltDrop) * scale;
      };

      const heroShiftX = px * Math.min(34, heroScale * 0.28);
      const heroShiftY = -py * Math.min(16, heroScale * 0.13);
      const botShiftX = px * Math.min(26, botanicaScale * 0.22);
      const botShiftY = -py * Math.min(12, botanicaScale * 0.1);
      const handShiftX = px * Math.min(24, handScale * 0.22);
      const handShiftY = -py * Math.min(12, handScale * 0.11);

      const heroRotX = 0.08 + ptrRotX;
      const botRotX = 0.2 + ptrRotX * 0.9;
      const handRotX = 0.18 + ptrRotX * 0.9;

      const heroX = hero.cx - viewW / 2 + heroShiftX;
      const heroY = centerFromBottom(hero, heroScale, 0.08) + heroShiftY;

      const botX = botanica.cx - viewW / 2 + botShiftX;
      const botY = centerFromBottom(botanica, botanicaScale, 0.2) + botShiftY;

      const handX = hand.cx - viewW / 2 + handShiftX;
      const handY = centerFromBottom(hand, handScale, 0.18) + handShiftY;

      // Strict deterministic HOLD windows so the jar stays anchored to each stage
      const scrollY = window.scrollY;
      const heroLeave = Math.max(24, hero.pageCenterY - viewH * 0.46);
      const botArrive = Math.max(heroLeave + 120, botanica.pageCenterY - viewH * 0.72);
      const botLeave = Math.max(botArrive + 160, botanica.pageCenterY - viewH * 0.34);
      const handArrive = Math.max(botLeave + 160, hand.pageCenterY - viewH * 0.68);

      let x = heroX;
      let y = heroY;
      let scale = heroScale;
      let rotX = heroRotX;
      let rotY = ptrRotY;
      let rotZ = ptrRotZ;
      let lidOpen = 0;
      let lidOpacity = 1;
      let shadowOffsetY = -0.18;
      let shadowOpacity = 0.36;
      let shadowScale = 1.02;

      if (scrollY <= heroLeave) {
        // ZONE A: Hero mossy branch
        x = heroX;
        y = heroY;
        scale = heroScale;
        rotX = heroRotX;
        rotY = ptrRotY;
        rotZ = ptrRotZ;
        lidOpen = 0;
        lidOpacity = 1;
        shadowOffsetY = -0.18;
        shadowOpacity = 0.36;
        shadowScale = 1.02;
      } else if (scrollY < botArrive) {
        // TRANSITION 1: Hero -> Botanica slab (smooth parabolic glide + lid lifts open)
        const t = smoothstep((scrollY - heroLeave) / (botArrive - heroLeave));
        const arc = Math.sin(t * Math.PI) * Math.min(48, viewH * 0.055);
        x = lerp(heroX, botX, t);
        y = lerp(heroY, botY, t) + arc;
        scale = lerp(heroScale, botanicaScale, t);
        rotX = lerp(heroRotX, botRotX, t);
        rotY = lerp(ptrRotY, -0.18 + ptrRotY * 0.9, t) + Math.sin(t * Math.PI) * 0.62;
        rotZ = lerp(ptrRotZ, ptrRotZ * 0.85, t) + Math.sin(t * Math.PI) * -0.05;
        lidOpen = smoothstep((t - 0.25) / 0.55);
        lidOpacity = 1 - smoothstep((t - 0.45) / 0.38);
        shadowOffsetY = lerp(-0.18, 0.02, t);
        shadowOpacity = lerp(0.36, 0.58, t);
        shadowScale = lerp(1.02, 1.05, t);
      } else if (scrollY <= botLeave) {
        // ZONE B: Limestone slab
        x = botX;
        y = botY;
        scale = botanicaScale;
        rotX = botRotX;
        rotY = -0.18 + ptrRotY * 0.9;
        rotZ = ptrRotZ * 0.85;
        lidOpen = 1;
        lidOpacity = 0;
        shadowOffsetY = 0.02;
        shadowOpacity = 0.58;
        shadowScale = 1.05;
      } else if (scrollY < handArrive) {
        // TRANSITION 2: Botanica -> Hand (smoothly glides IN FRONT of ingredient cards)
        const t = smoothstep((scrollY - botLeave) / (handArrive - botLeave));
        const arc = Math.sin(t * Math.PI) * Math.min(36, viewH * 0.04);
        x = lerp(botX, handX, t);
        y = lerp(botY, handY, t) + arc;
        scale = lerp(botanicaScale, handScale, t);
        rotX = lerp(botRotX, handRotX, t) + Math.sin(t * Math.PI) * 0.08;
        rotY =
          lerp(-0.18 + ptrRotY * 0.9, 0.14 + ptrRotY * 0.88, t) +
          Math.sin(t * Math.PI) * Math.PI * 0.68;
        rotZ = lerp(ptrRotZ * 0.85, -0.02 + ptrRotZ * 0.8, t) + Math.sin(t * Math.PI) * 0.05;
        lidOpen = 1;
        lidOpacity = 0;
        shadowOffsetY = lerp(0.02, 0.03, t);
        shadowOpacity = lerp(0.58, 0.5, t);
        shadowScale = lerp(1.05, 0.94, t);
      } else {
        // ZONE C: Cupped palm hollow
        x = handX;
        y = handY;
        scale = handScale;
        rotX = handRotX;
        rotY = 0.14 + ptrRotY * 0.88;
        rotZ = -0.02 + ptrRotZ * 0.8;
        lidOpen = 1;
        lidOpacity = 0;
        shadowOffsetY = 0.03;
        shadowOpacity = 0.5;
        shadowScale = 0.94;
      }

      jar.root.position.set(x, y, 0);
      jar.root.scale.setScalar(scale);
      jar.root.rotation.set(rotX, rotY, rotZ, 'YXZ');

      jar.lidGroup.position.set(lidOpen * 0.16, lidOpen * 1.0, lidOpen * -0.08);
      jar.lidGroup.rotation.set(lidOpen * -0.14, lidOpen * 1.05, lidOpen * -0.1);
      jar.lidGroup.visible = lidOpacity > 0.02;
      jar.lidMaterials.forEach((mat, idx) => {
        if ('opacity' in mat) {
          (mat as THREE.MeshStandardMaterial).opacity =
            idx === 1 ? lidOpacity * 0.78 : lidOpacity;
        }
      });

      jar.shadowMesh.position.x = -px * 0.14;
      jar.shadowMesh.position.y = -0.68 + shadowOffsetY;
      jar.shadowMesh.scale.set(shadowScale, 1, shadowScale);
      jar.shadowMaterial.opacity = shadowOpacity;

      renderer.render(scene, camera);
      if (fontsLoaded && !readySignaled) {
        readySignaled = true;
        signalJarReady();
      }
    };

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync?.(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      if (!sync) {
        frameId = window.setTimeout(cb, 80);
        return;
      }
      const poll = () => {
        if (disposed) {
          gl.deleteSync(sync);
          return;
        }
        const state = gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    }

    const requestRender = () => {
      if (disposed) return;
      if (renderBusy) {
        renderDirty = true;
        return;
      }
      renderBusy = true;
      frameId = requestAnimationFrame(() => {
        renderDirty = false;
        renderNow();
        const done = () => {
          renderBusy = false;
          const ptrMoving =
            !prefersReducedMotion &&
            !isSoftwareGl &&
            (Math.abs(pointerRef.current.x - smoothPtr.x) > 0.008 ||
              Math.abs(pointerRef.current.y - smoothPtr.y) > 0.008);
          if (renderDirty || ptrMoving) {
            requestRender();
          }
        };
        if (isSoftwareGl) {
          afterDraw(done);
        } else {
          done();
        }
      });
    };

    const onScroll = () => requestRender();
    const onPointerMove = (event: PointerEvent) => {
      if (prefersReducedMotion || isSoftwareGl) return;
      pointerRef.current.x = (event.clientX / window.innerWidth) * 2 - 1;
      pointerRef.current.y = (event.clientY / window.innerHeight) * 2 - 1;
      requestRender();
    };
    const onResize = () => {
      viewW = window.innerWidth;
      viewH = window.innerHeight;
      camera.left = -viewW / 2;
      camera.right = viewW / 2;
      camera.top = viewH / 2;
      camera.bottom = -viewH / 2;
      camera.updateProjectionMatrix();
      renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 1.75));
      renderer.setSize(viewW, viewH);
      requestRender();
    };
    const onContextLost = (event: Event) => {
      event.preventDefault();
      cancelAnimationFrame(frameId);
      window.clearTimeout(frameId);
      renderBusy = false;
    };
    const onContextRestored = () => requestRender();

    window.addEventListener('scroll', onScroll, {passive: true});
    window.addEventListener('resize', onResize, {passive: true});
    window.addEventListener('pointermove', onPointerMove, {passive: true});
    canvas.addEventListener('webglcontextlost', onContextLost);
    canvas.addEventListener('webglcontextrestored', onContextRestored);

    requestRender();
    const settle1 = window.setTimeout(requestRender, 180);
    const settle2 = window.setTimeout(requestRender, 650);

    // Repaint the 3D jar label once webfonts finish loading, then mark 3D scene ready
    const readyFonts =
      'fonts' in document ? document.fonts.ready.catch(() => {}) : Promise.resolve();
    void readyFonts.then(() => {
      if (disposed) return;
      fontsLoaded = true;
      jar.refreshLabel();
      requestRender();
    });

    return () => {
      disposed = true;
      delete (window as Window & {__igowJarReady?: boolean}).__igowJarReady;
      window.clearTimeout(settle1);
      window.clearTimeout(settle2);
      cancelAnimationFrame(frameId);
      window.clearTimeout(frameId);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onResize);
      window.removeEventListener('pointermove', onPointerMove);
      canvas.removeEventListener('webglcontextlost', onContextLost);
      canvas.removeEventListener('webglcontextrestored', onContextRestored);
      jar.dispose();
      envTex.dispose();
      renderer.dispose();
      if (canvas.parentNode === container) {
        container.removeChild(canvas);
      }
    };
  }, []);

  return (
    <div
      ref={mountRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-30 overflow-hidden"
    />
  );
}
