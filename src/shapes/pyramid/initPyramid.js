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
const SCALE = 0.15;

export function initPyramid({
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
  camera.position.set(6.5, 5.2, 6.8);

  const renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  mountEl.appendChild(renderer.domElement);

  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.enableZoom = enableZoom;
  controls.autoRotate = Boolean(autoRotate);
  controls.autoRotateSpeed = 1.1;
  controls.target.set(0, -0.4, 0);
  controls.minPolarAngle = 0;
  controls.maxPolarAngle = Math.PI / 1.8;

  const stopAutoRotate = () => {
    controls.autoRotate = false;
  };
  controls.addEventListener("start", stopAutoRotate);

  /* Semantic materials */
  const baseMat = appearance.createFaceMaterial("base");
  const lateralMat = appearance.createFaceMaterial("lateral");
  const edgeMat = appearance.createEdgeMaterial();

  /* Params (in cm, mapped via SCALE to Three.js units) */
  let sCm = THREE.MathUtils.clamp(Number(initialDimensions?.s) || 12, 6, 20);
  let tCm = THREE.MathUtils.clamp(Number(initialDimensions?.t) || 14, 6, 24);
  let halfSide = (sCm * SCALE) / 2;
  let height = tCm * SCALE;

  /* Animation state */
  let animating = false;
  let progress = 0;
  let targetProgress = 0;
  let lastReportedPercent = 0;
  const animationSpeed = 0.015;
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

    if (
      activeHighlight === "s" ||
      activeHighlight === "t" ||
      activeHighlight === "ts" ||
      activeHighlight === "slantTriangleHeight"
    ) {
      appearance.setHighlightedRoles(null);
      if (progress <= 0.05) {
        if (activeHighlight === "s") {
          appearance.showDimensionGuide(
            new THREE.Vector3(-halfSide, 0, halfSide),
            new THREE.Vector3(halfSide, 0, halfSide),
            pyramidGroup.position
          );
        } else if (activeHighlight === "t") {
          appearance.showDimensionGuide(
            new THREE.Vector3(0, 0, 0),
            new THREE.Vector3(0, height, 0),
            pyramidGroup.position
          );
        } else {
          appearance.showDimensionGuide(
            new THREE.Vector3(0, height, 0),
            new THREE.Vector3(0, 0, halfSide),
            pyramidGroup.position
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
  const pinVertex = createInfoPin(
    mountEl,
    `Titik Puncak (t = ${tCm}\u00A0cm)`,
    "top"
  );
  const pinEdge = createInfoPin(
    mountEl,
    `Rusuk Alas (s = ${sCm}\u00A0cm)`,
    "left"
  );
  const pinFace = createInfoPin(
    mountEl,
    `Sisi Tegak (tₛ = ${formatIdNumber(Math.hypot(sCm / 2, tCm), 1)}\u00A0cm)`,
    "right"
  );

  const infoPins = [
    { pin: pinVertex, getPos: () => new THREE.Vector3(0, height, 0) },
    { pin: pinEdge, getPos: () => new THREE.Vector3(0, 0, halfSide) },
    {
      pin: pinFace,
      getPos: () => new THREE.Vector3(halfSide * 0.5, height * 0.5, 0),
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
      const world = getPos().applyMatrix4(pyramidGroup.matrixWorld);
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

  /* Pyramid model data */
  let pyramidGroup = new THREE.Group();
  const rotationAxes = [];
  const sideData = [];

  function disposeGroup(group) {
    group.traverse((obj) => {
      if (obj.geometry) obj.geometry.dispose?.();
    });
  }

  function makeSideFace(t1, t2, apex) {
    const tri = new THREE.BufferGeometry();

    const p1 = new THREE.Vector3(t1[0], t1[1], t1[2]);
    const p2 = new THREE.Vector3(t2[0], t2[1], t2[2]);

    const axis = new THREE.Vector3().subVectors(p2, p1).normalize();
    rotationAxes.push(axis);

    const centerX = (t1[0] + t2[0]) / 2;
    const centerZ = (t1[2] + t2[2]) / 2;
    const centerY = t1[1];

    const v1 = [t1[0] - centerX, t1[1] - centerY, t1[2] - centerZ];
    const v2 = [t2[0] - centerX, t2[1] - centerY, t2[2] - centerZ];
    const v3 = [apex[0] - centerX, apex[1] - centerY, apex[2] - centerZ];

    tri.setAttribute(
      "position",
      new THREE.BufferAttribute(new Float32Array([...v1, ...v2, ...v3]), 3)
    );
    tri.setIndex([0, 1, 2]);
    tri.computeVertexNormals();

    const face = new THREE.Mesh(tri, lateralMat);
    const edges = new THREE.LineSegments(new THREE.EdgesGeometry(tri), edgeMat);

    const hinge = new THREE.Group();
    hinge.position.set(centerX, centerY, centerZ);
    hinge.add(face, edges);

    return hinge;
  }

  function applyProgress(p) {
    // Exact dihedral unfold angle so all 4 triangles lie flat at y = 0 when p = 1 for any (s, t)
    const maxAngle = Math.PI - Math.atan2(height, halfSide);
    const targetAngle = p * maxAngle;

    sideData.forEach((side) => {
      side.group.rotation.set(0, 0, 0);

      const axis = rotationAxes[side.axisIndex];
      const q = new THREE.Quaternion();
      q.setFromAxisAngle(axis, targetAngle * side.dir);
      side.group.setRotationFromQuaternion(q);
    });

    pyramidGroup.updateMatrixWorld(true);
    groundObjectToGrid(pyramidGroup, GRID_Y, 0.04);
    updateHighlightVisuals();
  }

  function emitExample() {
    const s = sCm;
    const t = tCm;

    const halfSCm = s / 2;
    const halfSLabel = Number.isInteger(halfSCm)
      ? formatIdNumber(halfSCm, 0)
      : formatIdNumber(halfSCm, 1);
    const ts = Math.hypot(halfSCm, t);
    const baseArea = s * s;
    const V = (baseArea * t) / 3;
    const Lp = baseArea + 2 * s * ts;

    onExampleChange?.({
      lines: [
        `s = ${formatIdNumber(s, 0)}\u00A0cm, t = ${formatIdNumber(t, 0)}\u00A0cm`,
        `tₛ = √(${halfSLabel}² + ${formatIdNumber(t, 0)}²) = ${formatIdNumber(ts, 2)}\u00A0cm`,
        `V = (1/3) × s² × t = ${formatIdNumber(V, 2)}\u00A0cm³`,
        `Lp = s² + 2 × s × tₛ = ${formatIdNumber(Lp, 2)}\u00A0cm²`,
      ],
    });
  }

  function buildPyramid() {
    scene.remove(pyramidGroup);
    disposeGroup(pyramidGroup);

    halfSide = (sCm * SCALE) / 2;
    height = tCm * SCALE;

    pyramidGroup = new THREE.Group();
    rotationAxes.length = 0;
    sideData.length = 0;

    const s = halfSide;
    const h = height;

    const v0 = [s, 0, s];
    const v1 = [s, 0, -s];
    const v2 = [-s, 0, -s];
    const v3 = [-s, 0, s];
    const v4 = [0, h, 0];

    const baseGeom = new THREE.BufferGeometry();
    baseGeom.setAttribute(
      "position",
      new THREE.BufferAttribute(
        new Float32Array([...v0, ...v1, ...v2, ...v3]),
        3
      )
    );
    baseGeom.setIndex([0, 1, 2, 2, 3, 0]);
    baseGeom.computeVertexNormals();

    const base = new THREE.Mesh(baseGeom, baseMat);
    const baseEdges = new THREE.LineSegments(
      new THREE.EdgesGeometry(baseGeom),
      edgeMat
    );
    pyramidGroup.add(base, baseEdges);

    const side1 = makeSideFace(v0, v1, v4);
    const side2 = makeSideFace(v1, v2, v4);
    const side3 = makeSideFace(v2, v3, v4);
    const side4 = makeSideFace(v3, v0, v4);

    pyramidGroup.add(side1, side2, side3, side4);
    scene.add(pyramidGroup);

    sideData.push(
      { group: side1, axisIndex: 0, dir: 1 },
      { group: side2, axisIndex: 1, dir: 1 },
      { group: side3, axisIndex: 2, dir: 1 },
      { group: side4, axisIndex: 3, dir: 1 }
    );

    const ts = Math.hypot(sCm / 2, tCm);
    pinVertex.setText(`Titik Puncak (t = ${tCm}\u00A0cm)`);
    pinEdge.setText(`Rusuk Alas (s = ${sCm}\u00A0cm)`);
    pinFace.setText(`Sisi Tegak (tₛ = ${formatIdNumber(ts, 1)}\u00A0cm)`);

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
  buildPyramid();
  if (heroFraming) {
    frameObjectForHero(camera, controls, pyramidGroup);
  }

  /* Loop */
  let raf = 0;

  function animate() {
    raf = requestAnimationFrame(animate);

    if (animating) {
      if (progress < targetProgress) {
        progress = Math.min(targetProgress, progress + animationSpeed);
      } else if (progress > targetProgress) {
        progress = Math.max(targetProgress, progress - animationSpeed);
      }

      if (Math.abs(progress - targetProgress) < 0.001) {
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
    if (dims.s !== undefined) {
      sCm = THREE.MathUtils.clamp(Number(dims.s) || 12, 6, 20);
    }
    if (dims.t !== undefined) {
      tCm = THREE.MathUtils.clamp(Number(dims.t) || 14, 6, 24);
    }
    buildPyramid();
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
    camera.position.set(6.5, 5.2, 6.8);
    controls.target.set(0, -0.4, 0);
    controls.update();
  }

  function destroy() {
    cancelAnimationFrame(raf);
    stopResize();

    infoPins.forEach(({ pin }) => pin.remove());

    scene.remove(pyramidGroup);
    disposeGroup(pyramidGroup);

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
