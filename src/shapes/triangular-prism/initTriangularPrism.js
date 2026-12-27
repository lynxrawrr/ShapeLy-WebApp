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

const GRID_Y = -1.8;
const SCALE = 0.14;

function easeInOutCubic(t) {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

export function initTriangularPrism({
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
  camera.position.set(5.4, 4.4, 6.8);

  const renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  mountEl.appendChild(renderer.domElement);

  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.enableZoom = enableZoom;
  controls.autoRotate = Boolean(autoRotate);
  controls.autoRotateSpeed = 1.1;
  controls.target.set(0, -0.35, 0);
  controls.minPolarAngle = 0;
  controls.maxPolarAngle = Math.PI / 1.8;

  const stopAutoRotate = () => {
    controls.autoRotate = false;
  };
  controls.addEventListener("start", stopAutoRotate);

  /* Semantic materials */
  const baseMat = appearance.createFaceMaterial("base");
  const topMat = appearance.createFaceMaterial("top");
  const lateralMat = appearance.createFaceMaterial("lateral");
  const edgeMat = appearance.createEdgeMaterial();

  /* Params (cm, mapped via SCALE to Three.js units) */
  let aCm = THREE.MathUtils.clamp(Number(initialDimensions?.a) || 12, 6, 20);
  let taCm = THREE.MathUtils.clamp(Number(initialDimensions?.ta) || 10, 6, 18);
  let tCm = THREE.MathUtils.clamp(Number(initialDimensions?.t) || 16, 8, 24);
  let A = aCm * SCALE;
  let Ta = taCm * SCALE;
  let H = tCm * SCALE;

  /* Hierarchy */
  let prismGroup = new THREE.Group();
  scene.add(prismGroup);
  let foldPivots = [];
  let topPivot = null;

  /* State */
  let animating = false;
  let progress = 0;
  let targetProgress = 0;
  let lastReportedPercent = 0;
  const animationSpeed = 2.4;
  let activeHighlight = null;
  let raf = 0;
  let lastTime = 0;

  function updateHighlightVisuals() {
    if (!activeHighlight) {
      appearance.clearHighlight();
      return;
    }

    if (activeHighlight === "volume") {
      appearance.hideDimensionGuide();
      appearance.setHighlightedRoles(["base", "top", "lateral"], "volume");
      return;
    }

    if (activeHighlight === "surfaceArea") {
      appearance.hideDimensionGuide();
      appearance.setHighlightedRoles(["base", "top", "lateral"], "roles");
      return;
    }

    if (activeHighlight === "lateralArea" || activeHighlight === "lateral") {
      appearance.hideDimensionGuide();
      appearance.setHighlightedRoles(["lateral"], "roles");
      return;
    }

    if (activeHighlight === "a" || activeHighlight === "ta" || activeHighlight === "t") {
      appearance.setHighlightedRoles(null);
      if (progress <= 0.05) {
        if (activeHighlight === "a") {
          appearance.showDimensionGuide(
            new THREE.Vector3(-A / 2, 0, Ta / 3),
            new THREE.Vector3(A / 2, 0, Ta / 3),
            prismGroup.position
          );
        } else if (activeHighlight === "ta") {
          appearance.showDimensionGuide(
            new THREE.Vector3(0, 0, Ta / 3),
            new THREE.Vector3(0, 0, (-2 * Ta) / 3),
            prismGroup.position
          );
        } else {
          appearance.showDimensionGuide(
            new THREE.Vector3(A / 2, 0, Ta / 3),
            new THREE.Vector3(A / 2, H, Ta / 3),
            prismGroup.position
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
  const pinTop = createInfoPin(mountEl, "Tutup", "top");
  const pinT = createInfoPin(mountEl, `Tinggi (t = ${tCm}\u00A0cm)`, "left");
  const pinA = createInfoPin(mountEl, `Alas Segitiga (a = ${aCm}\u00A0cm)`, "bottom");
  const pinTa = createInfoPin(mountEl, `Tinggi Alas (tₐ = ${taCm}\u00A0cm)`, "right");
  const pinBase = createInfoPin(mountEl, "Alas", "left");

  const infoPins = [
    { pin: pinTop, getPos: () => new THREE.Vector3(0, H, 0) },
    { pin: pinT, getPos: () => new THREE.Vector3(-A / 2, H * 0.55, Ta / 3) },
    { pin: pinA, getPos: () => new THREE.Vector3(0, 0, Ta / 3) },
    { pin: pinTa, getPos: () => new THREE.Vector3(0, 0, -Ta * 0.25) },
    { pin: pinBase, getPos: () => new THREE.Vector3(-A * 0.3, 0, Ta * 0.15) },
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
      const world = getPos().applyMatrix4(prismGroup.matrixWorld);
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
    const k = Math.hypot(aCm / 2, taCm);
    const la = 0.5 * aCm * taCm;
    const v = la * tCm;
    const ls = (aCm + 2 * k) * tCm;
    const lp = 2 * la + ls;

    const halfA = aCm / 2;
    const halfALabel = Number.isInteger(halfA)
      ? formatIdNumber(halfA, 0)
      : formatIdNumber(halfA, 1);

    onExampleChange?.({
      lines: [
        `a = ${formatIdNumber(aCm, 0)}\u00A0cm, tₐ = ${formatIdNumber(taCm, 0)}\u00A0cm, t = ${formatIdNumber(tCm, 0)}\u00A0cm`,
        `Lₐ = (1/2) × ${formatIdNumber(aCm, 0)} × ${formatIdNumber(taCm, 0)} = ${formatIdNumber(la, 2)}\u00A0cm²`,
        `k = √(${halfALabel}² + ${formatIdNumber(taCm, 0)}²) = ${formatIdNumber(k, 2)}\u00A0cm`,
        `V = Lₐ × t = ${formatIdNumber(v, 2)}\u00A0cm³`,
        `Ls = (a + 2k) × t = ${formatIdNumber(ls, 2)}\u00A0cm²`,
        `Lp = 2Lₐ + Ls = ${formatIdNumber(lp, 2)}\u00A0cm²`,
      ],
    });
  }

  function disposeGroup(group) {
    group.traverse((obj) => {
      if (obj.geometry) obj.geometry.dispose?.();
    });
  }

  function makeTriangleMesh(p0, p1, p2, material) {
    const geom = new THREE.BufferGeometry();
    geom.setAttribute(
      "position",
      new THREE.BufferAttribute(new Float32Array([...p0, ...p1, ...p2]), 3)
    );
    geom.setIndex([0, 1, 2]);
    geom.computeVertexNormals();

    const mesh = new THREE.Mesh(geom, material);
    const edges = new THREE.LineSegments(new THREE.EdgesGeometry(geom), edgeMat);
    const group = new THREE.Group();
    group.add(mesh, edges);
    return group;
  }

  function applyProgress(p) {
    const clampedP = THREE.MathUtils.clamp(p, 0, 1);
    const eased = easeInOutCubic(clampedP);
    const foldAngle = eased * (Math.PI / 2);

    foldPivots.forEach((pivot) => {
      pivot.rotation.x = foldAngle;
    });

    if (topPivot) {
      topPivot.rotation.x = foldAngle;
    }

    prismGroup.position.z = -eased * (H * 0.25);
    prismGroup.updateMatrixWorld(true);
    groundObjectToGrid(prismGroup, GRID_Y, 0.04);
    updateHighlightVisuals();
  }

  function buildPrism() {
    scene.remove(prismGroup);
    disposeGroup(prismGroup);

    A = aCm * SCALE;
    Ta = taCm * SCALE;
    H = tCm * SCALE;

    prismGroup = new THREE.Group();
    foldPivots = [];
    topPivot = null;

    // Isosceles triangle base centered at centroid in XZ plane (y = 0)
    const v0 = new THREE.Vector3(-A / 2, 0, Ta / 3); // front-left
    const v1 = new THREE.Vector3(A / 2, 0, Ta / 3); // front-right
    const v2 = new THREE.Vector3(0, 0, (-2 * Ta) / 3); // back

    const baseTriangle = makeTriangleMesh(
      [v0.x, v0.y, v0.z],
      [v1.x, v1.y, v1.z],
      [v2.x, v2.y, v2.z],
      baseMat
    );
    prismGroup.add(baseTriangle);

    // Three lateral rectangular panels hinged on CCW edges
    const edges = [
      { start: v0, end: v1, isFront: true },
      { start: v1, end: v2, isFront: false },
      { start: v2, end: v0, isFront: false },
    ];

    edges.forEach(({ start, end, isFront }) => {
      const mid = new THREE.Vector3().addVectors(start, end).multiplyScalar(0.5);
      const len = start.distanceTo(end);
      const u = new THREE.Vector3().subVectors(end, start).normalize();

      const alignGroup = new THREE.Group();
      alignGroup.position.copy(mid);
      alignGroup.rotation.y = Math.atan2(-u.z, u.x);

      const foldPivot = new THREE.Group();
      const rectGeom = new THREE.PlaneGeometry(len, H);
      const rectMesh = new THREE.Mesh(rectGeom, lateralMat);
      const rectEdges = new THREE.LineSegments(
        new THREE.EdgesGeometry(rectGeom),
        edgeMat
      );
      rectMesh.position.set(0, H / 2, 0);
      rectEdges.position.set(0, H / 2, 0);
      foldPivot.add(rectMesh, rectEdges);

      if (isFront) {
        topPivot = new THREE.Group();
        topPivot.position.set(0, H, 0);
        const topTriangle = makeTriangleMesh(
          [-A / 2, 0, 0],
          [A / 2, 0, 0],
          [0, 0, -Ta],
          topMat
        );
        topPivot.add(topTriangle);
        foldPivot.add(topPivot);
      }

      alignGroup.add(foldPivot);
      prismGroup.add(alignGroup);
      foldPivots.push(foldPivot);
    });

    scene.add(prismGroup);

    pinT.setText(`Tinggi (t = ${tCm}\u00A0cm)`);
    pinA.setText(`Alas Segitiga (a = ${aCm}\u00A0cm)`);
    pinTa.setText(`Tinggi Alas (tₐ = ${taCm}\u00A0cm)`);

    applyProgress(progress);
    emitExample();
    updateInfoLabels();
  }

  function resize() {
    const w = mountEl.clientWidth || 1;
    const h = mountEl.clientHeight || 1;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h);
  }

  resize();
  buildPrism();
  if (heroFraming) {
    frameObjectForHero(camera, controls, prismGroup);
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
    updateInfoLabels();
    renderer.render(scene, camera);
  }
  animate();

  const stopResize = observeContainerResize(mountEl, resize);

  /* API */
  function setDimensions(dims = {}) {
    if (dims.a !== undefined) {
      aCm = THREE.MathUtils.clamp(Number(dims.a) || 12, 6, 20);
    }
    if (dims.ta !== undefined) {
      taCm = THREE.MathUtils.clamp(Number(dims.ta) || 10, 6, 18);
    }
    if (dims.t !== undefined) {
      tCm = THREE.MathUtils.clamp(Number(dims.t) || 16, 8, 24);
    }
    buildPrism();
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
    camera.position.set(5.4, 4.4, 6.8);
    controls.target.set(0, -0.35, 0);
    controls.update();
  }

  function setHighlight(target) {
    activeHighlight = target || null;
    updateHighlightVisuals();
  }

  function destroy() {
    cancelAnimationFrame(raf);
    stopResize();

    infoPins.forEach(({ pin }) => pin.remove());

    scene.remove(prismGroup);
    disposeGroup(prismGroup);

    controls.removeEventListener("start", stopAutoRotate);
    controls.dispose();
    appearance.dispose();
    renderer.dispose();
    if (renderer.domElement.parentNode === mountEl) {
      mountEl.removeChild(renderer.domElement);
    }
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
