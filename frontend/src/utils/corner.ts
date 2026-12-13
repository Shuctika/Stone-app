import type {
  Point2D,
  CountertopDesign,
} from "../types/countertop";

function getAdjacentPoints(vertices: Point2D[], index: number) {
  const count = vertices.length;

  return {
    previous: vertices[(index - 1 + count) % count],
    current: vertices[index],
    next: vertices[(index + 1) % count],
  };
}

function distance(a: Point2D, b: Point2D): number {
  return Math.hypot(b.x - a.x, b.y - a.y);
}

export function isOutsideCorner(
  vertices: Point2D[],
  index: number
): boolean {
  const { previous, current, next } =
    getAdjacentPoints(vertices, index);

  const ax = current.x - previous.x;
  const ay = current.y - previous.y;

  const bx = next.x - current.x;
  const by = next.y - current.y;

  return ax * by - ay * bx > 0;
}

export function getMaxCornerSize(
  vertices: Point2D[],
  index: number
): number {
  const { previous, current, next } =
    getAdjacentPoints(vertices, index);

  return Math.min(
    distance(previous, current),
    distance(current, next)
  ) / 2;
}

export function moveTowards(
  from: Point2D,
  to: Point2D,
  size: number
): Point2D {
  const length = distance(from, to);

  if (length === 0) return from;

  const ratio = size / length;

  return {
    x: from.x + (to.x - from.x) * ratio,
    y: from.y + (to.y - from.y) * ratio,
  };
}

export function generateCornerPath(
  vertices: Point2D[],
  design: CountertopDesign
): string {
  if (vertices.length < 3) return "";

  const configurations = new Map(
    design.corners.map(corner => [corner.cornerIndex, corner])
  );

  const segments = vertices.map((current, index) => {
    const { previous, next } = getAdjacentPoints(vertices, index);
    const corner = configurations.get(index);

    const command = index === 0 ? "M" : "L";

    if (
      !corner ||
      corner.treatment === "Square" ||
      !isOutsideCorner(vertices, index)
    ) {
      return `${command} ${current.x} ${current.y}`;
    }

    const size = Math.max(
      0,
      Math.min(corner.size, getMaxCornerSize(vertices, index))
    );

    const start = moveTowards(current, previous, size);
    const end = moveTowards(current, next, size);

    const treatmentPath =
      corner.treatment === "Rounded" && size > 0
        ? `A ${size} ${size} 0 0 1 ${end.x} ${end.y}`
        : `L ${end.x} ${end.y}`;

    return `${command} ${start.x} ${start.y} ${treatmentPath}`;
  });

  return `${segments.join(" ")} Z`;
}