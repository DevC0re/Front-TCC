import s from "./Spinner.module.scss";

interface SpinnerProps {
  size?: number;
  className?: string;
  label?: string;
}

export function Spinner({ size = 16, className = "", label }: SpinnerProps) {
  return (
    <span
      className={`${s.spinner} ${className}`}
      style={{ width: size, height: size }}
      aria-hidden="true"
      aria-label={label}
    />
  );
}
