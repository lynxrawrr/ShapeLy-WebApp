import * as THREE from "three";

export const ROLE_COLORS = {
  base: 0x2e66b5, // Alas (Blueprint Blue)
  top: 0x0f8c82, // Tutup (Teal)
  lateral: 0xd9822b, // Selimut / Sisi Tegak (Amber)
};

export const THEME_SCENE = {
  light: {
    bg: 0xefefed,
    gridMajor: 0xd4d4ce,
    gridMinor: 0xe5e5e0,
    edge: 0x1e293b,
    faintEdge: 0x94a3b8,
  },
  dark: {
    bg: 0x111419,
    gridMajor: 0x2a303b,
    gridMinor: 0x1d222a,
    edge: 0xe2e8f0,
    faintEdge: 0x475569,
  },
};

export const ACRYLIC_OPACITY = 0.38;

export function addStudioLights(scene) {
  const ambient = new THREE.AmbientLight(0xffffff, 1.35);
  const key = new THREE.DirectionalLight(0xffffff, 1.05);
  key.position.set(6, 10, 7);

  const fill = new THREE.DirectionalLight(0xffffff, 0.55);
  fill.position.set(-7, 4, -6);

  scene.add(ambient, key, fill);
  return { ambient, key, fill };
}

export function groundObjectToGrid(root, gridY, offset = 0.01) {
  if (!root) return 0;
  root.updateMatrixWorld(true);
  const box = new THREE.Box3().setFromObject(root);
  if (box.isEmpty() || !Number.isFinite(box.min.y)) return 0;
  const deltaY = gridY + offset - box.min.y;
  root.position.y += deltaY;
  root.updateMatrixWorld(true);
  return deltaY;
}

export function frameObjectForHero(
  camera,
  controls,
  root,
  direction = [1, 0.72, 1.25],
  fillFactor = 1.42
) {
  if (!camera || !controls || !root) return;
  root.updateMatrixWorld(true);
  const box = new THREE.Box3().setFromObject(root);
  if (box.isEmpty()) return;

  const center = box.getCenter(new THREE.Vector3());
  const sphere = box.getBoundingSphere(new THREE.Sphere());
  const radius = Math.max(sphere.radius, 0.5);
  const halfFovRad = THREE.MathUtils.degToRad(camera.fov / 2);
  const dist = (radius / Math.sin(halfFovRad)) * fillFactor;

  const dir = new THREE.Vector3(...direction).normalize();
  camera.position.copy(center).addScaledVector(dir, dist);
  controls.target.copy(center);
  controls.update();
}

export function createAppearanceController({
  scene,
  initialTheme = "light",
  initialMode = "acrylic",
  gridY = -2,
}) {
  let theme = initialTheme === "dark" ? "dark" : "light";
  let mode = ["acrylic", "solid", "wireframe"].includes(initialMode)
    ? initialMode
    : "acrylic";

  let gridHelper = null;
  const faceMaterials = new Set();
  const edgeMaterials = new Set();

  function buildGrid() {
    if (gridHelper) {
      gridHelper.geometry?.dispose?.();
      if (Array.isArray(gridHelper.material)) {
        gridHelper.material.forEach((m) => m.dispose?.());
      } else {
        gridHelper.material?.dispose?.();
      }
      scene.remove(gridHelper);
    }

    const palette = THEME_SCENE[theme];
    gridHelper = new THREE.GridHelper(
      20,
      20,
      palette.gridMajor,
      palette.gridMinor
    );
    gridHelper.position.y = gridY;
    gridHelper.renderOrder = -1;
    scene.add(gridHelper);
  }

  function applyFaceMaterialStyle(mat) {
    const scale = mat.userData.opacityScale ?? 1;

    if (mode === "wireframe") {
      mat.visible = false;
      mat.needsUpdate = true;
      return;
    }

    mat.visible = scale > 0.002;
    if (mode === "acrylic") {
      mat.transparent = true;
      mat.opacity = ACRYLIC_OPACITY * scale;
      mat.depthWrite = false;
      mat.roughness = 0.25;
      mat.metalness = 0.05;
    } else {
      const isFading = scale < 0.998;
      mat.transparent = isFading;
      mat.opacity = scale;
      mat.depthWrite = !isFading;
      mat.roughness = 0.65;
      mat.metalness = 0.02;
    }
    mat.needsUpdate = true;
  }

  function applyEdgeMaterialStyle(mat) {
    if (mat.userData.wireframeOnly && mode !== "wireframe") {
      mat.visible = false;
      mat.needsUpdate = true;
      return;
    }

    const palette = THEME_SCENE[theme];
    const isFaint = Boolean(mat.userData.faint);
    const scale = mat.userData.opacityScale ?? 1;

    mat.color.setHex(isFaint ? palette.faintEdge : palette.edge);
    const baseOpacity = isFaint ? (mode === "wireframe" ? 0.35 : 0.25) : 1;
    const finalOpacity = baseOpacity * scale;

    mat.visible = finalOpacity > 0.002;
    mat.transparent = finalOpacity < 0.998;
    mat.opacity = finalOpacity;
    mat.needsUpdate = true;
  }

  function createFaceMaterial(role = "lateral") {
    const mat = new THREE.MeshStandardMaterial({
      color: ROLE_COLORS[role] ?? ROLE_COLORS.lateral,
      side: THREE.DoubleSide,
      polygonOffset: true,
      polygonOffsetFactor: 0.5,
      polygonOffsetUnits: 0.5,
    });
    mat.userData.role = role;
    mat.userData.opacityScale = 1;
    applyFaceMaterialStyle(mat);
    faceMaterials.add(mat);
    return mat;
  }

  function createEdgeMaterial({ faint = false, wireframeOnly = false } = {}) {
    const palette = THEME_SCENE[theme];
    const mat = new THREE.LineBasicMaterial({
      color: faint ? palette.faintEdge : palette.edge,
      linewidth: 2,
    });
    mat.userData.faint = faint;
    mat.userData.wireframeOnly = wireframeOnly;
    mat.userData.opacityScale = 1;
    applyEdgeMaterialStyle(mat);
    edgeMaterials.add(mat);
    return mat;
  }

  function setMaterialOpacityScale(mat, scale) {
    if (!mat) return;
    mat.userData.opacityScale = THREE.MathUtils.clamp(scale, 0, 1);
    if (faceMaterials.has(mat)) {
      applyFaceMaterialStyle(mat);
    } else if (edgeMaterials.has(mat)) {
      applyEdgeMaterialStyle(mat);
    }
  }

  function untrackMaterial(mat) {
    faceMaterials.delete(mat);
    edgeMaterials.delete(mat);
  }

  function setTheme(nextTheme) {
    const normalized = nextTheme === "dark" ? "dark" : "light";
    theme = normalized;
    scene.background = new THREE.Color(THEME_SCENE[theme].bg);
    buildGrid();
    edgeMaterials.forEach(applyEdgeMaterialStyle);
  }

  function setMaterialMode(nextMode) {
    if (!["acrylic", "solid", "wireframe"].includes(nextMode)) return;
    mode = nextMode;
    faceMaterials.forEach(applyFaceMaterialStyle);
    edgeMaterials.forEach(applyEdgeMaterialStyle);
  }

  function dispose() {
    if (gridHelper) {
      gridHelper.geometry?.dispose?.();
      if (Array.isArray(gridHelper.material)) {
        gridHelper.material.forEach((m) => m.dispose?.());
      } else {
        gridHelper.material?.dispose?.();
      }
      scene.remove(gridHelper);
      gridHelper = null;
    }
    faceMaterials.forEach((m) => m.dispose?.());
    edgeMaterials.forEach((m) => m.dispose?.());
    faceMaterials.clear();
    edgeMaterials.clear();
  }

  // Initialize scene background and grid
  scene.background = new THREE.Color(THEME_SCENE[theme].bg);
  buildGrid();

  return {
    createFaceMaterial,
    createEdgeMaterial,
    setMaterialOpacityScale,
    untrackMaterial,
    setTheme,
    setMaterialMode,
    dispose,
  };
}

export function observeContainerResize(mountEl, onResize) {
  const handleResize = () => onResize();
  window.addEventListener("resize", handleResize);

  let ro = null;
  if (typeof ResizeObserver !== "undefined" && mountEl) {
    ro = new ResizeObserver(() => onResize());
    ro.observe(mountEl);
  }

  return () => {
    window.removeEventListener("resize", handleResize);
    ro?.disconnect();
  };
}
