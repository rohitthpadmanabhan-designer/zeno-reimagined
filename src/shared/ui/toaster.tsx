import type * as React from "react";
import { ToastProvider, toastManager } from "@/src/shared/ui/coss/toast";

interface ToastOptions {
  id?: string;
  title?: React.ReactNode;
  description?: React.ReactNode;
  type?: "loading" | "info" | "error" | "warning" | "success" | string;
  duration?: number;
  closable?: boolean;
  action?: {
    label: string;
    onClick: () => void;
  };
}

const activeToastIds = new Set<string>();

function toAddOptions(options: ToastOptions) {
  return {
    id: options.id,
    title: options.title,
    description: options.description,
    type: options.type,
    timeout:
      options.duration === Infinity
        ? 0
        : options.duration !== undefined
          ? options.duration
          : undefined,
    actionProps: options.action
      ? {
          children: options.action.label,
          onClick: options.action.onClick,
        }
      : undefined,
  };
}

export const toaster = {
  create(options: ToastOptions): string {
    const id = toastManager.add({
      ...toAddOptions(options),
      onClose: () => {
        activeToastIds.delete(id);
      },
    });
    activeToastIds.add(id);
    return id;
  },
  update(id: string, options: ToastOptions): void {
    toastManager.update(id, toAddOptions(options));
  },
  dismiss(id?: string): void {
    if (id) {
      activeToastIds.delete(id);
      toastManager.close(id);
    } else {
      for (const activeId of activeToastIds) {
        toastManager.close(activeId);
      }
      activeToastIds.clear();
    }
  },
  isVisible(id: string): boolean {
    return activeToastIds.has(id);
  },
};

export const Toaster = () => {
  return <ToastProvider position="bottom-right">{null}</ToastProvider>;
};
