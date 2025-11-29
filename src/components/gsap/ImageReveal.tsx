"use client";

import { useRef, useEffect } from "react";
import Image from "next/image";
import { gsap, ScrollTrigger } from "@/lib/gsap-utils";

type ImageRevealProps = {
  src: string;
  alt: string;
  className?: string;
  sizes?: string;
  priority?: boolean;
  delay?: number;
};

export default function ImageReveal({
  src,
  alt,
  className = "",
  sizes,
  priority = false,
  delay = 0,
}: ImageRevealProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const overlayRef = useRef<HTMLDivElement>(null);
  const imageRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!containerRef.current || !overlayRef.current || !imageRef.current) return;

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: containerRef.current,
          start: "top 85%",
          toggleActions: "play none none none",
        },
        delay,
      });

      // Image scale in
      tl.from(imageRef.current, {
        scale: 1.3,
        duration: 1.6,
        ease: "power3.out",
      });

      // Overlay reveal
      tl.to(
        overlayRef.current,
        {
          scaleY: 0,
          transformOrigin: "bottom",
          duration: 1.2,
          ease: "power4.inOut",
        },
        "-=1.4"
      );
    }, containerRef);

    return () => ctx.revert();
  }, [delay]);

  return (
    <div
      ref={containerRef}
      className={`relative overflow-hidden ${className}`}
    >
      <div ref={imageRef} className="h-full w-full">
        <Image
          src={src}
          alt={alt}
          fill
          sizes={sizes}
          priority={priority}
          className="object-cover"
        />
      </div>
      <div
        ref={overlayRef}
        className="absolute inset-0 z-10 bg-black"
        style={{ transformOrigin: "top" }}
      />
    </div>
  );
}
