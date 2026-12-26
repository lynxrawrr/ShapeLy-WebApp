import { useParams, Navigate } from "react-router-dom";
import ShapeViewerPage from "./ShapeViewerPage";
import { getShapeConfig } from "../../app/shapes.config";

export default function ShapeViewerRoute() {
  const { key } = useParams();
  const cfg = getShapeConfig(key);

  if (!cfg || !cfg.initFn) return <Navigate to="/shapes" replace />;

  return (
    <ShapeViewerPage
      key={cfg.key}
      shapeKey={cfg.key}
      title={cfg.title}
      initFn={cfg.initFn}
      dimensions={cfg.dimensions ?? []}
      hasTop={cfg.hasTop ?? true}
      lateralLabel={cfg.lateralLabel ?? "Sisi Tegak"}
      legendItems={cfg.legendItems}
      progressControl={cfg.progressControl}
      formulaTitle={`Rumus ${cfg.title}`}
      formulas={cfg.formulas ?? []}
      defaultExample={cfg.defaultExample ?? { lines: [] }}
    />
  );
}
