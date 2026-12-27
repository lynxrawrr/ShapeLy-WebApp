import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import {
  THEME_SCENE,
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
const SCALE = 0.16;

function easeInOutCubic(t) {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

export function initSphere({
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

  let currentTheme = initialTheme === "dark" ? "dark" : "light";

  const appearance = createAppearanceController({
    scene,
    initialTheme: currentTheme,
    initialMode: initialMaterialMode,
    gridY: GRID_Y,
  });

  const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 1000);
  camera.position.set(4.4, 3.2, 6.2);

  const renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  mountEl.appendChild(renderer.domElement);

  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.enableZoom = enableZoom;
  controls.autoRotate = Boolean(autoRotate);
  controls.autoRotateSpeed = 1.1;
  controls.target.set(0, -0.1, 0);
  controls.minPolarAngle = 0;
  controls.maxPolarAngle = Math.PI / 1.8;

  const stopAutoRotate = () => {
    controls.autoRotate = false;
  };
  controls.addEventListener("start", stopAutoRotate);

  /* Semantic materials */
  const shellMat = appearance.createFaceMaterial("lateral");
  const rightCrossMat = appearance.createFaceMaterial("base");
  const leftCrossMat = appearance.createFaceMaterial("base");
  const outerEdgeMat = appearance.createEdgeMaterial();
  const wireOnlyMat = appearance.createEdgeMaterial({
    faint: true,
    wireframeOnly: true,
  });
  const centerDotMat = new THREE.MeshBasicMaterial({
    color: THEME_SCENE[currentTheme].edge,
  });

  /* Params (cm, mapped via SCALE to Three.js units) */
  let rCm = THREE.MathUtils.clamp(Number(initialDimensions?.r) || 10, 4, 16);
  let radius = rCm * SCALE;

  /* Hierarchy */
  let sphereGroup = new THREE.Group();
  let leftHemi = null;
  let rightHemi = null;
  let leftCenterDot = null;
  scene.add(sphereGroup);

  /* State */
  let animating = false;
  let progress = 0;
  let targetProgress = 0;
  let lastReportedPercent = 0;
  const animationSpeed = 2.4;
  let activeHighlight = null;
  let raf = 0;
  let lastTime = 0;

  const tmpStart = new THREE.Vector3();
  const tmpEnd = new THREE.Vector3();

  function updateHighlightVisuals() {
    if (!activeHighlight) {
      appearance.clearHighlight();
      return;
    }

    if (activeHighlight === "volume") {
      appearance.hideDimensionGuide();
      appearance.setHighlightedRoles(["lateral", "base"], "volume");
      return;
    }

    if (activeHighlight === "surfaceArea") {
      appearance.hideDimensionGuide();
      appearance.setHighlightedRoles(["lateral"], "roles");
      return;
    }

    if (activeHighlight === "crossSection") {
      appearance.hideDimensionGuide();
      appearance.setHighlightedRoles(["base"], "roles");
      return;
    }

    if (activeHighlight === "r") {
      appearance.setHighlightedRoles(null);
      if (progress <= 0.05) {
        appearance.showDimensionGuide(
          new THREE.Vector3(0, 0, 0),
          new THREE.Vector3(radius, 0, 0),
          sphereGroup.position
        );
      } else if (rightHemi) {
        tmpStart.set(0.006, 0, 0).applyMatrix4(rightHemi.matrixWorld);
        tmpEnd.set(0.006, 0, radius).applyMatrix4(rightHemi.matrixWorld);
        appearance.showDimensionGuide(tmpStart, tmpEnd, null);
      } else {
        appearance.hideDimensionGuide();
      }
      return;
    }

    appearance.clearHighlight();
  }

  /* Info pins (exact 3D feature anchors) */
  let showInfo = false;
  const pinCenter = createInfoPin(mountEl, "Titik Pusat", "left");
  const pinRadius = createInfoPin(mountEl, `Jari-jari (r = ${rCm}\u00A0cm)`, "bottom");
  const pinSurface = createInfoPin(mountEl, "Permukaan Bola", "right");

  const infoPins = [
    { pin: pinCenter, getPos: () => new THREE.Vector3(0, 0, 0) },
    { pin: pinRadius, getPos: () => new THREE.Vector3(radius * 0.5, 0, 0) },
    {
      pin: pinSurface,
      getPos: () => new THREE.Vector3(radius * 0.65, radius * 0.65, radius * 0.3937),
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
      const world = getPos().applyMatrix4(sphereGroup.matrixWorld);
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

  function emitExample() {
    const v = (4 / 3) * Math.PI * rCm ** 3;
    const lp = 4 * Math.PI * rCm ** 2;
    const l0 = Math.PI * rCm ** 2;

    onExampleChange?.({
      lines: [
        `r = ${formatIdNumber(rCm, 0)}\u00A0cm`,
        `V = (4/3)πr³ = ${formatIdNumber(v, 2)}\u00A0cm³`,
        `Lp = 4πr² = ${formatIdNumber(lp, 2)}\u00A0cm²`,
        `L₀ = πr² = ${formatIdNumber(l0, 2)}\u00A0cm²`,
      ],
    });
  }

  function disposeGroup(group) {
    group.traverse((obj) => {
      if (obj.geometry) obj.geometry.dispose?.();
    });
  }

  function createCutCircleLoop(r, xOffset, segments = 64) {
    const pts = [];
    for (let i = 0; i < segments; i++) {
      const theta = (i / segments) * Math.PI * 2;
      pts.push(xOffset, Math.cos(theta) * r, Math.sin(theta) * r);
    }
    const geom = new THREE.BufferGeometry();
    geom.setAttribute("position", new THREE.Float32BufferAttribute(pts, 3));
    return new THREE.LineLoop(geom, outerEdgeMat);
  }

  function createEquatorArc(r, phiStart, phiLength, segments = 32) {
    const pts = [];
    for (let i = 0; i <= segments; i++) {
      const phi = phiStart + (i / segments) * phiLength;
      pts.push(-Math.cos(phi) * r, 0, Math.sin(phi) * r);
    }
    const geom = new THREE.BufferGeometry();
    geom.setAttribute("position", new THREE.Float32BufferAttribute(pts, 3));
    return new THREE.Line(geom, outerEdgeMat);
  }

  function applyProgress(p) {
    if (!leftHemi || !rightHemi) return;

    const clampedP = THREE.MathUtils.clamp(p, 0, 1);
    const t = easeInOutCubic(clampedP);
    const sep = t * (radius * 0.85);
    const yaw = t * THREE.MathUtils.degToRad(24);

    leftHemi.position.x = -sep;
    leftHemi.rotation.y = -yaw;

    rightHemi.position.x = sep;
    rightHemi.rotation.y = yaw;

    // Fade in left cross-section to prevent double-opacity / z-fighting at 0%
    appearance.setMaterialOpacityScale(
      leftCrossMat,
      THREE.MathUtils.clamp(clampedP / 0.12, 0, 1)
    );

    if (leftCenterDot) {
      leftCenterDot.visible = clampedP > 0.02;
    }

    sphereGroup.updateMatrixWorld(true);
    groundObjectToGrid(sphereGroup, GRID_Y, 0.04);
    updateHighlightVisuals();
  }

  function buildSphere() {
    scene.remove(sphereGroup);
    disposeGroup(sphereGroup);

    radius = rCm * SCALE;
    sphereGroup = new THREE.Group();

    /* Left hemisphere (x <= 0) */
    leftHemi = new THREE.Group();
    const leftShellGeom = new THREE.SphereGeometry(
      radius,
      36,
      24,
      -Math.PI / 2,
      Math.PI
    );
    const leftShell = new THREE.Mesh(leftShellGeom, shellMat);

    const leftCrossGeom = new THREE.CircleGeometry(radius, 64);
    const leftCross = new THREE.Mesh(leftCrossGeom, leftCrossMat);
    leftCross.rotation.y = Math.PI / 2;
    leftCross.position.x = -0.002;

    const leftCutRim = createCutCircleLoop(radius * 1.001, -0.002);
    const leftEquator = createEquatorArc(radius * 1.002, -Math.PI / 2, Math.PI);

    const leftWireSource = new THREE.SphereGeometry(
      radius,
      14,
      10,
      -Math.PI / 2,
      Math.PI
    );
    const leftWire = new THREE.LineSegments(
      new THREE.WireframeGeometry(leftWireSource),
      wireOnlyMat
    );
    leftWireSource.dispose();

    const dotGeomLeft = new THREE.SphereGeometry(0.055, 16, 16);
    leftCenterDot = new THREE.Mesh(dotGeomLeft, centerDotMat);
    leftCenterDot.position.set(-0.004, 0, 0);
    leftCenterDot.visible = progress > 0.02;

    leftHemi.add(
      leftShell,
      leftCross,
      leftCutRim,
      leftEquator,
      leftWire,
      leftCenterDot
    );

    /* Right hemisphere (x >= 0) */
    rightHemi = new THREE.Group();
    const rightShellGeom = new THREE.SphereGeometry(
      radius,
      36,
      24,
      Math.PI / 2,
      Math.PI
    );
    const rightShell = new THREE.Mesh(rightShellGeom, shellMat);

    const rightCrossGeom = new THREE.CircleGeometry(radius, 64);
    const rightCross = new THREE.Mesh(rightCrossGeom, rightCrossMat);
    rightCross.rotation.y = Math.PI / 2;
    rightCross.position.x = 0.002;

    const rightCutRim = createCutCircleLoop(radius * 1.001, 0.002);
    const rightEquator = createEquatorArc(radius * 1.002, Math.PI / 2, Math.PI);

    const rightWireSource = new THREE.SphereGeometry(
      radius,
      14,
      10,
      Math.PI / 2,
      Math.PI
    );
    const rightWire = new THREE.LineSegments(
      new THREE.WireframeGeometry(rightWireSource),
      wireOnlyMat
    );
    rightWireSource.dispose();

    // Subtle radius guide on the open cross-section face
    const rLineGeom = new THREE.BufferGeometry().setFromPoints([
      new THREE.Vector3(0.004, 0, 0),
      new THREE.Vector3(0.004, 0, radius),
    ]);
    const rLine = new THREE.Line(rLineGeom, outerEdgeMat);

    const dotGeomRight = new THREE.SphereGeometry(0.055, 16, 16);
    const rightCenterDot = new THREE.Mesh(dotGeomRight, centerDotMat);
    rightCenterDot.position.set(0.004, 0, 0);

    rightHemi.add(
      rightShell,
      rightCross,
      rightCutRim,
      rightEquator,
      rightWire,
      rLine,
      rightCenterDot
    );

    sphereGroup.add(leftHemi, rightHemi);
    scene.add(sphereGroup);

    pinRadius.setText(`Jari-jari (r = ${rCm}\u00A0cm)`);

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
  buildSphere();
  if (heroFraming) {
    frameObjectForHero(camera, controls, sphereGroup);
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
    if (dims.r !== undefined) {
      rCm = THREE.MathUtils.clamp(Number(dims.r) || 10, 4, 16);
    }
    buildSphere();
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

  function setTheme(nextTheme) {
    currentTheme = nextTheme === "dark" ? "dark" : "light";
    appearance.setTheme(currentTheme);
    centerDotMat.color.setHex(THEME_SCENE[currentTheme].edge);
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
    camera.position.set(4.4, 3.2, 6.2);
    controls.target.set(0, -0.1, 0);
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

    scene.remove(sphereGroup);
    disposeGroup(sphereGroup);
    centerDotMat.dispose();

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
    setTheme,
    toggleInfo,
    zoomIn,
    zoomOut,
    resetView,
    destroy,
  };
}
