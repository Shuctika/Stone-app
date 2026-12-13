export type CountertopShape =
  | "Rectangle"
  | "LShape"
  | "UShape";

export const MATERIALS = ["Granite", "Quartz", "Marble"] as const;

export type Material = (typeof MATERIALS)[number];

export type EdgeProfile =
  | "Straight"
  | "Beveled"
  | "Bullnose"
  | "Ogee";

export type CornerTreatment =
  | "Square"
  | "Rounded"
  | "Clipped";

export type SinkType =
  | "DropIn"
  | "Undermount";

export interface Point2D {
  x: number;
  y: number;
}

export interface EdgeConfiguration {
  edgeIndex: number;
  profile: EdgeProfile;
  isWallFacing: boolean;
}

export interface CornerConfiguration {
  cornerIndex: number;
  treatment: CornerTreatment;
  size: number;
}

export interface SinkConfiguration {
  type: SinkType;
  x: number;
  y: number;
  width: number;
  depth: number;
}

export interface CountertopDesign {
  shape: CountertopShape;
  width: number;
  depth: number;
  leftLeg: number | null;
  rightLeg: number | null;
  edges: EdgeConfiguration[];
  corners: CornerConfiguration[];
  sinks: SinkConfiguration[];
}

export interface CountertopEdge {
  index: number;
  start: Point2D;
  end: Point2D;
  lengthInches: number;
  lengthFeet: number;
}

export interface GeometryResult {
  vertices: Point2D[];
  edges: CountertopEdge[];
  areaSquareInches: number;
  areaSquareFeet: number;
  perimeterInches: number;
  perimeterFeet: number;
}

export interface QuoteRequest {
  material: Material;
  design: CountertopDesign;
}

export interface QuoteLineItem {
  description: string;
  quantity: number;
  unit: string;
  unitPrice: number;
  amount: number;
}

export interface QuoteResponse {
  geometry: GeometryResult;
  items: QuoteLineItem[];
  currency: string;
  total: number;
}

export const createDefaultDesign =
  (): CountertopDesign => ({
    shape: "Rectangle",
    width: 120,
    depth: 24,
    leftLeg: null,
    rightLeg: null,
    edges: [],
    corners: [],
    sinks: [],
  });
