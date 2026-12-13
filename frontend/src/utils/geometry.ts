import type {
  CountertopDesign,
  Point2D,
} from "../types/countertop";

export function generateVertices(
  design: CountertopDesign
): Point2D[] {
  const {
    shape,
    width: w,
    depth: d,
    leftLeg,
    rightLeg,
  } = design;

  const l = leftLeg ?? 84;
  const r = rightLeg ?? 72;

  switch (shape) {
    case "Rectangle":
      return [
        { x: 0, y: 0 },
        { x: w, y: 0 },
        { x: w, y: d },
        { x: 0, y: d },
      ];

    case "LShape":
      return [
        { x: 0, y: 0 },
        { x: w, y: 0 },
        { x: w, y: d },
        { x: d, y: d },
        { x: d, y: l },
        { x: 0, y: l },
      ];

    case "UShape":
      return [
        { x: 0, y: 0 },
        { x: w, y: 0 },
        { x: w, y: r },
        { x: w - d, y: r },
        { x: w - d, y: d },
        { x: d, y: d },
        { x: d, y: l },
        { x: 0, y: l },
      ];
  }
}

export function generateEdges(vertices: Point2D[]) {
  return vertices.map((start, index) => {
    const end =
      vertices[(index + 1) % vertices.length];

    const dx = end.x - start.x;
    const dy = end.y - start.y;

    return {
      index,
      start,
      end,

      lengthInches: Math.hypot(dx, dy),

      midpoint: {
        x: (start.x + end.x) / 2,
        y: (start.y + end.y) / 2,
      },
    };
  });
}


export function getPolygonPoints(
  vertices: Point2D[]
): string {
  return vertices
    .map((point) => `${point.x},${point.y}`)
    .join(" ");
}

export function getMaterialColor(material: string) {
  switch (material) {
    case "Granite":
      return "#A8A29E";

    case "Quartz":
      return "#E5E7EB";

    case "Marble":
      return "#F5F1E8";

    default:
      return "#E2E8F0";
  }
}