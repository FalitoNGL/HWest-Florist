"use client";

import React, { useRef } from "react";
import { motion, useMotionTemplate, useMotionValue, useReducedMotion, useSpring } from "framer-motion";

const ROTATION_RANGE = 14;

/**
 * Kartu miring 3D + lapisan holo. Bekerja dengan mouse (desktop) dan
 * sentuhan (HP): saat jari digeser di atas kartu, kartu ikut miring.
 * Disesuaikan untuk latar terang (bayangan lembut, holo tipis).
 */
export const TiltCard = ({
    children,
    className,
    holo = true,
}: {
    children: React.ReactNode;
    className?: string;
    holo?: boolean;
}) => {
    const ref = useRef<HTMLDivElement>(null);
    const reduce = useReducedMotion();

    const x = useMotionValue(0);
    const y = useMotionValue(0);
    const xSpring = useSpring(x, { stiffness: 220, damping: 22 });
    const ySpring = useSpring(y, { stiffness: 220, damping: 22 });
    const transform = useMotionTemplate`perspective(900px) rotateX(${xSpring}deg) rotateY(${ySpring}deg)`;

    const handleMove = (clientX: number, clientY: number) => {
        if (!ref.current || reduce) return;
        const rect = ref.current.getBoundingClientRect();
        const px = (clientX - rect.left) / rect.width;
        const py = (clientY - rect.top) / rect.height;
        x.set((0.5 - py) * ROTATION_RANGE * 2);
        y.set((px - 0.5) * ROTATION_RANGE * 2);
    };

    const reset = () => {
        x.set(0);
        y.set(0);
    };

    return (
        <motion.div
            ref={ref}
            onMouseMove={(e) => handleMove(e.clientX, e.clientY)}
            onMouseLeave={reset}
            onTouchStart={(e) => handleMove(e.touches[0].clientX, e.touches[0].clientY)}
            onTouchMove={(e) => handleMove(e.touches[0].clientX, e.touches[0].clientY)}
            onTouchEnd={reset}
            style={{ transformStyle: "preserve-3d", transform }}
            className={className}
        >
            {children}
            {holo && (
                <div
                    aria-hidden
                    className="pointer-events-none absolute inset-0 z-10 rounded-card opacity-0 mix-blend-soft-light transition-opacity duration-300 group-hover:opacity-100"
                    style={{
                        background:
                            "linear-gradient(115deg, rgba(255,255,255,0.55) 0%, rgba(255,46,147,0.28) 38%, rgba(255,255,255,0.4) 55%, rgba(216,27,114,0.22) 80%, rgba(255,255,255,0.2) 100%)",
                    }}
                />
            )}
        </motion.div>
    );
};
