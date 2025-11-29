"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";

type MagneticButtonProps = {
  href?: string;
  children: React.ReactNode;
  className?: string;
  strength?: number;
  onClick?: () => void;
};

export default function MagneticButton({
  href,
  children,
  className = "",
  strength = 0.4,
  onClick,
}: MagneticButtonProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [position, setPosition] = useState({ x: 0, y: 0 });

  const handleMouseMove = (e: React.MouseEvent) => {
    const { clientX, clientY } = e;
    const { height, width, left, top } = ref.current!.getBoundingClientRect();
    const middleX = clientX - (left + width / 2);
    const middleY = clientY - (top + height / 2);

    setPosition({ x: middleX * strength, y: middleY * strength });
  };

  const reset = () => {
    setPosition({ x: 0, y: 0 });
  };

  const { x, y } = position;

  // The inner content that moves
  const innerContent = (
    <motion.div
      ref={ref}
      className="relative inline-block"
      onMouseMove={handleMouseMove}
      onMouseLeave={reset}
      animate={{ x, y }}
      transition={{ type: "spring", stiffness: 150, damping: 15, mass: 0.1 }}
    >
      {children}
    </motion.div>
  );

  if (href) {
    return (
      <Link href={href} className={`inline-block ${className}`}>
        {innerContent}
      </Link>
    );
  }

  return (
    <div onClick={onClick} className={`inline-block ${className}`}>
      {innerContent}
    </div>
  );
}
