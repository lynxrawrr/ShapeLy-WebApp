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
const SCALE = 0.16;

function easeInOutCubic(t) {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

export function initTriangularPyramid({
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
  camera.position.set(5.8, 4.6, 6.4);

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

  /* Params (cm, mapped via SCALE to Three.js units) */
  let sCm = THREE.MathUtils.clamp(Number(initialDimensions?.s) || 12, 6, 20);
  let tCm = THREE.MathUtils.clamp(Number(initialDimensions?.t) || 14, 8, 24);
  let S = sCm * SCALE;
  let H = tCm * SCALE;
  let triH = (Math.sqrt(3) / 2) * S;
  let rIn = triH / 3;

  /* Animation state */
  let animating = false;
  let progress = 0;
  let targetProgress = 0;
  let lastReportedPercent = 0;
  const animationSpeed = 2.4;
  let activeHighlight = null;
  let raf = 0;
  let lastTime = 0;

  /* Hierarchy */
  let pyramidGroup = new THREE.Group();
  const rotationAxes = [];
  const sideData = [];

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
            new THREE.Vector3(-S / 2, 0, rIn),
            new THREE.Vector3(S / 2, 0, rIn),
            pyramidGroup.position
          );
        } else if (activeHighlight === "t") {
          appearance.showDimensionGuide(
            new THREE.Vector3(0, 0, 0),
            new THREE.Vector3(0, H, 0),
            pyramidGroup.position
          );
        } else {
          appearance.showDimensionGuide(
            new THREE.Vector3(0, H, 0),
            new THREE.Vector3(0, 0, rIn),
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
  const getTsCm = () => {
    const rInCm = ((Math.sqrt(3) / 2) * sCm) / 3;
    return Math.hypot(rInCm, tCm);
  };

  const pinT = createInfoPin(mountEl, `Tinggi (t = ${tCm}\u00A0cm)`, "top");
  const pinTs = createInfoPin(
    mountEl,
    `Tinggi Sisi Tegak (tₛ = ${formatIdNumber(getTsCm(), 1)}\u00A0cm)`,
    "right"
  );
  const pinS = createInfoPin(mountEl, `Rusuk Alas (s = ${sCm}\u00A0cm)`, "bottom");
  const pinBase = createInfoPin(mountEl, "Alas", "left");

  const infoPins = [
    { pin: pinT, getPos: () => new THREE.Vector3(0, H, 0) },
    { pin: pinTs, getPos: () => new THREE.Vector3(S / 8, H / 2, -rIn / 4) },
    { pin: pinS, getPos: () => new THREE.Vector3(0, 0, rIn) },
    { pin: pinBase, getPos: () => new THREE.Vector3(-S * 0.22, 0, 0) },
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
    const centerY = t1[1];
    const centerZ = (t1[2] + t2[2]) / 2;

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
    const clampedP = THREE.MathUtils.clamp(p, 0, 1);
    const eased = easeInOutCubic(clampedP);
    // Exact dihedral unfold angle so all 3 side triangles lie flat at y = 0 when p = 1
    const maxAngle = Math.PI - Math.atan2(H, rIn);
    const targetAngle = eased * maxAngle;

    sideData.forEach((side) => {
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
    const ta = (Math.sqrt(3) / 2) * sCm;
    const rInCm = ta / 3;
    const la = (Math.sqrt(3) / 4) * sCm * sCm;
    const ts = Math.hypot(rInCm, tCm);
    const v = (1 / 3) * la * tCm;
    const lp = la + 1.5 * sCm * ts;

    onExampleChange?.({
      lines: [
        `s = ${formatIdNumber(sCm, 0)}\u00A0cm, t = ${formatIdNumber(tCm, 0)}\u00A0cm`,
        `Lₐ = (√3/4)s² = ${formatIdNumber(la, 2)}\u00A0cm²`,
        `tₛ = √(r_in² + t²) = ${formatIdNumber(ts, 2)}\u00A0cm`,
        `V = (1/3) × Lₐ × t = ${formatIdNumber(v, 2)}\u00A0cm³`,
        `Lp = Lₐ + (3/2) × s × tₛ = ${formatIdNumber(lp, 2)}\u00A0cm²`,
      ],
    });
  }

  function buildPyramid() {
    scene.remove(pyramidGroup);
    disposeGroup(pyramidGroup);

    S = sCm * SCALE;
    H = tCm * SCALE;
    triH = (Math.sqrt(3) / 2) * S;
    rIn = triH / 3;
    const R = (2 / 3) * triH;

    pyramidGroup = new THREE.Group();
    rotationAxes.length = 0;
    sideData.length = 0;

    // Equilateral triangle base centered at centroid in XZ plane (y = 0)
    const v0 = [-S / 2, 0, rIn]; // front-left
    const v1 = [S / 2, 0, rIn]; // front-right
    const v2 = [0, 0, -R]; // back
    const apex = [0, H, 0];

    const baseGeom = new THREE.BufferGeometry();
    baseGeom.setAttribute(
      "position",
      new THREE.BufferAttribute(new Float32Array([...v0, ...v1, ...v2]), 3)
    );
    baseGeom.setIndex([0, 1, 2]);
    baseGeom.computeVertexNormals();

    const baseMesh = new THREE.Mesh(baseGeom, baseMat);
    const baseEdges = new THREE.LineSegments(
      new THREE.EdgesGeometry(baseGeom),
      edgeMat
    );
    pyramidGroup.add(baseMesh, baseEdges);

    // Three lateral triangles hinged on CCW edges
    const side1 = makeSideFace(v0, v1, apex);
    const side2 = makeSideFace(v1, v2, apex);
    const side3 = makeSideFace(v2, v0, apex);

    pyramidGroup.add(side1, side2, side3);
    scene.add(pyramidGroup);

    sideData.push(
      { group: side1, axisIndex: 0, dir: 1 },
      { group: side2, axisIndex: 1, dir: 1 },
      { group: side3, axisIndex: 2, dir: 1 }
    );

    pinT.setText(`Tinggi (t = ${tCm}\u00A0cm)`);
    pinTs.setText(`Tinggi Sisi Tegak (tₛ = ${formatIdNumber(getTsCm(), 1)}\u00A0cm)`);
    pinS.setText(`Rusuk Alas (s = ${sCm}\u00A0cm)`);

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
    if (dims.s !== undefined) {
      sCm = THREE.MathUtils.clamp(Number(dims.s) || 12, 6, 20);
    }
    if (dims.t !== undefined) {
      tCm = THREE.MathUtils.clamp(Number(dims.t) || 14, 8, 24);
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
    camera.position.set(5.8, 4.6, 6.4);
    controls.target.set(0, -0.4, 0);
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
