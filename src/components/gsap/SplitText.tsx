"use client";

import { useRef, useEffect } from "react";
import { gsap } from "@/lib/gsap-utils";
import { splitTextIntoChars } from "@/lib/gsap-utils";

type SplitTextProps = {
  children: string;
  className?: string;
  delay?: number;
  stagger?: number;
  as?: "h1" | "h2" | "h3" | "p" | "span";
};

export default function SplitText({
  children,
  className = "",
  delay = 0,
  stagger = 0.03,
  as: Tag = "span",
}: SplitTextProps) {
  const textRef = useRef<HTMLElement>(null);

  useEffect(() => {
    if (!textRef.current) return;

    const chars = splitTextIntoChars(textRef.current);

    const ctx = gsap.context(() => {
      gsap.set(chars, { opacity: 0, y: 100, rotationX: -90 });

      gsap.to(chars, {
        opacity: 1,
        y: 0,
        rotationX: 0,
        duration: 1,
        stagger: stagger,
        ease: "power4.out",
        delay,
        scrollTrigger: {
          trigger: textRef.current,
          start: "top 90%",
          toggleActions: "play none none none",
        },
      });
    }, textRef);

    return () => ctx.revert();
  }, [children, delay, stagger]);

  return (
    <Tag ref={textRef as any} className={className}>
      {children}
    </Tag>
  );
}
