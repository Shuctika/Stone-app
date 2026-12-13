import type {
  CountertopDesign,
} from "../types/countertop";

export type DimensionField =
  | "width"
  | "depth"
  | "leftLeg"
  | "rightLeg";

export interface ResizeHandle {
  field: DimensionField;
  x: number;
  y: number;
  axis: "x" | "y";
}

export function getResizeHandles(
  design: CountertopDesign
): ResizeHandle[] {
  const {
    width,
    depth,
    shape,
    leftLeg,
    rightLeg,
  } = design;

  const handles: ResizeHandle[] = [
    {
      field: "width",
      x: width,
      y: depth / 2,
      axis: "x",
    },
    {
      field: "depth",
      x: width / 2,
      y: depth,
      axis: "y",
    },
  ];

  if (shape !== "Rectangle") {
    handles.push({
      field: "leftLeg",
      x: depth / 2,
      y: leftLeg ?? 84,
      axis: "y",
    });
  }

  if (shape === "UShape") {
    handles.push({
      field: "rightLeg",
      x: width - depth / 2,
      y: rightLeg ?? 72,
      axis: "y",
    });
  }

  return handles;
}