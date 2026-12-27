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
const SCALE = 0.1;

export function initCube({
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
    seamlessHero: Boolean(heroFraming),
  });

  const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 1000);
  camera.position.set(4.4, 3.6, 6.4);

  const renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  mountEl.appendChild(renderer.domElement);

  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.enableZoom = enableZoom;
  controls.enablePan = !heroFraming;
  controls.autoRotate = Boolean(autoRotate);
  controls.autoRotateSpeed = 1.1;
  controls.target.set(0, -0.2, 0);
  controls.minPolarAngle = 0;
  controls.maxPolarAngle = Math.PI / 1.8;

  const stopAutoRotate = () => {
    controls.autoRotate = false;
  };
  controls.addEventListener("start", stopAutoRotate);

  const cubeGroup = new THREE.Group();
  scene.add(cubeGroup);

  /* Params (in cm, mapped via SCALE to Three.js units) */
  let sCm = THREE.MathUtils.clamp(Number(initialDimensions?.s) || 10, 4, 20);
  let faceSize = sCm * SCALE;
  let halfSize = faceSize / 2;

  /* Materials (Semantic roles: bottom=base, top=top, sides=lateral) */
  const materials = {
    front: appearance.createFaceMaterial("lateral"),
    back: appearance.createFaceMaterial("lateral"),
    top: appearance.createFaceMaterial("top"),
    bottom: appearance.createFaceMaterial("base"),
    right: appearance.createFaceMaterial("lateral"),
    left: appearance.createFaceMaterial("lateral"),
  };

  const edgeMaterial = appearance.createEdgeMaterial();

  /* Face factory */
  function createFace(material, name) {
    const group = new THREE.Group();
    const geometry = new THREE.PlaneGeometry(faceSize, faceSize);
    const mesh = new THREE.Mesh(geometry, material);
    const edgeGeometry = new THREE.EdgesGeometry(geometry);
    const edges = new THREE.LineSegments(edgeGeometry, edgeMaterial);
    group.add(mesh);
    group.add(edges);
    group.userData.name = name;
    return group;
  }

  /* Faces & pivots */
  const frontPivot = new THREE.Group();
  cubeGroup.add(frontPivot);
  const frontFace = createFace(materials.front, "front");
  frontFace.position.set(0, 0, halfSize);
  frontPivot.add(frontFace);
  frontPivot.userData.target = {
    rotation: new THREE.Euler(0, Math.PI, 0),
    position: new THREE.Vector3(faceSize * 2, 0, 0),
  };

  const leftPivot = new THREE.Group();
  cubeGroup.add(leftPivot);
  const leftFace = createFace(materials.left, "left");
  leftFace.rotation.y = -Math.PI / 2;
  leftFace.position.set(-halfSize, 0, 0);
  leftPivot.add(leftFace);
  leftPivot.userData.target = {
    rotation: new THREE.Euler(0, -Math.PI / 2, 0),
    position: new THREE.Vector3(-faceSize, 0, 0),
  };

  const rightPivot = new THREE.Group();
  cubeGroup.add(rightPivot);
  const rightFace = createFace(materials.right, "right");
  rightFace.rotation.y = Math.PI / 2;
  rightFace.position.set(halfSize, 0, 0);
  rightPivot.add(rightFace);
  rightPivot.userData.target = {
    rotation: new THREE.Euler(0, Math.PI / 2, 0),
    position: new THREE.Vector3(faceSize, 0, 0),
  };

  const topPivot = new THREE.Group();
  cubeGroup.add(topPivot);
  const topFace = createFace(materials.top, "top");
  topFace.rotation.x = -Math.PI / 2;
  topFace.position.set(0, halfSize, 0);
  topPivot.add(topFace);
  topPivot.userData.target = {
    rotation: new THREE.Euler(-Math.PI / 2, 0, 0),
    position: new THREE.Vector3(0, faceSize, 0),
  };

  const bottomPivot = new THREE.Group();
  cubeGroup.add(bottomPivot);
  const bottomFace = createFace(materials.bottom, "bottom");
  bottomFace.rotation.x = Math.PI / 2;
  bottomFace.position.set(0, -halfSize, 0);
  bottomPivot.add(bottomFace);
  bottomPivot.userData.target = {
    rotation: new THREE.Euler(Math.PI / 2, 0, 0),
    position: new THREE.Vector3(0, -faceSize, 0),
  };

  const backFace = createFace(materials.back, "back");
  backFace.position.set(0, 0, -halfSize);
  cubeGroup.add(backFace);

  const pivots = [frontPivot, leftPivot, rightPivot, topPivot, bottomPivot];
  const allFaces = [
    frontFace,
    leftFace,
    rightFace,
    topFace,
    bottomFace,
    backFace,
  ];

  /* Animation */
  let animating = false;
  let progress = 0;
  let lastReportedPercent = 0;
  const animationSpeed = 0.01;
  let targetProgress = 0;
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

    if (activeHighlight === "s") {
      appearance.setHighlightedRoles(null);
      if (progress <= 0.05) {
        appearance.showDimensionGuide(
          new THREE.Vector3(-halfSize, -halfSize, halfSize),
          new THREE.Vector3(halfSize, -halfSize, halfSize),
          cubeGroup.position
        );
      } else {
        appearance.hideDimensionGuide();
      }
      return;
    }

    appearance.clearHighlight();
  }

  /* Info pins (exact 3D feature anchors) */
  let showInfo = false;
  const vertexPin = createInfoPin(mountEl, "Titik Sudut (8)", "right");
  const edgePin = createInfoPin(mountEl, `Rusuk (s = ${sCm}\u00A0cm)`, "right");
  const facePin = createInfoPin(mountEl, "Sisi (6)", "left");

  const infoPins = [
    {
      pin: vertexPin,
      getPos: () => new THREE.Vector3(halfSize, halfSize, -halfSize),
    },
    {
      pin: edgePin,
      getPos: () => new THREE.Vector3(halfSize, 0, halfSize),
    },
    {
      pin: facePin,
      getPos: () => new THREE.Vector3(0, 0, halfSize),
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
      const world = getPos().applyMatrix4(cubeGroup.matrixWorld);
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
    const s = sCm;
    const v = s ** 3;
    const lp = 6 * s ** 2;

    onExampleChange?.({
      lines: [
        `s = ${formatIdNumber(s, 0)}\u00A0cm`,
        `V = ${formatIdNumber(s, 0)}³ = ${formatIdNumber(v, 0)}\u00A0cm³`,
        `Lp = 6 × ${formatIdNumber(s, 0)}² = ${formatIdNumber(lp, 0)}\u00A0cm²`,
      ],
    });
  }

  /* Unfold math */
  function easeInOutCubic(t) {
    return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  }

  function applyProgress(p) {
    const eased = easeInOutCubic(p);
    pivots.forEach((pivot) => {
      const target = pivot.userData.target;

      pivot.rotation.x = THREE.MathUtils.lerp(0, target.rotation.x, eased);
      pivot.rotation.y = THREE.MathUtils.lerp(0, target.rotation.y, eased);
      pivot.rotation.z = THREE.MathUtils.lerp(0, target.rotation.z, eased);

      pivot.position.x = THREE.MathUtils.lerp(0, target.position.x, eased);
      pivot.position.y = THREE.MathUtils.lerp(0, target.position.y, eased);
      pivot.position.z = THREE.MathUtils.lerp(0, target.position.z, eased);
    });

    cubeGroup.updateMatrixWorld(true);
    groundObjectToGrid(cubeGroup, GRID_Y, 0.01);
    updateHighlightVisuals();
  }

  /* Size update */
  function updateCubeSize() {
    faceSize = sCm * SCALE;
    halfSize = faceSize / 2;
    emitExample();

    allFaces.forEach((face) => {
      const mesh = face.children[0];
      const edges = face.children[1];

      mesh.geometry.dispose();
      edges.geometry.dispose();

      const newGeometry = new THREE.PlaneGeometry(faceSize, faceSize);
      const newEdgeGeometry = new THREE.EdgesGeometry(newGeometry);

      mesh.geometry = newGeometry;
      edges.geometry = newEdgeGeometry;
    });

    frontFace.position.set(0, 0, halfSize);
    leftFace.position.set(-halfSize, 0, 0);
    rightFace.position.set(halfSize, 0, 0);
    topFace.position.set(0, halfSize, 0);
    bottomFace.position.set(0, -halfSize, 0);
    backFace.position.set(0, 0, -halfSize);

    edgePin.setText(`Rusuk (s = ${sCm}\u00A0cm)`);

    frontPivot.userData.target.position = new THREE.Vector3(faceSize * 2, 0, 0);
    leftPivot.userData.target.position = new THREE.Vector3(-faceSize, 0, 0);
    rightPivot.userData.target.position = new THREE.Vector3(faceSize, 0, 0);
    topPivot.userData.target.position = new THREE.Vector3(0, faceSize, 0);
    bottomPivot.userData.target.position = new THREE.Vector3(0, -faceSize, 0);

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
  emitExample();
  applyProgress(progress);
  if (heroFraming) {
    frameObjectForHero(camera, controls, cubeGroup, [1.05, 0.72, 1.15], 1.32);
  }

  /* Loop */
  let raf = 0;

  function animate() {
    raf = requestAnimationFrame(animate);

    if (animating) {
      if (Math.abs(progress - targetProgress) > 0.001) {
        progress += (targetProgress - progress) * animationSpeed * 3;
      } else {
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
    if (dims.s === undefined) return;
    sCm = THREE.MathUtils.clamp(Number(dims.s) || 10, 4, 20);
    updateCubeSize();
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

  function unfoldNet() {
    stopAutoRotate();
    targetProgress = 1;
    if (showInfo) {
      setInfoVisible(false);
    }
    animating = true;
  }

  function foldNet() {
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
    const direction = new THREE.Vector3();
    camera.getWorldDirection(direction);
    camera.position.addScaledVector(direction, 0.5);
    controls.update();
  }

  function zoomOut() {
    const direction = new THREE.Vector3();
    camera.getWorldDirection(direction);
    camera.position.addScaledVector(direction, -0.5);
    controls.update();
  }

  function resetView() {
    camera.position.set(4.4, 3.6, 6.4);
    controls.target.set(0, -0.2, 0);
    controls.update();
  }

  /* Cleanup */
  function destroy() {
    cancelAnimationFrame(raf);
    stopResize();

    infoPins.forEach(({ pin }) => pin.remove());

    allFaces.forEach((face) => {
      const mesh = face.children[0];
      const edges = face.children[1];
      mesh.geometry?.dispose?.();
      edges.geometry?.dispose?.();
    });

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
    unfold: unfoldNet,
    fold: foldNet,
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
