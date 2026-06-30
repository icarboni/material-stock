import type { ReactNode } from "react";
import { type ToastOptions, type TypeOptions, toast } from "react-toastify";

function getCurrentTheme() {
  return window.matchMedia("(prefers-color-scheme: dark)").matches
    ? "dark"
    : "light";
}

export interface Toast {
  message: string;
  type: TypeOptions;
  description?: string | undefined;
}

export function showToast(content: ReactNode, options?: ToastOptions) {
  toast(content, {
    ...(options || {}),
    theme: options?.theme || getCurrentTheme(),
  });
}
