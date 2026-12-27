"use client";

import Image, { ImageProps } from "next/image";
import { useState } from "react";
import { cn } from "@/lib/utils";

interface BlurImageProps extends Omit<ImageProps, "onLoad"> {
    containerClassName?: string;
}

/** Animasi blur loading: gambar pecah/blur lalu tajam saat selesai dimuat. */
export function BlurImage({ className, containerClassName, alt, fill, ...props }: BlurImageProps) {
    const [isLoading, setIsLoading] = useState(true);

    return (
        <div
            className={cn(
                fill ? "absolute inset-0 overflow-hidden bg-surface" : "relative overflow-hidden bg-surface",
                containerClassName
            )}
        >
            <Image
                className={cn(
                    "duration-700 ease-out",
                    isLoading ? "scale-110 blur-lg grayscale" : "scale-100 blur-0 grayscale-0",
                    className
                )}
                alt={alt}
                fill={fill}
                onLoad={() => setIsLoading(false)}
                {...props}
            />
        </div>
    );
}
