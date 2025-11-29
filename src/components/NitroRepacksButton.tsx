"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { motion } from "framer-motion";

export default function NitroRepacksButton() {
  const [isHovered, setIsHovered] = useState(false);

  // Criar partículas de faíscas aleatórias
  const sparks = Array.from({ length: 12 }, (_, i) => ({
    id: i,
    delay: Math.random() * 0.3,
    duration: 0.4 + Math.random() * 0.3,
    angle: (i * 30) + Math.random() * 20,
    distance: 40 + Math.random() * 30,
  }));

  return (
    <Link href="/nitro-repacks">
      <motion.div
        className="fixed bottom-8 right-8 z-50 cursor-pointer"
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
      >
        {/* Container do botão */}
        <div className="relative">
          {/* Faíscas animadas */}
          {isHovered && sparks.map((spark) => (
            <motion.div
              key={spark.id}
              className="absolute left-1/2 top-1/2 h-1 w-1 rounded-full bg-purple-400"
              initial={{
                opacity: 0,
                scale: 0,
                x: 0,
                y: 0,
              }}
              animate={{
                opacity: [0, 1, 0.8, 0],
                scale: [0, 1.5, 1, 0],
                x: Math.cos((spark.angle * Math.PI) / 180) * spark.distance,
                y: Math.sin((spark.angle * Math.PI) / 180) * spark.distance,
              }}
              transition={{
                duration: spark.duration,
                delay: spark.delay,
                repeat: Infinity,
                ease: "easeOut",
              }}
              style={{
                boxShadow: "0 0 8px 2px rgba(168, 85, 247, 0.8)",
              }}
            />
          ))}

          {/* Brilho roxo de fundo */}
          <motion.div
            className="absolute inset-0 rounded-full bg-purple-600/20 blur-xl"
            animate={isHovered ? {
              scale: [1, 1.3, 1.2],
              opacity: [0.3, 0.6, 0.5],
            } : {
              scale: 1,
              opacity: 0,
            }}
            transition={{
              duration: 0.3,
            }}
          />

          {/* Círculo externo com borda animada */}
          <motion.div
            className="relative overflow-hidden rounded-full border-2 shadow-2xl"
            style={{
              borderColor: isHovered ? "#a855f7" : "#ffffff",
              boxShadow: isHovered
                ? "0 0 30px rgba(168, 85, 247, 0.6), 0 0 60px rgba(168, 85, 247, 0.3)"
                : "0 0 20px rgba(255, 255, 255, 0.3)",
            }}
            transition={{ duration: 0.3 }}
          >
            {/* Gradiente roxo animado de fundo */}
            <motion.div
              className="absolute inset-0 bg-gradient-to-br from-purple-600 via-purple-700 to-purple-900"
              animate={isHovered ? {
                opacity: 1,
              } : {
                opacity: 0,
              }}
              transition={{ duration: 0.3 }}
            />

            {/* Efeito de energia pulsante */}
            {isHovered && (
              <motion.div
                className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent"
                animate={{
                  x: ["-100%", "200%"],
                }}
                transition={{
                  duration: 0.8,
                  repeat: Infinity,
                  ease: "linear",
                }}
              />
            )}

            {/* Container do conteúdo */}
            <div className="relative flex h-24 w-24 items-center justify-center rounded-full bg-black p-3">
              {/* Logo */}
              <div className="relative h-full w-full">
                <Image
                  src="/images/logo_nitro.jpg"
                  alt="Nitro Repacks"
                  fill
                  className="rounded-full object-cover"
                  style={{
                    filter: isHovered
                      ? "brightness(1.2) saturate(1.3) drop-shadow(0 0 10px rgba(168, 85, 247, 0.8))"
                      : "brightness(1) saturate(1)",
                  }}
                />
              </div>

              {/* Anel de energia interno */}
              {isHovered && (
                <motion.div
                  className="absolute inset-0 rounded-full border-2 border-purple-400"
                  animate={{
                    scale: [0.8, 1.1, 0.8],
                    opacity: [0.8, 0, 0.8],
                  }}
                  transition={{
                    duration: 1.5,
                    repeat: Infinity,
                    ease: "easeInOut",
                  }}
                />
              )}
            </div>
          </motion.div>

          {/* Texto abaixo do botão */}
          <motion.div
            className="mt-2 text-center"
            animate={isHovered ? {
              scale: 1.05,
            } : {
              scale: 1,
            }}
          >
            <span
              className="text-xs font-bold uppercase tracking-[0.2em]"
              style={{
                color: isHovered ? "#a855f7" : "#ffffff",
                textShadow: isHovered
                  ? "0 0 10px rgba(168, 85, 247, 0.8), 0 0 20px rgba(168, 85, 247, 0.4)"
                  : "0 0 10px rgba(255, 255, 255, 0.3)",
                transition: "all 0.3s ease",
              }}
            >
              NITRO
            </span>
          </motion.div>
        </div>
      </motion.div>
    </Link>
  );
}
