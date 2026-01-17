import { useEffect, useRef, useState } from "react";

interface UseBlockVirtualizationOptions {
  enabled?: boolean;
  rootMargin?: string;
  threshold?: number;
}

export function useBlockVirtualization(options: UseBlockVirtualizationOptions = {}) {
  const { enabled = true, rootMargin = "200px", threshold = 0.1 } = options;
  const [isVisible, setIsVisible] = useState(!enabled);
  const [hasBeenVisible, setHasBeenVisible] = useState(!enabled);
  const elementRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!enabled || !elementRef.current) {
      return;
    }

    const element = elementRef.current;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setIsVisible(true);
            setHasBeenVisible(true);
          } else if (!hasBeenVisible) {
            setIsVisible(false);
          }
        });
      },
      {
        rootMargin,
        threshold,
      }
    );

    observer.observe(element);

    return () => {
      observer.disconnect();
    };
  }, [enabled, rootMargin, threshold, hasBeenVisible]);

  return {
    elementRef,
    isVisible: isVisible || hasBeenVisible,
    setElementRef: (ref: HTMLElement | null) => {
      elementRef.current = ref;
    },
  };
}
