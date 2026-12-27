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

const GRID_Y = -2.2;
const SCALE = 0.15;

export function initCuboid({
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
  camera.position.set(6.2, 4.6, 8.8);

  const renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  mountEl.appendChild(renderer.domElement);

  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.enableZoom = enableZoom;
  controls.autoRotate = Boolean(autoRotate);
  controls.autoRotateSpeed = 1.1;
  controls.target.set(0, 0.2, 0);

  const stopAutoRotate = () => {
    controls.autoRotate = false;
  };
  controls.addEventListener("start", stopAutoRotate);

  const cuboidGroup = new THREE.Group();
  scene.add(cuboidGroup);

  /* Params (p, l, t in cm, mapped via SCALE to Three.js units) */
  let pCm = THREE.MathUtils.clamp(Number(initialDimensions?.p) || 15, 4, 24);
  let lCm = THREE.MathUtils.clamp(Number(initialDimensions?.l) || 10, 4, 24);
  let tCm = THREE.MathUtils.clamp(Number(initialDimensions?.t) || 8, 4, 24);

  let length = pCm * SCALE;
  let width = lCm * SCALE;
  let height = tCm * SCALE;

  /* Shared semantic materials */
  const roleMaterials = {
    base: appearance.createFaceMaterial("base"),
    top: appearance.createFaceMaterial("top"),
    lateral: appearance.createFaceMaterial("lateral"),
  };
  const edgeMaterial = appearance.createEdgeMaterial();

  /* State */
  let faces = [];
  let animating = false;
  let targetProgress = 0;
  let progress = 0;
  let lastReportedPercent = 0;
  const animationSpeed = 2;
  let activeHighlight = null;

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

    if (["p", "l", "t"].includes(activeHighlight)) {
      appearance.setHighlightedRoles(null);
      if (progress <= 0.05) {
        if (activeHighlight === "p") {
          appearance.showDimensionGuide(
            new THREE.Vector3(-length / 2, -height / 2, width / 2),
            new THREE.Vector3(length / 2, -height / 2, width / 2),
            cuboidGroup.position
          );
        } else if (activeHighlight === "l") {
          appearance.showDimensionGuide(
            new THREE.Vector3(length / 2, -height / 2, width / 2),
            new THREE.Vector3(length / 2, -height / 2, -width / 2),
            cuboidGroup.position
          );
        } else {
          appearance.showDimensionGuide(
            new THREE.Vector3(length / 2, -height / 2, width / 2),
            new THREE.Vector3(length / 2, height / 2, width / 2),
            cuboidGroup.position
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
  const pinP = createInfoPin(mountEl, `Panjang (p = ${pCm}\u00A0cm)`, "bottom");
  const pinL = createInfoPin(mountEl, `Lebar (l = ${lCm}\u00A0cm)`, "right");
  const pinT = createInfoPin(mountEl, `Tinggi (t = ${tCm}\u00A0cm)`, "right");

  const infoPins = [
    { pin: pinP, getPos: () => new THREE.Vector3(0, -height / 2, width / 2) },
    { pin: pinL, getPos: () => new THREE.Vector3(length / 2, -height / 2, 0) },
    { pin: pinT, getPos: () => new THREE.Vector3(length / 2, 0, -width / 2) },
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
      const world = getPos().applyMatrix4(cuboidGroup.matrixWorld);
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
    const p = pCm;
    const l = lCm;
    const t = tCm;
    const v = p * l * t;
    const lp = 2 * (p * l + p * t + l * t);

    onExampleChange?.({
      lines: [
        `p = ${formatIdNumber(p, 0)}\u00A0cm, l = ${formatIdNumber(l, 0)}\u00A0cm, t = ${formatIdNumber(t, 0)}\u00A0cm`,
        `V = ${formatIdNumber(p, 0)} × ${formatIdNumber(l, 0)} × ${formatIdNumber(t, 0)} = ${formatIdNumber(v, 0)}\u00A0cm³`,
        `Lp = 2(pl + pt + lt) = ${formatIdNumber(lp, 0)}\u00A0cm²`,
      ],
    });
  }

  /* Build */
  function clearFaces() {
    faces.forEach((g) => {
      g.traverse((o) => {
        if (o.geometry) o.geometry.dispose?.();
      });
      cuboidGroup.remove(g);
    });
    faces = [];
  }

  function makeFace(w, h, name, role) {
    const group = new THREE.Group();
    const geom = new THREE.PlaneGeometry(w, h);
    const mesh = new THREE.Mesh(geom, roleMaterials[role]);
    const edges = new THREE.LineSegments(
      new THREE.EdgesGeometry(geom),
      edgeMaterial
    );
    group.add(mesh);
    group.add(edges);
    group.userData.name = name;
    return group;
  }

  function getUnfoldTarget(name, halfL, halfW, halfH) {
    const pos = new THREE.Vector3();
    const rot = new THREE.Euler(0, 0, 0);

    switch (name) {
      case "front":
        pos.set(0, 0, 0);
        break;
      case "right":
        pos.set(halfL + halfW, 0, 0);
        break;
      case "left":
        pos.set(-(halfL + halfW), 0, 0);
        break;
      case "back":
        pos.set(length + width, 0, 0);
        break;
      case "top":
        pos.set(0, halfH + halfW, 0);
        break;
      case "bottom":
        pos.set(0, -(halfH + halfW), 0);
        break;
    }

    return { pos, rot };
  }

  function buildCuboid() {
    clearFaces();

    length = pCm * SCALE;
    width = lCm * SCALE;
    height = tCm * SCALE;

    const halfL = length / 2;
    const halfW = width / 2;
    const halfH = height / 2;

    const cfgs = [
      { name: "front", role: "lateral", size: [length, height], pos: [0, 0, halfW], rot: [0, 0, 0] },
      { name: "back", role: "lateral", size: [length, height], pos: [0, 0, -halfW], rot: [0, Math.PI, 0] },
      { name: "top", role: "top", size: [length, width], pos: [0, halfH, 0], rot: [-Math.PI / 2, 0, 0] },
      { name: "bottom", role: "base", size: [length, width], pos: [0, -halfH, 0], rot: [Math.PI / 2, 0, 0] },
      { name: "right", role: "lateral", size: [width, height], pos: [halfL, 0, 0], rot: [0, Math.PI / 2, 0] },
      { name: "left", role: "lateral", size: [width, height], pos: [-halfL, 0, 0], rot: [0, -Math.PI / 2, 0] },
    ];

    cfgs.forEach((c) => {
      const face = makeFace(c.size[0], c.size[1], c.name, c.role);
      face.position.set(c.pos[0], c.pos[1], c.pos[2]);
      face.rotation.set(c.rot[0], c.rot[1], c.rot[2]);

      face.userData.initialPos = face.position.clone();
      face.userData.initialRot = face.rotation.clone();

      const target = getUnfoldTarget(c.name, halfL, halfW, halfH);
      face.userData.targetPos = target.pos;
      face.userData.targetRot = target.rot;

      cuboidGroup.add(face);
      faces.push(face);
    });

    pinP.setText(`Panjang (p = ${pCm}\u00A0cm)`);
    pinL.setText(`Lebar (l = ${lCm}\u00A0cm)`);
    pinT.setText(`Tinggi (t = ${tCm}\u00A0cm)`);

    applyProgress(progress);
    emitExample();
    updateInfoLabels();
  }

  /* Unfold math */
  function easeInOutCubic(t) {
    return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  }

  function applyProgress(p) {
    const eased = easeInOutCubic(p);

    faces.forEach((face) => {
      face.position.lerpVectors(
        face.userData.initialPos,
        face.userData.targetPos,
        eased
      );

      face.rotation.x = THREE.MathUtils.lerp(
        face.userData.initialRot.x,
        face.userData.targetRot.x,
        eased
      );
      face.rotation.y = THREE.MathUtils.lerp(
        face.userData.initialRot.y,
        face.userData.targetRot.y,
        eased
      );
      face.rotation.z = THREE.MathUtils.lerp(
        face.userData.initialRot.z,
        face.userData.targetRot.z,
        eased
      );
    });

    cuboidGroup.updateMatrixWorld(true);
    groundObjectToGrid(cuboidGroup, GRID_Y, 0.04);
    updateHighlightVisuals();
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
  buildCuboid();
  if (heroFraming) {
    frameObjectForHero(camera, controls, cuboidGroup);
  }

  /* Loop */
  let raf = 0;
  let lastTime = 0;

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

      if (Math.abs(progress - targetProgress) < 0.0005) {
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

  /* API */
  function setDimensions(dims = {}) {
    if (dims.p !== undefined) {
      pCm = THREE.MathUtils.clamp(Number(dims.p) || 15, 4, 24);
    }
    if (dims.l !== undefined) {
      lCm = THREE.MathUtils.clamp(Number(dims.l) || 10, 4, 24);
    }
    if (dims.t !== undefined) {
      tCm = THREE.MathUtils.clamp(Number(dims.t) || 8, 4, 24);
    }
    buildCuboid();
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
    if (showInfo) {
      setInfoVisible(false);
    }
    animating = true;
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
    camera.position.set(6.2, 4.6, 8.8);
    controls.target.set(0, 0.2, 0);
    controls.update();
  }

  /* Cleanup */
  function destroy() {
    cancelAnimationFrame(raf);
    stopResize();

    infoPins.forEach(({ pin }) => pin.remove());
    clearFaces();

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
