import * as THREE from 'three';

export interface JarModelHandle {
  root: THREE.Group;
  bodyGroup: THREE.Group;
  lidGroup: THREE.Group;
  lidMaterials: THREE.Material[];
  shadowMesh: THREE.Mesh;
  shadowMaterial: THREE.MeshBasicMaterial;
  refreshLabel: () => void;
  dispose: () => void;
}

function drawLabelCanvas(canvas: HTMLCanvasElement): void {
  const ctx = canvas.getContext('2d')!;
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  // Warm butter-cream translucent wrap-around paper matching reference jar
  const bgGrad = ctx.createLinearGradient(0, 0, 2048, 0);
  bgGrad.addColorStop(0.0, '#ded6b0');
  bgGrad.addColorStop(0.24, '#e9e2c1');
  bgGrad.addColorStop(0.5, '#ede7c8');
  bgGrad.addColorStop(0.76, '#e6dfb9');
  bgGrad.addColorStop(1.0, '#ded6b0');
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Subtle vertical shading simulating light wrapping around glass cylinder
  const vGrad = ctx.createLinearGradient(0, 0, 0, 512);
  vGrad.addColorStop(0, 'rgba(92, 86, 62, 0.22)');
  vGrad.addColorStop(0.14, 'rgba(255, 255, 250, 0.14)');
  vGrad.addColorStop(0.52, 'rgba(255, 255, 255, 0)');
  vGrad.addColorStop(0.84, 'rgba(100, 94, 68, 0.1)');
  vGrad.addColorStop(1, 'rgba(72, 67, 48, 0.3)');
  ctx.fillStyle = vGrad;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Ultra-subtle tactile paper grain
  for (let i = 0; i < 3800; i++) {
    const x = Math.random() * canvas.width;
    const y = Math.random() * canvas.height;
    const alpha = Math.random() * 0.028;
    ctx.fillStyle = `rgba(80, 75, 58, ${alpha})`;
    ctx.fillRect(x, y, 2, 2);
  }

  // Front label centered at u = 0.5 (x = 1024)
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  ctx.fillStyle = '#181a15';
  ctx.font = '500 42px "Plus Jakarta Sans", "DM Sans", -apple-system, sans-serif';
  ctx.fillText('Santal & Moss', 1024, 148);

  ctx.fillStyle = '#090a08';
  ctx.font = '700 156px "Plus Jakarta Sans", -apple-system, sans-serif';
  ctx.fillText('iGow', 1024, 266);

  ctx.fillStyle = '#1b1d18';
  ctx.font = '500 42px "Plus Jakarta Sans", "DM Sans", -apple-system, sans-serif';
  ctx.fillText('Body Cream', 1024, 384);

  // Quiet authentic back-label copy at u = 0 / 1 edge (wraps around rear of jar)
  const drawBackCopy = (cx: number) => {
    ctx.fillStyle = '#3b3e36';
    ctx.font = '600 24px "Plus Jakarta Sans", -apple-system, sans-serif';
    ctx.fillText('BOTANICAL FORMULATION', cx, 152);

    ctx.fillStyle = '#4e5248';
    ctx.font = '400 22px "DM Sans", -apple-system, sans-serif';
    ctx.fillText('Santalum spicatum · Wild moss extract', cx, 210);
    ctx.fillText('Cold-pressed jojoba · Vetiver root', cx, 246);
    ctx.fillText('Apply to damp skin after bathing.', cx, 304);

    ctx.fillStyle = '#232620';
    ctx.font = '500 22px "Plus Jakarta Sans", -apple-system, sans-serif';
    ctx.fillText('100 ml / 3.4 fl oz', cx, 368);
  };

  drawBackCopy(20);
  drawBackCopy(2028);

  // Thin crisp hairlines along label top & bottom edges
  ctx.fillStyle = 'rgba(255, 255, 255, 0.35)';
  ctx.fillRect(0, 0, canvas.width, 4);
  ctx.fillStyle = 'rgba(90, 86, 70, 0.16)';
  ctx.fillRect(0, 508, canvas.width, 4);
}

function createLabelTexture(maxAnisotropy: number): {
  texture: THREE.CanvasTexture;
  refresh: () => void;
} {
  const canvas = document.createElement('canvas');
  canvas.width = 2048;
  canvas.height = 512;
  drawLabelCanvas(canvas);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = maxAnisotropy;
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.ClampToEdgeWrapping;
  return {
    texture,
    refresh: () => {
      drawLabelCanvas(canvas);
      texture.needsUpdate = true;
    },
  };
}

function createCreamSwirlTexture(maxAnisotropy: number): {
  map: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
} {
  const size = 512;
  const colorCanvas = document.createElement('canvas');
  colorCanvas.width = size;
  colorCanvas.height = size;
  const cCtx = colorCanvas.getContext('2d')!;

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = size;
  bumpCanvas.height = size;
  const bCtx = bumpCanvas.getContext('2d')!;

  const cx = size / 2;
  const cy = size / 2;

  const baseGrad = cCtx.createRadialGradient(cx, cy, 8, cx, cy, size * 0.52);
  baseGrad.addColorStop(0, '#f7f4ea');
  baseGrad.addColorStop(0.45, '#eee8d6');
  baseGrad.addColorStop(1, '#dbd4bc');
  cCtx.fillStyle = baseGrad;
  cCtx.fillRect(0, 0, size, size);

  bCtx.fillStyle = '#808080';
  bCtx.fillRect(0, 0, size, size);

  // Draw organic whipped spiral ridges
  for (let i = 0; i < 6; i++) {
    const startAngle = (i / 6) * Math.PI * 2;
    cCtx.beginPath();
    bCtx.beginPath();
    for (let t = 0; t <= 1; t += 0.02) {
      const r = t * size * 0.44;
      const angle = startAngle + t * Math.PI * 2.15;
      const x = cx + Math.cos(angle) * r;
      const y = cy + Math.sin(angle) * r;
      if (t === 0) {
        cCtx.moveTo(x, y);
        bCtx.moveTo(x, y);
      } else {
        cCtx.lineTo(x, y);
        bCtx.lineTo(x, y);
      }
    }
    cCtx.strokeStyle = 'rgba(255, 255, 250, 0.45)';
    cCtx.lineWidth = 18;
    cCtx.lineCap = 'round';
    cCtx.stroke();

    bCtx.strokeStyle = 'rgba(225, 225, 225, 0.55)';
    bCtx.lineWidth = 22;
    bCtx.lineCap = 'round';
    bCtx.stroke();
  }

  const map = new THREE.CanvasTexture(colorCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = maxAnisotropy;

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.anisotropy = maxAnisotropy;

  return {map, bumpMap};
}

function createMatteLidRoughnessTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#929292';
  ctx.fillRect(0, 0, size, size);
  for (let i = 0; i < 4500; i++) {
    const x = Math.random() * size;
    const y = Math.random() * size;
    const shade = 128 + Math.floor((Math.random() - 0.5) * 34);
    ctx.fillStyle = `rgb(${shade},${shade},${shade})`;
    ctx.fillRect(x, y, 2, 2);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

function createContactShadowTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createRadialGradient(
    size / 2,
    size / 2,
    size * 0.08,
    size / 2,
    size / 2,
    size * 0.48,
  );
  grad.addColorStop(0, 'rgba(18, 22, 16, 0.55)');
  grad.addColorStop(0.55, 'rgba(18, 22, 16, 0.22)');
  grad.addColorStop(1, 'rgba(18, 22, 16, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);
  return new THREE.CanvasTexture(canvas);
}

/**
 * Builds a composite multi-part 3D iGow Body Cream glass jar
 * with heavy flint base, inner cream swirl, wrap-around label, neck threads,
 * detachable matte grey screw lid, and grounded radial contact shadow.
 */
export function createJarModel(
  isSoftwareGl: boolean,
  maxAnisotropy: number,
): JarModelHandle {
  const root = new THREE.Group();
  const bodyGroup = new THREE.Group();
  const lidGroup = new THREE.Group();

  root.add(bodyGroup);
  root.add(lidGroup);

  const geometries: THREE.BufferGeometry[] = [];
  const materials: THREE.Material[] = [];
  const textures: THREE.Texture[] = [];

  const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => {
    geometries.push(g);
    return g;
  };
  const trackMat = <T extends THREE.Material>(m: T): T => {
    materials.push(m);
    return m;
  };
  const trackTex = <T extends THREE.Texture>(t: T): T => {
    textures.push(t);
    return t;
  };

  // --- Shared Proportions (world units, centered at Y = 0) ---
  // Total closed height: ~1.36 units, outer diameter: ~2.12 units
  const jarBottom = -0.68;
  const jarRadius = 1.04;
  const shoulderY = 0.22;
  const neckY = 0.46;

  // 1. Heavy Flint Glass Outer Vessel (LatheGeometry with thick base curve)
  const glassPoints = [
    new THREE.Vector2(0.0, jarBottom),
    new THREE.Vector2(jarRadius - 0.14, jarBottom),
    new THREE.Vector2(jarRadius - 0.04, jarBottom + 0.025),
    new THREE.Vector2(jarRadius, jarBottom + 0.11),
    new THREE.Vector2(jarRadius, shoulderY - 0.04),
    new THREE.Vector2(jarRadius - 0.03, shoulderY + 0.04),
    new THREE.Vector2(jarRadius - 0.085, shoulderY + 0.08),
    new THREE.Vector2(jarRadius - 0.085, neckY - 0.02),
    new THREE.Vector2(jarRadius - 0.11, neckY),
    new THREE.Vector2(jarRadius - 0.16, neckY),
    new THREE.Vector2(jarRadius - 0.16, shoulderY + 0.05),
    new THREE.Vector2(jarRadius - 0.1, shoulderY - 0.01),
    new THREE.Vector2(jarRadius - 0.1, jarBottom + 0.17),
    new THREE.Vector2(jarRadius - 0.16, jarBottom + 0.12),
    new THREE.Vector2(0.0, jarBottom + 0.12),
  ];
  const outerGlassGeo = trackGeo(new THREE.LatheGeometry(glassPoints, 64));
  const outerGlassMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#eef2ec'),
      metalness: 0.02,
      roughness: 0.04,
      clearcoat: 1.0,
      clearcoatRoughness: 0.03,
      ior: 1.52,
      reflectivity: 0.95,
      envMapIntensity: 1.55,
      transparent: true,
      opacity: isSoftwareGl ? 0.13 : 0.14,
      depthWrite: false,
      side: THREE.DoubleSide,
    }),
  );
  const outerGlassMesh = new THREE.Mesh(outerGlassGeo, outerGlassMat);
  outerGlassMesh.renderOrder = 4;
  bodyGroup.add(outerGlassMesh);

  // 2. Heavy Thick Glass Base Optical Ring (crisp refracted rim at bottom)
  const baseRingGeo = trackGeo(new THREE.TorusGeometry(jarRadius - 0.095, 0.052, 16, 64));
  baseRingGeo.rotateX(Math.PI / 2);
  const baseRingMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#6f746f'),
      metalness: 0.22,
      roughness: 0.14,
      clearcoat: 1.0,
      transparent: true,
      opacity: 0.62,
      depthWrite: false,
    }),
  );
  const baseRingMesh = new THREE.Mesh(baseRingGeo, baseRingMat);
  baseRingMesh.position.y = jarBottom + 0.075;
  baseRingMesh.renderOrder = 3;
  bodyGroup.add(baseRingMesh);

  // Glass base inner dark shadow cushion for convincing thickness
  const baseDiscGeo = trackGeo(new THREE.CylinderGeometry(jarRadius - 0.12, jarRadius - 0.15, 0.045, 48));
  const baseDiscMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: new THREE.Color('#3b3f39'),
      roughness: 0.22,
      metalness: 0.1,
      transparent: true,
      opacity: 0.34,
      depthWrite: false,
    }),
  );
  const baseDiscMesh = new THREE.Mesh(baseDiscGeo, baseDiscMat);
  baseDiscMesh.position.y = jarBottom + 0.11;
  baseDiscMesh.renderOrder = 2;
  bodyGroup.add(baseDiscMesh);

  // 3. Cream Balm Core (visible through glass wall)
  const creamCoreGeo = trackGeo(new THREE.CylinderGeometry(jarRadius - 0.105, jarRadius - 0.115, 0.72, 64));
  const creamCoreMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: new THREE.Color('#e0d7b4'),
      roughness: 0.68,
      metalness: 0.0,
    }),
  );
  const creamCoreMesh = new THREE.Mesh(creamCoreGeo, creamCoreMat);
  creamCoreMesh.position.y = jarBottom + 0.51;
  creamCoreMesh.renderOrder = 1;
  bodyGroup.add(creamCoreMesh);

  // 4. Sculpted Whipped Cream Swirl Top (clearly revealed when lid lifts open!)
  const {map: swirlMap, bumpMap: swirlBump} = createCreamSwirlTexture(maxAnisotropy);
  trackTex(swirlMap);
  trackTex(swirlBump);

  const swirlProfile = [
    new THREE.Vector2(0.0, 0.115),
    new THREE.Vector2(0.11, 0.058),
    new THREE.Vector2(0.28, 0.032),
    new THREE.Vector2(0.48, 0.046),
    new THREE.Vector2(0.68, 0.022),
    new THREE.Vector2(0.84, 0.008),
    new THREE.Vector2(jarRadius - 0.11, 0.0),
  ];
  const swirlGeo = trackGeo(new THREE.LatheGeometry(swirlProfile, 64));
  // Re-map UVs top-down so spiral swirl texture centers around cream peak
  const posAttr = swirlGeo.attributes.position;
  const uvAttr = swirlGeo.attributes.uv;
  const maxR = jarRadius - 0.11;
  for (let i = 0; i < posAttr.count; i++) {
    const x = posAttr.getX(i);
    const z = posAttr.getZ(i);
    uvAttr.setXY(i, x / (maxR * 2) + 0.5, z / (maxR * 2) + 0.5);
  }
  uvAttr.needsUpdate = true;

  const swirlMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      map: swirlMap,
      bumpMap: swirlBump,
      bumpScale: 0.018,
      roughness: 0.48,
      metalness: 0.0,
      clearcoat: 0.28,
      clearcoatRoughness: 0.42,
    }),
  );
  const swirlMesh = new THREE.Mesh(swirlGeo, swirlMat);
  swirlMesh.position.y = jarBottom + 0.87;
  swirlMesh.renderOrder = 2;
  bodyGroup.add(swirlMesh);

  // 5. Wrap-Around Label (high-res canvas texture with crisp "iGow" copy)
  const labelHandle = createLabelTexture(maxAnisotropy);
  const labelTex = trackTex(labelHandle.texture);
  // Rotate cylinder so u=0.5 ("iGow") faces +Z camera directly
  const labelGeo = trackGeo(
    new THREE.CylinderGeometry(jarRadius - 0.018, jarRadius - 0.018, 0.68, 64, 1, true),
  );
  labelGeo.rotateY(-Math.PI);

  const labelMat = trackMat(
    new THREE.MeshStandardMaterial({
      map: labelTex,
      roughness: 0.68,
      metalness: 0.0,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    }),
  );
  const labelMesh = new THREE.Mesh(labelGeo, labelMat);
  labelMesh.position.y = jarBottom + 0.525;
  labelMesh.renderOrder = 2;
  bodyGroup.add(labelMesh);

  // 6. Molded Glass Neck Threads (visible when lid opens!)
  const threadMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#dfe3dd'),
      roughness: 0.14,
      metalness: 0.05,
      clearcoat: 1.0,
      transparent: true,
      opacity: 0.72,
    }),
  );
  [0.29, 0.35, 0.41].forEach((ty) => {
    const tGeo = trackGeo(new THREE.TorusGeometry(jarRadius - 0.088, 0.015, 10, 48));
    tGeo.rotateX(Math.PI / 2);
    const tMesh = new THREE.Mesh(tGeo, threadMat);
    tMesh.position.y = ty;
    tMesh.renderOrder = 4;
    bodyGroup.add(tMesh);
  });

  // Glass top mouth lip highlight ring
  const lipGeo = trackGeo(new THREE.TorusGeometry(jarRadius - 0.125, 0.026, 16, 64));
  lipGeo.rotateX(Math.PI / 2);
  const lipMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#ffffff'),
      roughness: 0.08,
      metalness: 0.05,
      clearcoat: 1.0,
      transparent: true,
      opacity: 0.78,
    }),
  );
  const lipMesh = new THREE.Mesh(lipGeo, lipMat);
  lipMesh.position.y = neckY;
  lipMesh.renderOrder = 5;
  bodyGroup.add(lipMesh);

  // --- 7. Detachable Matte Cool-Grey Screw Lid Assembly ---
  const lidRoughTex = trackTex(createMatteLidRoughnessTexture());
  const lidRadius = jarRadius + 0.032;
  const lidBottom = shoulderY + 0.02;
  const lidTop = 0.68;

  const lidPoints = [
    new THREE.Vector2(0.0, lidTop),
    new THREE.Vector2(lidRadius - 0.1, lidTop),
    new THREE.Vector2(lidRadius - 0.03, lidTop - 0.02),
    new THREE.Vector2(lidRadius, lidTop - 0.075),
    new THREE.Vector2(lidRadius, lidBottom + 0.04),
    new THREE.Vector2(lidRadius - 0.025, lidBottom),
    new THREE.Vector2(lidRadius - 0.075, lidBottom),
    new THREE.Vector2(lidRadius - 0.075, lidTop - 0.09),
    new THREE.Vector2(0.0, lidTop - 0.09),
  ];
  const lidGeo = trackGeo(new THREE.LatheGeometry(lidPoints, 64));
  const lidMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: new THREE.Color('#141514'),
      roughness: 0.52,
      roughnessMap: lidRoughTex,
      metalness: 0.08,
      transparent: true,
      opacity: 1,
    }),
  );
  const lidMesh = new THREE.Mesh(lidGeo, lidMat);
  lidMesh.castShadow = true;
  lidMesh.receiveShadow = true;
  lidMesh.renderOrder = 6;
  lidGroup.add(lidMesh);

  // Dark seam shadow collar right beneath the cap
  const collarGeo = trackGeo(new THREE.TorusGeometry(jarRadius - 0.02, 0.022, 12, 64));
  collarGeo.rotateX(Math.PI / 2);
  const collarMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: new THREE.Color('#080908'),
      roughness: 0.58,
      metalness: 0.08,
      transparent: true,
      opacity: 0.88,
    }),
  );
  const collarMesh = new THREE.Mesh(collarGeo, collarMat);
  collarMesh.position.y = lidBottom + 0.005;
  collarMesh.renderOrder = 5;
  lidGroup.add(collarMesh);

  // Subtle recessed inner cap liner disc (visible as lid lifts off)
  const linerGeo = trackGeo(new THREE.CylinderGeometry(lidRadius - 0.09, lidRadius - 0.09, 0.02, 48));
  const linerMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: new THREE.Color('#d9dcda'),
      roughness: 0.5,
      metalness: 0.02,
      transparent: true,
      opacity: 1,
    }),
  );
  const linerMesh = new THREE.Mesh(linerGeo, linerMat);
  linerMesh.position.y = lidTop - 0.1;
  linerMesh.renderOrder = 5;
  lidGroup.add(linerMesh);

  // --- 8. Soft Radial Contact Shadow Plane ---
  const shadowTex = trackTex(createContactShadowTexture());
  const shadowGeo = trackGeo(new THREE.PlaneGeometry(3.2, 1.3));
  shadowGeo.rotateX(-Math.PI / 2);
  const shadowMaterial = trackMat(
    new THREE.MeshBasicMaterial({
      map: shadowTex,
      transparent: true,
      opacity: 0.42,
      depthWrite: false,
    }),
  );
  const shadowMesh = new THREE.Mesh(shadowGeo, shadowMaterial);
  shadowMesh.position.set(0, jarBottom - 0.06, 0);
  shadowMesh.renderOrder = 0;
  root.add(shadowMesh);

  return {
    root,
    bodyGroup,
    lidGroup,
    lidMaterials: [lidMat, collarMat, linerMat],
    shadowMesh,
    shadowMaterial,
    refreshLabel: labelHandle.refresh,
    dispose: () => {
      geometries.forEach((g) => g.dispose());
      materials.forEach((m) => m.dispose());
      textures.forEach((t) => t.dispose());
    },
  };
}
