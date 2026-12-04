import { Spinner } from "../Spinner";
import s from "./button.module.scss";

interface ButtonProps {
  children: React.ReactNode;
  type?: "submit" | "button";
  disabled?: boolean;
  onClick?: () => void;
  loading?: boolean;
  loadingText?: string;
}

export function Button({
  children,
  type = "submit",
  disabled,
  onClick,
  loading = false,
  loadingText,
}: ButtonProps) {
  return (
    <button
      className={s.button}
      type={type}
      disabled={disabled || loading}
      aria-busy={loading}
      aria-disabled={disabled || loading}
      onClick={onClick}
    >
      {loading && <Spinner size={14} className={s.spinner} />}
      <span>{loading && loadingText ? loadingText : children}</span>
    </button>
  );
}
