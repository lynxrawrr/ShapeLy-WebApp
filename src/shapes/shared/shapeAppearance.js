import * as THREE from "three";

export const ROLE_COLORS = {
  base: 0x2e66b5, // Alas (Blueprint Blue)
  top: 0x0f8c82, // Tutup (Teal)
  lateral: 0xd9822b, // Selimut / Sisi Tegak (Amber)
};

export const THEME_SCENE = {
  light: {
    bg: 0xefefed,
    heroBg: 0xf5f5f4,
    gridMajor: 0xd4d4ce,
    gridMinor: 0xe5e5e0,
    edge: 0x1e293b,
    faintEdge: 0x94a3b8,
    accent: 0x1b4d89, // Ink blue so 3D dimension guides stay distinct over teal Top (#0F8C82)
  },
  dark: {
    bg: 0x111419,
    heroBg: 0x0d0f12,
    gridMajor: 0x2a303b,
    gridMinor: 0x1d222a,
    edge: 0xe2e8f0,
    faintEdge: 0x475569,
    accent: 0x7ab3ef, // Sky blue so 3D dimension guides stay distinct over teal Top (#0F8C82)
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
  seamlessHero = false,
}) {
  let theme = initialTheme === "dark" ? "dark" : "light";
  let mode = ["acrylic", "solid", "wireframe"].includes(initialMode)
    ? initialMode
    : "acrylic";

  let gridHelper = null;
  let highlightedRoles = null; // null | Set<string>
  let highlightKind = null; // null | "roles" | "volume"
  const faceMaterials = new Set();
  const edgeMaterials = new Set();

  /* Dimension Guide (sibling in scene so Box3 grounding stays unaffected) */
  const guideGroup = new THREE.Group();
  guideGroup.visible = false;
  guideGroup.renderOrder = 10;

  const guideMat = new THREE.MeshBasicMaterial({
    color: THEME_SCENE[theme].accent,
    depthTest: false,
    transparent: true,
    opacity: 0.96,
  });

  const shaftGeom = new THREE.CylinderGeometry(0.022, 0.022, 1, 10);
  const capGeom = new THREE.SphereGeometry(0.048, 12, 12);

  const shaftMesh = new THREE.Mesh(shaftGeom, guideMat);
  const startCap = new THREE.Mesh(capGeom, guideMat);
  const endCap = new THREE.Mesh(capGeom, guideMat);
  shaftMesh.renderOrder = 10;
  startCap.renderOrder = 11;
  endCap.renderOrder = 11;

  guideGroup.add(shaftMesh, startCap, endCap);
  scene.add(guideGroup);

  const yAxis = new THREE.Vector3(0, 1, 0);
  const tmpDir = new THREE.Vector3();
  const tmpMid = new THREE.Vector3();
  const tmpQuat = new THREE.Quaternion();

  function showDimensionGuide(startVec, endVec, offsetPos = null) {
    if (!startVec || !endVec) {
      guideGroup.visible = false;
      return;
    }

    tmpDir.subVectors(endVec, startVec);
    const len = tmpDir.length();
    if (len < 1e-4) {
      guideGroup.visible = false;
      return;
    }

    tmpMid.addVectors(startVec, endVec).multiplyScalar(0.5);
    tmpDir.normalize();
    tmpQuat.setFromUnitVectors(yAxis, tmpDir);

    shaftMesh.position.copy(tmpMid);
    shaftMesh.quaternion.copy(tmpQuat);
    shaftMesh.scale.set(1, len, 1);

    startCap.position.copy(startVec);
    endCap.position.copy(endVec);

    if (offsetPos) {
      guideGroup.position.copy(offsetPos);
    } else {
      guideGroup.position.set(0, 0, 0);
    }
    guideGroup.visible = true;
  }

  function hideDimensionGuide() {
    guideGroup.visible = false;
  }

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
    const role = mat.userData.role ?? "lateral";
    const roleHex = ROLE_COLORS[role] ?? ROLE_COLORS.lateral;

    const hasHighlight = highlightedRoles !== null;
    const isTarget = hasHighlight && highlightedRoles.has(role);

    if (!hasHighlight) {
      mat.emissive.setHex(0x000000);
      mat.emissiveIntensity = 0;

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
      return;
    }

    /* Highlighted state (Swiss tactile: clear contrast, no neon bloom) */
    if (mode === "wireframe") {
      if (isTarget) {
        mat.visible = scale > 0.002;
        mat.transparent = true;
        mat.opacity = (highlightKind === "volume" ? 0.24 : 0.3) * scale;
        mat.depthWrite = false;
        mat.emissive.setHex(roleHex);
        mat.emissiveIntensity = 0.12;
      } else {
        mat.visible = false;
        mat.emissive.setHex(0x000000);
        mat.emissiveIntensity = 0;
      }
      mat.needsUpdate = true;
      return;
    }

    mat.visible = scale > 0.002;
    if (mode === "acrylic") {
      mat.transparent = true;
      mat.depthWrite = false;
      mat.roughness = 0.25;
      mat.metalness = 0.05;
      if (isTarget) {
        mat.opacity = (highlightKind === "volume" ? 0.56 : 0.68) * scale;
        mat.emissive.setHex(roleHex);
        mat.emissiveIntensity = highlightKind === "volume" ? 0.12 : 0.16;
      } else {
        mat.opacity = 0.12 * scale;
        mat.emissive.setHex(0x000000);
        mat.emissiveIntensity = 0;
      }
    } else {
      // solid
      if (isTarget) {
        const isFading = scale < 0.998;
        mat.transparent = isFading;
        mat.opacity = scale;
        mat.depthWrite = !isFading;
        mat.roughness = 0.5;
        mat.metalness = 0.02;
        mat.emissive.setHex(roleHex);
        mat.emissiveIntensity = highlightKind === "volume" ? 0.12 : 0.18;
      } else {
        mat.transparent = true;
        mat.opacity = 0.22 * scale;
        mat.depthWrite = false;
        mat.roughness = 0.65;
        mat.emissive.setHex(0x000000);
        mat.emissiveIntensity = 0;
      }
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

  function setHighlightedRoles(roles, kind = "roles") {
    if (!roles || roles.length === 0) {
      highlightedRoles = null;
      highlightKind = null;
    } else {
      highlightedRoles = new Set(roles);
      highlightKind = kind;
    }
    faceMaterials.forEach(applyFaceMaterialStyle);
  }

  function clearHighlight() {
    highlightedRoles = null;
    highlightKind = null;
    hideDimensionGuide();
    faceMaterials.forEach(applyFaceMaterialStyle);
  }

  function applySceneBackdrop() {
    const palette = THEME_SCENE[theme];
    const bgHex = seamlessHero ? palette.heroBg : palette.bg;
    scene.background = new THREE.Color(bgHex);
    if (seamlessHero) {
      scene.fog = new THREE.Fog(bgHex, 4.2, 10.5);
    }
  }

  function setTheme(nextTheme) {
    const normalized = nextTheme === "dark" ? "dark" : "light";
    theme = normalized;
    applySceneBackdrop();
    guideMat.color.setHex(THEME_SCENE[theme].accent);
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

    scene.remove(guideGroup);
    shaftGeom.dispose();
    capGeom.dispose();
    guideMat.dispose();

    faceMaterials.forEach((m) => m.dispose?.());
    edgeMaterials.forEach((m) => m.dispose?.());
    faceMaterials.clear();
    edgeMaterials.clear();
  }

  // Initialize scene background and grid
  applySceneBackdrop();
  buildGrid();

  return {
    createFaceMaterial,
    createEdgeMaterial,
    setMaterialOpacityScale,
    untrackMaterial,
    setHighlightedRoles,
    showDimensionGuide,
    hideDimensionGuide,
    clearHighlight,
    setTheme,
    setMaterialMode,
    dispose,
  };
}

export function createInfoPin(mountEl, text, side = "right") {
  const pin = document.createElement("div");
  pin.className = `info-pin info-pin--${side}`;
  pin.style.display = "none";

  const dot = document.createElement("span");
  dot.className = "info-dot";

  const stem = document.createElement("span");
  stem.className = "info-stem";

  const tag = document.createElement("span");
  tag.className = "info-tag";
  tag.textContent = text;

  pin.append(dot, stem, tag);
  mountEl.appendChild(pin);

  return {
    element: pin,
    setText(nextText) {
      tag.textContent = nextText;
    },
    remove() {
      pin.remove();
    },
  };
}

export function positionInfoPin(pin, worldPos, camera, rect) {
  const v = worldPos.clone().project(camera);
  if (v.z > 1) {
    pin.element.style.display = "none";
    return;
  }
  const x = (v.x * 0.5 + 0.5) * rect.width;
  const y = (v.y * -0.5 + 0.5) * rect.height;
  pin.element.style.left = `${x}px`;
  pin.element.style.top = `${y}px`;
  pin.element.style.display = "block";
}

export function formatIdNumber(value, decimals = 2) {
  if (!Number.isFinite(value)) return "0";
  return value.toLocaleString("id-ID", {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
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
