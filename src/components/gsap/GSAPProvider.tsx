"use client";

import { useEffect } from "react";
import { ReactLenis } from "lenis/react";
import { gsap, ScrollTrigger } from "@/lib/gsap-utils";

type GSAPProviderProps = {
  children: React.ReactNode;
};

export default function GSAPProvider({ children }: GSAPProviderProps) {
  useEffect(() => {
    // Configure GSAP defaults
    gsap.defaults({
      ease: "power3.out",
      duration: 1,
    });

    // Sync ScrollTrigger with RAF
    gsap.ticker.add(() => {
      ScrollTrigger.update();
    });

    gsap.ticker.lagSmoothing(0);

    return () => {
      ScrollTrigger.getAll().forEach((trigger) => trigger.kill());
    };
  }, []);

  return (
    <ReactLenis
      root
      options={{
        duration: 1.2,
        easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        orientation: "vertical",
        gestureOrientation: "vertical",
        smoothWheel: true,
        wheelMultiplier: 1,
        touchMultiplier: 2,
      }}
    >
      {children}
    </ReactLenis>
  );
}
