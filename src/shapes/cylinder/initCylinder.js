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

const GRID_Y = -2.5;
const SCALE = 0.15;

export function initCylinder({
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

  const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 100);
  camera.position.set(6.5, 5.2, 13.5);

  const renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  mountEl.appendChild(renderer.domElement);

  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.dampingFactor = 0.05;
  controls.enableZoom = enableZoom;
  controls.autoRotate = Boolean(autoRotate);
  controls.autoRotateSpeed = 1.1;
  controls.target.set(0, 1.2, 0);

  const stopAutoRotate = () => {
    controls.autoRotate = false;
  };
  controls.addEventListener("start", stopAutoRotate);

  /* Params (in cm, mapped via SCALE to Three.js units) */
  let rCm = THREE.MathUtils.clamp(Number(initialDimensions?.r) || 8, 3, 14);
  let tCm = THREE.MathUtils.clamp(Number(initialDimensions?.t) || 16, 6, 24);
  let radius = rCm * SCALE;
  let height = tCm * SCALE;
  const segments = 72;

  /* Semantic materials */
  const lateralMat = appearance.createFaceMaterial("lateral");
  const topMat = appearance.createFaceMaterial("top");
  const baseMat = appearance.createFaceMaterial("base");
  const borderMat = appearance.createEdgeMaterial();
  const faintLineMat = appearance.createEdgeMaterial({
    faint: true,
    wireframeOnly: true,
  });

  /* Objects */
  let panels = [];
  let topCap = null;
  let bottomCap = null;
  let cylinderGroup = null;

  /* State */
  const state = {
    progress: 0,
    target: 0,
    animating: false,
    showInfo: false,
    lastReportedPercent: 0,
  };
  let activeHighlight = null;

  function updateHighlightVisuals() {
    if (!activeHighlight || !cylinderGroup) {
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

    if (activeHighlight === "r" || activeHighlight === "t") {
      appearance.setHighlightedRoles(null);
      if (state.progress <= 0.05) {
        if (activeHighlight === "r") {
          appearance.showDimensionGuide(
            new THREE.Vector3(0, -height / 2, 0),
            new THREE.Vector3(radius, -height / 2, 0),
            cylinderGroup.position
          );
        } else {
          appearance.showDimensionGuide(
            new THREE.Vector3(radius, -height / 2, 0),
            new THREE.Vector3(radius, height / 2, 0),
            cylinderGroup.position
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
  const pinR = createInfoPin(mountEl, `Jari-jari (r = ${rCm}\u00A0cm)`, "left");
  const pinH = createInfoPin(mountEl, `Tinggi (t = ${tCm}\u00A0cm)`, "right");
  const pinTop = createInfoPin(mountEl, "Tutup", "top");

  const infoPins = [
    { pin: pinR, getPos: () => new THREE.Vector3(-radius * 0.5, height / 2, 0) },
    { pin: pinH, getPos: () => new THREE.Vector3(radius, 0, 0) },
    { pin: pinTop, getPos: () => new THREE.Vector3(0, height / 2, 0) },
  ];

  function setInfoVisible(next) {
    if (state.showInfo !== next) {
      state.showInfo = next;
      onInfoChange?.(state.showInfo);
    }
    updateLabelsPositions();
  }

  function reportProgress(p) {
    const pct = Math.round(p * 100);
    if (pct !== state.lastReportedPercent) {
      state.lastReportedPercent = pct;
      onProgressChange?.(p);
    }
  }

  /* Example */
  function updateFormulas() {
    const V = Math.PI * rCm * rCm * tCm;
    const Ls = 2 * Math.PI * rCm * tCm;
    const Lp = 2 * Math.PI * rCm * (rCm + tCm);

    onExampleChange?.({
      lines: [
        `r = ${formatIdNumber(rCm, 0)}\u00A0cm, t = ${formatIdNumber(tCm, 0)}\u00A0cm`,
        `V = πr²t = ${formatIdNumber(V, 2)}\u00A0cm³`,
        `Ls = 2πrt = ${formatIdNumber(Ls, 2)}\u00A0cm²`,
        `Lp = 2πr(r + t) = ${formatIdNumber(Lp, 2)}\u00A0cm²`,
      ],
    });
  }

  /* Easing */
  function easeInOutCubic(t) {
    return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  }

  /* Build */
  function clearCylinderGroup() {
    if (!cylinderGroup) return;
    cylinderGroup.traverse((o) => {
      if (o.geometry) o.geometry.dispose?.();
    });
    scene.remove(cylinderGroup);
    cylinderGroup = null;
  }

  function createGeometry() {
    clearCylinderGroup();

    radius = rCm * SCALE;
    height = tCm * SCALE;

    cylinderGroup = new THREE.Group();
    cylinderGroup.position.y = 0.5;
    scene.add(cylinderGroup);

    panels = [];

    const segmentWidth = (2 * Math.PI * radius) / segments;

    // selimut (panel)
    for (let i = 0; i < segments; i++) {
      const geom = new THREE.PlaneGeometry(segmentWidth, height);
      const mesh = new THREE.Mesh(geom, lateralMat);

      const edges = new THREE.LineSegments(
        new THREE.EdgesGeometry(geom),
        faintLineMat
      );
      mesh.add(edges);

      // border atas/bawah
      const borderGeom = new THREE.BufferGeometry();
      const hw = segmentWidth / 2;
      const hh = height / 2;

      const vertices = new Float32Array([
        -hw, hh, 0, hw, hh, 0,
        -hw, -hh, 0, hw, -hh, 0,
      ]);

      borderGeom.setAttribute(
        "position",
        new THREE.BufferAttribute(vertices, 3)
      );
      const borderLines = new THREE.LineSegments(borderGeom, borderMat);
      mesh.add(borderLines);

      const group = new THREE.Group();
      group.add(mesh);

      const centeredIndex = i - segments / 2;
      const angle = (centeredIndex * 2 * Math.PI) / segments;

      group.userData = { angle, index: centeredIndex, width: segmentWidth };

      panels.push(group);
      cylinderGroup.add(group);
    }

    // caps
    const circleGeom = new THREE.CircleGeometry(radius, 64);
    const circleBorder = new THREE.EdgesGeometry(circleGeom);

    topCap = new THREE.Group();
    const topMesh = new THREE.Mesh(circleGeom, topMat);
    const topLine = new THREE.LineSegments(circleBorder, borderMat);
    topCap.add(topMesh, topLine);
    topMesh.position.y = radius;
    topLine.position.y = radius;
    cylinderGroup.add(topCap);

    bottomCap = new THREE.Group();
    const botMesh = new THREE.Mesh(circleGeom, baseMat);
    const botLine = new THREE.LineSegments(circleBorder, borderMat);
    bottomCap.add(botMesh, botLine);
    botMesh.position.y = -radius;
    botLine.position.y = -radius;
    cylinderGroup.add(bottomCap);

    pinR.setText(`Jari-jari (r = ${rCm}\u00A0cm)`);
    pinH.setText(`Tinggi (t = ${tCm}\u00A0cm)`);

    updateMeshPositions(easeInOutCubic(state.progress));
    updateFormulas();
    updateLabelsPositions();
  }

  /* Layout (fold <-> unfold) */
  function updateMeshPositions(t) {
    panels.forEach((p) => {
      const angle = p.userData.angle;
      const flatX = p.userData.index * p.userData.width;

      const cylX = Math.sin(angle) * radius;
      const cylZ = Math.cos(angle) * radius;
      const cylRot = angle;

      p.position.x = THREE.MathUtils.lerp(cylX, flatX, t);
      p.position.z = THREE.MathUtils.lerp(cylZ, 0, t);
      p.rotation.y = THREE.MathUtils.lerp(cylRot, 0, t);
    });

    const centerPanel = panels.find((p) => p.userData.index === 0);
    if (centerPanel) {
      const hingeX = centerPanel.position.x;
      const hingeZ = centerPanel.position.z;

      topCap.position.set(hingeX, height / 2, hingeZ);
      topCap.rotation.y = centerPanel.rotation.y;
      topCap.rotation.x = THREE.MathUtils.lerp(-Math.PI / 2, 0, t);

      bottomCap.position.set(hingeX, -height / 2, hingeZ);
      bottomCap.rotation.y = centerPanel.rotation.y;
      bottomCap.rotation.x = THREE.MathUtils.lerp(Math.PI / 2, 0, t);
    }

    cylinderGroup.updateMatrixWorld(true);
    groundObjectToGrid(cylinderGroup, GRID_Y, 0.02);
    updateHighlightVisuals();
  }

  /* Labels */
  function updateLabelsPositions() {
    if (!state.showInfo || state.progress > 0.001 || !cylinderGroup) {
      infoPins.forEach(({ pin }) => (pin.element.style.display = "none"));
      return;
    }

    const rect = mountEl.getBoundingClientRect();

    infoPins.forEach(({ pin, getPos }) => {
      const worldPos = getPos().applyMatrix4(cylinderGroup.matrixWorld);
      positionInfoPin(pin, worldPos, camera, rect);
    });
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
  createGeometry();
  if (heroFraming) {
    frameObjectForHero(camera, controls, cylinderGroup);
  }

  /* Loop */
  let raf = 0;
  function animate() {
    raf = requestAnimationFrame(animate);

    if (state.animating) {
      if (Math.abs(state.progress - state.target) > 0.001) {
        state.progress += (state.target - state.progress) * 0.03;
      } else {
        state.progress = state.target;
        state.animating = false;
      }

      const t = easeInOutCubic(state.progress);
      updateMeshPositions(t);
      reportProgress(state.progress);
    }

    controls.update();
    updateLabelsPositions();
    renderer.render(scene, camera);
  }
  animate();

  const stopResize = observeContainerResize(mountEl, resize);

  /* API */
  function setDimensions(dims = {}) {
    if (dims.r !== undefined) {
      rCm = THREE.MathUtils.clamp(Number(dims.r) || 8, 3, 14);
    }
    if (dims.t !== undefined) {
      tCm = THREE.MathUtils.clamp(Number(dims.t) || 16, 6, 24);
    }
    createGeometry();
  }

  function setProgress(value) {
    stopAutoRotate();
    const clamped = THREE.MathUtils.clamp(Number(value) || 0, 0, 1);
    state.animating = false;
    state.progress = clamped;
    state.target = clamped;
    if (clamped > 0.001 && state.showInfo) {
      setInfoVisible(false);
    }
    updateMeshPositions(easeInOutCubic(state.progress));
    reportProgress(state.progress);
  }

  function unfold() {
    stopAutoRotate();
    state.target = 1;
    state.animating = true;
    if (state.showInfo) {
      setInfoVisible(false);
    }
  }

  function fold() {
    stopAutoRotate();
    state.target = 0;
    state.animating = true;
  }

  function toggleInfo() {
    if (state.progress > 0.001) return false;
    setInfoVisible(!state.showInfo);
    return state.showInfo;
  }

  function resetView() {
    camera.position.set(6.5, 5.2, 13.5);
    controls.target.set(0, 1.2, 0);
    controls.update();
  }

  function zoomIn() {
    const dir = new THREE.Vector3();
    camera.getWorldDirection(dir);
    camera.position.addScaledVector(dir, 1);
    controls.update();
  }

  function zoomOut() {
    const dir = new THREE.Vector3();
    camera.getWorldDirection(dir);
    camera.position.addScaledVector(dir, -1);
    controls.update();
  }

  /* Cleanup */
  function destroy() {
    cancelAnimationFrame(raf);
    stopResize();

    infoPins.forEach(({ pin }) => pin.remove());
    clearCylinderGroup();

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
