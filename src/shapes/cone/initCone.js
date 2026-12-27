import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import {
  addStudioLights,
  createAppearanceController,
  createInfoPin,
  formatIdNumber,
  frameObjectForHero,
  groundObjectToGrid,
  observeContainerResize,
  positionInfoPin,
} from "../shared/shapeAppearance.js";

const GRID_Y = -1.6;
const SCALE = 0.125;
const RADIAL_SEGMENTS = 48;
const HEIGHT_SEGMENTS = 4;
const INTERNAL_RIB_COUNT = 12;

function easeInOutCubic(t) {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

export function initCone({
  mountEl,
  initialTheme = "light",
  initialMaterialMode = "acrylic",
  initialDimensions,
  autoRotate = false,
  enableZoom = true,
  heroFraming = false,
  onExampleChange,
  onProgressChange,
  onInfoChange,
}) {
  /* Scene */
  const scene = new THREE.Scene();
  addStudioLights(scene);

  const appearance = createAppearanceController({
    scene,
    initialTheme,
    initialMode: initialMaterialMode,
    gridY: GRID_Y,
  });

  const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 1000);
  camera.position.set(4.6, 4.0, 5.8);

  const renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  mountEl.appendChild(renderer.domElement);

  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.enableZoom = enableZoom;
  controls.autoRotate = Boolean(autoRotate);
  controls.autoRotateSpeed = 1.1;
  controls.target.set(0, -0.45, 0);

  const stopAutoRotate = () => {
    controls.autoRotate = false;
  };
  controls.addEventListener("start", stopAutoRotate);

  /* Params (in cm, mapped via SCALE to Three.js units) */
  let rCm = THREE.MathUtils.clamp(Number(initialDimensions?.r) || 8, 4, 14);
  let tCm = THREE.MathUtils.clamp(Number(initialDimensions?.t) || 16, 8, 24);
  let radius = rCm * SCALE;
  let height = tCm * SCALE;

  /* Materials (outer edges in all modes, internal ribs only in wireframe) */
  const lateralMat = appearance.createFaceMaterial("lateral");
  const baseMat = appearance.createFaceMaterial("base");
  const outerEdgeMat = appearance.createEdgeMaterial();
  const internalWireMat = appearance.createEdgeMaterial({
    faint: true,
    wireframeOnly: true,
  });

  /* Hierarchy */
  const coneGroup = new THREE.Group();
  scene.add(coneGroup);

  let baseMesh = null;
  let baseOutline = null;
  let lateralMesh = null;
  let lateralOutline = null;
  let lateralInternalWire = null;

  /* State */
  let animating = false;
  let targetProgress = 0;
  let progress = 0;
  let lastReportedPercent = 0;
  const animationSpeed = 2.4;
  let raf = 0;
  let lastTime = 0;
  let activeHighlight = null;

  function updateHighlightVisuals() {
    if (!activeHighlight) {
      appearance.clearHighlight();
      return;
    }

    if (activeHighlight === "volume") {
      appearance.hideDimensionGuide();
      appearance.setHighlightedRoles(["base", "lateral"], "volume");
      return;
    }

    if (activeHighlight === "surfaceArea") {
      appearance.hideDimensionGuide();
      appearance.setHighlightedRoles(["base", "lateral"], "roles");
      return;
    }

    if (activeHighlight === "lateralArea" || activeHighlight === "lateral") {
      appearance.hideDimensionGuide();
      appearance.setHighlightedRoles(["lateral"], "roles");
      return;
    }

    if (
      activeHighlight === "r" ||
      activeHighlight === "t" ||
      activeHighlight === "s" ||
      activeHighlight === "slantHeight"
    ) {
      appearance.setHighlightedRoles(null);
      if (progress <= 0.05) {
        if (activeHighlight === "r") {
          appearance.showDimensionGuide(
            new THREE.Vector3(0, 0, 0),
            new THREE.Vector3(radius, 0, 0),
            coneGroup.position
          );
        } else if (activeHighlight === "t") {
          appearance.showDimensionGuide(
            new THREE.Vector3(0, 0, 0),
            new THREE.Vector3(0, height, 0),
            coneGroup.position
          );
        } else {
          appearance.showDimensionGuide(
            new THREE.Vector3(0, height, 0),
            new THREE.Vector3(radius, 0, 0),
            coneGroup.position
          );
        }
      } else {
        appearance.hideDimensionGuide();
      }
      return;
    }

    appearance.clearHighlight();
  }

  /* Info pins (exact 3D feature anchors) */
  let showInfo = false;
  const apexPin = createInfoPin(mountEl, "Titik Puncak", "top");
  const slantPin = createInfoPin(
    mountEl,
    `Garis Pelukis (s = ${formatIdNumber(Math.hypot(rCm, tCm), 1)}\u00A0cm)`,
    "right"
  );
  const basePin = createInfoPin(mountEl, `Alas (r = ${rCm}\u00A0cm)`, "left");

  const infoPins = [
    { pin: apexPin, getPos: () => new THREE.Vector3(0, height, 0) },
    { pin: slantPin, getPos: () => new THREE.Vector3(radius * 0.5, height * 0.5, 0) },
    {
      pin: basePin,
      getPos: () => new THREE.Vector3(-radius * 0.5, 0, radius * 0.866),
    },
  ];

  function setInfoVisible(next) {
    if (showInfo !== next) {
      showInfo = next;
      onInfoChange?.(showInfo);
    }
    updateInfoLabels();
  }

  function updateInfoLabels() {
    if (!showInfo || progress > 0.001) {
      infoPins.forEach(({ pin }) => (pin.element.style.display = "none"));
      return;
    }

    const rect = mountEl.getBoundingClientRect();

    infoPins.forEach(({ pin, getPos }) => {
      const world = getPos().applyMatrix4(coneGroup.matrixWorld);
      positionInfoPin(pin, world, camera, rect);
    });
  }

  function reportProgress(p) {
    const pct = Math.round(p * 100);
    if (pct !== lastReportedPercent) {
      lastReportedPercent = pct;
      onProgressChange?.(p);
    }
  }

  /* Example */
  function emitExample() {
    const r = rCm;
    const t = tCm;
    const s = Math.sqrt(r ** 2 + t ** 2);
    const v = (1 / 3) * Math.PI * r ** 2 * t;
    const ls = Math.PI * r * s;
    const lp = Math.PI * r * (r + s);

    onExampleChange?.({
      lines: [
        `r = ${formatIdNumber(r, 0)}\u00A0cm, t = ${formatIdNumber(t, 0)}\u00A0cm`,
        `s = √(${formatIdNumber(r, 0)}² + ${formatIdNumber(t, 0)}²) = ${formatIdNumber(s, 2)}\u00A0cm`,
        `V = (1/3)πr²t = ${formatIdNumber(v, 2)}\u00A0cm³`,
        `Ls = πrs = ${formatIdNumber(ls, 2)}\u00A0cm²`,
        `Lp = πr(r + s) = ${formatIdNumber(lp, 2)}\u00A0cm²`,
      ],
    });
  }

  /* Exact isometric parametric evaluation anchored at (0, 0, +radius) */
  function evalConePoint(u, v, t, outPos, outNorm) {
    const slantHeight = Math.hypot(radius, height);
    const alpha0 = Math.asin(radius / slantHeight);
    const alpha = THREE.MathUtils.lerp(alpha0, Math.PI / 2, t);
    const phi = Math.PI * t;

    const R = slantHeight * Math.sin(alpha);
    const H = slantHeight * Math.cos(alpha);
    const Theta = (2 * Math.PI * radius) / R;
    const theta = u * Theta;

    const sinTheta = Math.sin(theta);
    const cosTheta = Math.cos(theta);
    const sinPhi = Math.sin(phi);
    const cosPhi = Math.cos(phi);

    const xRel = v * R * sinTheta;
    const yRel = (1 - v) * H;
    const zRel = v * R * cosTheta - R;

    outPos[0] = xRel;
    outPos[1] = yRel * cosPhi - zRel * sinPhi;
    outPos[2] = radius + yRel * sinPhi + zRel * cosPhi;

    if (outNorm) {
      const cosAlpha = Math.cos(alpha);
      const sinAlpha = Math.sin(alpha);
      const nxRel = cosAlpha * sinTheta;
      const nyRel = sinAlpha;
      const nzRel = cosAlpha * cosTheta;

      outNorm[0] = nxRel;
      outNorm[1] = nyRel * cosPhi - nzRel * sinPhi;
      outNorm[2] = nyRel * sinPhi + nzRel * cosPhi;
    }
  }

  function clearConeGroup() {
    while (coneGroup.children.length) {
      const child = coneGroup.children[0];
      coneGroup.remove(child);
      child.geometry?.dispose?.();
    }
    baseMesh = null;
    baseOutline = null;
    lateralMesh = null;
    lateralOutline = null;
    lateralInternalWire = null;
  }

  function buildConeGeometry() {
    clearConeGroup();

    radius = rCm * SCALE;
    height = tCm * SCALE;

    // Stationary circular base at y = 0, tangent to lateral arc at (0, 0, +radius)
    const baseGeom = new THREE.CircleGeometry(radius, 64);
    baseMesh = new THREE.Mesh(baseGeom, baseMat);
    baseMesh.rotation.x = -Math.PI / 2;

    baseOutline = new THREE.LineSegments(
      new THREE.EdgesGeometry(baseGeom),
      outerEdgeMat
    );
    baseOutline.rotation.x = -Math.PI / 2;
    coneGroup.add(baseMesh, baseOutline);

    // Parametric lateral surface mesh
    const vertexCount = (RADIAL_SEGMENTS + 1) * (HEIGHT_SEGMENTS + 1);
    const positions = new Float32Array(vertexCount * 3);
    const normals = new Float32Array(vertexCount * 3);
    const indices = [];

    for (let j = 0; j < HEIGHT_SEGMENTS; j++) {
      for (let i = 0; i < RADIAL_SEGMENTS; i++) {
        const a = j * (RADIAL_SEGMENTS + 1) + i;
        const b = a + 1;
        const c = a + (RADIAL_SEGMENTS + 1);
        const d = c + 1;
        indices.push(a, c, b);
        indices.push(b, c, d);
      }
    }

    const latGeom = new THREE.BufferGeometry();
    latGeom.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    latGeom.setAttribute("normal", new THREE.BufferAttribute(normals, 3));
    latGeom.setIndex(indices);
    lateralMesh = new THREE.Mesh(latGeom, lateralMat);
    coneGroup.add(lateralMesh);

    // Outer boundary only: apex -> left seam -> bottom arc -> right seam -> apex
    const outlinePositions = new Float32Array((RADIAL_SEGMENTS + 3) * 3);
    const outlineGeom = new THREE.BufferGeometry();
    outlineGeom.setAttribute(
      "position",
      new THREE.BufferAttribute(outlinePositions, 3)
    );
    lateralOutline = new THREE.Line(outlineGeom, outerEdgeMat);
    coneGroup.add(lateralOutline);

    // Internal radial meridians (visible only in Wireframe mode)
    const interiorRibCount = INTERNAL_RIB_COUNT - 1;
    const ribPositions = new Float32Array(interiorRibCount * 2 * 3);
    const ribGeom = new THREE.BufferGeometry();
    ribGeom.setAttribute(
      "position",
      new THREE.BufferAttribute(ribPositions, 3)
    );
    lateralInternalWire = new THREE.LineSegments(ribGeom, internalWireMat);
    coneGroup.add(lateralInternalWire);

    slantPin.setText(
      `Garis Pelukis (s = ${formatIdNumber(Math.hypot(rCm, tCm), 1)}\u00A0cm)`
    );
    basePin.setText(`Alas (r = ${rCm}\u00A0cm)`);

    emitExample();
  }

  const tmpPos = [0, 0, 0];
  const tmpNorm = [0, 0, 0];

  function applyProgress(p) {
    if (!lateralMesh || !lateralOutline || !lateralInternalWire) return;

    const clampedP = THREE.MathUtils.clamp(p, 0, 1);
    const t = easeInOutCubic(clampedP);
    const slantHeight = Math.hypot(radius, height);

    // Update lateral surface vertices and analytical normals
    const posAttr = lateralMesh.geometry.getAttribute("position");
    const normAttr = lateralMesh.geometry.getAttribute("normal");
    let ptr = 0;

    for (let j = 0; j <= HEIGHT_SEGMENTS; j++) {
      const v = j / HEIGHT_SEGMENTS;
      for (let i = 0; i <= RADIAL_SEGMENTS; i++) {
        const u = i / RADIAL_SEGMENTS - 0.5;
        evalConePoint(u, v, t, tmpPos, tmpNorm);
        posAttr.array[ptr] = tmpPos[0];
        posAttr.array[ptr + 1] = tmpPos[1];
        posAttr.array[ptr + 2] = tmpPos[2];
        normAttr.array[ptr] = tmpNorm[0];
        normAttr.array[ptr + 1] = tmpNorm[1];
        normAttr.array[ptr + 2] = tmpNorm[2];
        ptr += 3;
      }
    }

    posAttr.needsUpdate = true;
    normAttr.needsUpdate = true;
    lateralMesh.geometry.computeBoundingBox();
    lateralMesh.geometry.computeBoundingSphere();

    // Update outer outline: apex -> left seam -> bottom arc -> right seam -> apex
    const outAttr = lateralOutline.geometry.getAttribute("position");
    let oPtr = 0;

    // Apex
    evalConePoint(0, 0, t, tmpPos, null);
    const apexX = tmpPos[0];
    const apexY = tmpPos[1];
    const apexZ = tmpPos[2];
    outAttr.array[oPtr++] = apexX;
    outAttr.array[oPtr++] = apexY;
    outAttr.array[oPtr++] = apexZ;

    // Bottom rim arc from u = -0.5 to +0.5
    for (let i = 0; i <= RADIAL_SEGMENTS; i++) {
      const u = i / RADIAL_SEGMENTS - 0.5;
      evalConePoint(u, 1, t, tmpPos, null);
      outAttr.array[oPtr++] = tmpPos[0];
      outAttr.array[oPtr++] = tmpPos[1];
      outAttr.array[oPtr++] = tmpPos[2];
    }

    // Back to apex along right seam
    outAttr.array[oPtr++] = apexX;
    outAttr.array[oPtr++] = apexY;
    outAttr.array[oPtr++] = apexZ;

    outAttr.needsUpdate = true;
    lateralOutline.geometry.computeBoundingBox();
    lateralOutline.geometry.computeBoundingSphere();

    // Update interior ribs (wireframe-only)
    const ribAttr = lateralInternalWire.geometry.getAttribute("position");
    let rPtr = 0;
    for (let k = 1; k < INTERNAL_RIB_COUNT; k++) {
      const u = k / INTERNAL_RIB_COUNT - 0.5;
      evalConePoint(u, 1, t, tmpPos, null);
      ribAttr.array[rPtr++] = apexX;
      ribAttr.array[rPtr++] = apexY;
      ribAttr.array[rPtr++] = apexZ;
      ribAttr.array[rPtr++] = tmpPos[0];
      ribAttr.array[rPtr++] = tmpPos[1];
      ribAttr.array[rPtr++] = tmpPos[2];
    }
    ribAttr.needsUpdate = true;
    lateralInternalWire.geometry.computeBoundingBox();
    lateralInternalWire.geometry.computeBoundingSphere();

    // Smoothly center along Z while preserving exact local tangency at (0, 0, +radius)
    coneGroup.position.z = -t * (slantHeight * 0.5);
    coneGroup.updateMatrixWorld(true);
    groundObjectToGrid(coneGroup, GRID_Y, 0.05);
    updateHighlightVisuals();
  }

  function rebuildAll() {
    buildConeGeometry();
    applyProgress(progress);
    updateInfoLabels();
  }

  /* Resize */
  function resize() {
    const w = mountEl.clientWidth || 1;
    const h = mountEl.clientHeight || 1;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h);
  }

  resize();
  rebuildAll();
  if (heroFraming) {
    frameObjectForHero(camera, controls, coneGroup);
  }

  /* Loop */
  function animate(time = 0) {
    raf = requestAnimationFrame(animate);

    const dt = Math.min(0.05, (time - lastTime) / 1000 || 0);
    lastTime = time;

    if (animating) {
      progress = THREE.MathUtils.damp(
        progress,
        targetProgress,
        animationSpeed,
        dt
      );

      if (Math.abs(progress - targetProgress) < 0.0008) {
        progress = targetProgress;
        animating = false;
      }

      applyProgress(progress);
      reportProgress(progress);
    }

    controls.update();
    renderer.render(scene, camera);
    updateInfoLabels();
  }
  animate();

  const stopResize = observeContainerResize(mountEl, resize);

  /* Controls API */
  function setDimensions(dims = {}) {
    if (dims.r !== undefined) {
      rCm = THREE.MathUtils.clamp(Number(dims.r) || 8, 4, 14);
    }
    if (dims.t !== undefined) {
      tCm = THREE.MathUtils.clamp(Number(dims.t) || 16, 8, 24);
    }
    rebuildAll();
  }

  function setProgress(value) {
    stopAutoRotate();
    const clamped = THREE.MathUtils.clamp(Number(value) || 0, 0, 1);
    animating = false;
    progress = clamped;
    targetProgress = clamped;
    if (clamped > 0.001 && showInfo) {
      setInfoVisible(false);
    }
    applyProgress(progress);
    reportProgress(progress);
  }

  function unfold() {
    stopAutoRotate();
    targetProgress = 1;
    animating = true;
    if (showInfo) {
      setInfoVisible(false);
    }
  }

  function fold() {
    stopAutoRotate();
    targetProgress = 0;
    animating = true;
  }

  function toggleInfo() {
    if (progress > 0.001) return false;
    setInfoVisible(!showInfo);
    return showInfo;
  }

  function zoomIn() {
    const dir = new THREE.Vector3();
    camera.getWorldDirection(dir);
    camera.position.addScaledVector(dir, 0.5);
    controls.update();
  }

  function zoomOut() {
    const dir = new THREE.Vector3();
    camera.getWorldDirection(dir);
    camera.position.addScaledVector(dir, -0.5);
    controls.update();
  }

  function resetView() {
    camera.position.set(4.6, 4.0, 5.8);
    controls.target.set(0, -0.45, 0);
    controls.update();
  }

  /* Cleanup */
  function destroy() {
    cancelAnimationFrame(raf);
    stopResize();

    infoPins.forEach(({ pin }) => pin.remove());
    clearConeGroup();

    controls.removeEventListener("start", stopAutoRotate);
    controls.dispose();
    appearance.dispose();
    renderer.dispose();
    if (renderer.domElement.parentNode === mountEl) {
      mountEl.removeChild(renderer.domElement);
    }
  }

  function setHighlight(target) {
    activeHighlight = target || null;
    updateHighlightVisuals();
  }

  return {
    unfold,
    fold,
    setProgress,
    setDimensions,
    setHighlight,
    setMaterialMode: appearance.setMaterialMode,
    setTheme: appearance.setTheme,
    toggleInfo,
    zoomIn,
    zoomOut,
    resetView,
    destroy,
  };
}
