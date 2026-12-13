import type {
  CountertopDesign,
  SinkConfiguration,
} from "../types/countertop";

const CLEARANCE = 1.5;

export function isSinkInside(
  design: CountertopDesign,
  sink: SinkConfiguration
): boolean {
  const { x, y, width, depth } = sink;

  if (
    ![x, y, width, depth].every(Number.isFinite) ||
    width <= 0 ||
    depth <= 0
  ) {
    return false;
  }

  function fits(
    sectionX: number,
    sectionY: number,
    sectionWidth: number,
    sectionDepth: number
  ) {
    return (
      x - CLEARANCE >= sectionX &&
      y - CLEARANCE >= sectionY &&
      x + width + CLEARANCE <= sectionX + sectionWidth &&
      y + depth + CLEARANCE <= sectionY + sectionDepth
    );
  }

  const fitsTop = fits(
    0,
    0,
    design.width,
    design.depth
  );

  const fitsLeft =
    design.shape !== "Rectangle" &&
    fits(
      0,
      0,
      design.depth,
      design.leftLeg ?? 0
    );

  const fitsRight =
    design.shape === "UShape" &&
    fits(
      design.width - design.depth,
      0,
      design.depth,
      design.rightLeg ?? 0
    );

  return fitsTop || fitsLeft || fitsRight;
}

export function sinksOverlap(
  first: SinkConfiguration,
  second: SinkConfiguration
): boolean {
  return (
    first.x < second.x + second.width &&
    first.x + first.width > second.x &&
    first.y < second.y + second.depth &&
    first.y + first.depth > second.y
  );
}

export function isValidSink(
  design: CountertopDesign,
  sink: SinkConfiguration,
  excludedIndex = -1
): boolean {
  return (
    isSinkInside(design, sink) &&
    !design.sinks.some(
      (existing, index) =>
        index !== excludedIndex &&
        sinksOverlap(existing, sink)
    )
  );
}

export function createSink(
  design: CountertopDesign
): SinkConfiguration | null {
  const sink: SinkConfiguration = {
    type: "Undermount",
    x: CLEARANCE,
    y: CLEARANCE,
    width: 30,
    depth: 18,
  };

  const sections = [
    {
      x: 0,
      y: 0,
      width: design.width,
      depth: design.depth,
    },
  ];

  if (design.shape !== "Rectangle") {
    sections.push({
      x: 0,
      y: 0,
      width: design.depth,
      depth: design.leftLeg ?? 0,
    });
  }

  if (design.shape === "UShape") {
    sections.push({
      x: design.width - design.depth,
      y: 0,
      width: design.depth,
      depth: design.rightLeg ?? 0,
    });
  }

  for (const section of sections) {
    const candidate = {
      ...sink,
      x: section.x + (section.width - sink.width) / 2,
      y: section.y + (section.depth - sink.depth) / 2,
    };

    if (isValidSink(design, candidate)) {
      return candidate;
    }

    // Try positions immediately beside existing sinks.
    for (const existing of design.sinks) {
      const beside = {
        ...candidate,
        x: existing.x + existing.width + CLEARANCE,
      };

      if (isValidSink(design, beside)) {
        return beside;
      }

      const before = {
        ...candidate,
        x: existing.x - sink.width - CLEARANCE,
      };

      if (isValidSink(design, before)) {
        return before;
      }
    }
  }

  return null;
}