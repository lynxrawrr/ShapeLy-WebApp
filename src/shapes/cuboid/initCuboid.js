import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import {
  addStudioLights,
  createAppearanceController,
  frameObjectForHero,
  groundObjectToGrid,
  observeContainerResize,
} from "../shared/shapeAppearance.js";

const GRID_Y = -2.2;

export function initCuboid({
  mountEl,
  initialTheme = "light",
  initialMaterialMode = "acrylic",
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

  /* Params (p, l, t) in unit */
  let length = 3;
  let width = 2;
  let height = 1.5;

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

  /* Info labels */
  let showInfo = false;
  const infoLabels = [];

  function createInfoLabel(text) {
    const label = document.createElement("div");
    label.className = "info-label";
    label.textContent = text;
    label.style.display = "none";
    mountEl.appendChild(label);
    return label;
  }

  const labelP = createInfoLabel("Panjang (p)");
  const labelL = createInfoLabel("Lebar (l)");
  const labelT = createInfoLabel("Tinggi (t)");

  function getLabelPosP() {
    return new THREE.Vector3(-length * 0.2, -height / 2, width / 2);
  }
  function getLabelPosL() {
    return new THREE.Vector3(length / 2, -height / 2, 0);
  }
  function getLabelPosT() {
    return new THREE.Vector3(length / 2, height * 0.35, -width / 2);
  }

  infoLabels.push(
    { element: labelP, offset: { x: -102, y: 24 }, getWorldPos: getLabelPosP },
    { element: labelL, offset: { x: 16, y: 10 }, getWorldPos: getLabelPosL },
    { element: labelT, offset: { x: 16, y: -18 }, getWorldPos: getLabelPosT }
  );

  function setInfoVisible(next) {
    if (showInfo !== next) {
      showInfo = next;
      onInfoChange?.(showInfo);
    }
    updateInfoLabels();
  }

  function updateInfoLabels() {
    if (!showInfo || progress > 0.001) {
      infoLabels.forEach((l) => (l.element.style.display = "none"));
      return;
    }

    const rect = mountEl.getBoundingClientRect();

    infoLabels.forEach((label) => {
      const world = label.getWorldPos().clone().applyMatrix4(cuboidGroup.matrixWorld);
      const v = world.project(camera);

      const x = (v.x * 0.5 + 0.5) * rect.width;
      const y = (v.y * -0.5 + 0.5) * rect.height;

      label.element.style.left = `${x + label.offset.x}px`;
      label.element.style.top = `${y + label.offset.y}px`;
      label.element.style.display = "block";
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
    const p = length * 10;
    const l = width * 10;
    const t = height * 10;
    const v = p * l * t;
    const lp = 2 * (p * l + p * t + l * t);

    onExampleChange?.({
      lines: [
        `p = ${p.toFixed(0)}\u00A0cm, l = ${l.toFixed(0)}\u00A0cm, t = ${t.toFixed(0)}\u00A0cm`,
        `V = ${p.toFixed(0)} × ${l.toFixed(0)} × ${t.toFixed(0)} = ${v.toFixed(0)}\u00A0cm³`,
        `Lp = 2(pl + pt + lt) = ${lp.toFixed(0)}\u00A0cm²`,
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

    applyProgress(progress);
    emitExample();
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

  function addSize() {
    if (length >= 5) return;
    length += 0.2;
    width += 0.15;
    height += 0.1;

    progress = 0;
    targetProgress = 0;
    animating = false;
    reportProgress(0);
    setInfoVisible(false);

    buildCuboid();
  }

  function reduceSize() {
    if (length <= 1.2) return;
    length -= 0.2;
    width = Math.max(0.8, width - 0.15);
    height = Math.max(0.6, height - 0.1);

    progress = 0;
    targetProgress = 0;
    animating = false;
    reportProgress(0);
    setInfoVisible(false);

    buildCuboid();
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

    infoLabels.forEach((l) => l.element.remove());
    clearFaces();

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
    setMaterialMode: appearance.setMaterialMode,
    setTheme: appearance.setTheme,
    toggleInfo,
    zoomIn,
    zoomOut,
    addSize,
    reduceSize,
    resetView,
    destroy,
  };
}
