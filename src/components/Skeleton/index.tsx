import type { CSSProperties } from "react";
import s from "./Skeleton.module.scss";

export type SkeletonShape = "rect" | "circle" | "line";

interface SkeletonProps {
  width?: CSSProperties["width"];
  height?: CSSProperties["height"];
  shape?: SkeletonShape;
  className?: string;
}

export function Skeleton({ width = "100%", height = "1rem", shape = "rect", className = "" }: SkeletonProps) {
  return (
    <span
      className={`${s.skeleton} ${s[shape]} ${className}`}
      style={{ width, height }}
      aria-hidden="true"
    />
  );
}
