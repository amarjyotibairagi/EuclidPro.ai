import { useState, useRef, useEffect, useCallback } from "react";
import { Toast } from "../types/navigation";

let toastIdCounter = 0;
const generateToastId = (): string => {
  toastIdCounter += 1;
  return String(toastIdCounter);
};

export function useToastQueue() {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const toastTimeoutsRef = useRef<Record<string, ReturnType<typeof setTimeout>>>({});

  const dismissToast = useCallback((id: string) => {
    const timeoutId = toastTimeoutsRef.current[id];
    if (timeoutId) {
      clearTimeout(timeoutId);
      delete toastTimeoutsRef.current[id];
    }
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const showToast = useCallback((type: "success" | "warning" | "error" | "info", message: string) => {
    const id = generateToastId();
    setToasts((prev) => [...prev, { id, type, message }]);
    toastTimeoutsRef.current[id] = setTimeout(() => {
      dismissToast(id);
    }, 4000);
  }, [dismissToast]);

  useEffect(() => {
    const timeouts = toastTimeoutsRef.current;
    return () => {
      Object.values(timeouts).forEach((timeoutId) => clearTimeout(timeoutId));
    };
  }, []);

  return {
    toasts,
    showToast,
    dismissToast
  };
}
