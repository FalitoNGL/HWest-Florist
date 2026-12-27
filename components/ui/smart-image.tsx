import Image from "next/image";
import { cn } from "@/lib/utils";

const ALLOWED_HOSTS = ["utfs.io", "images.unsplash.com", "placehold.co"];

function canOptimize(src: string): boolean {
    if (src.startsWith("/")) return true;
    if (src.startsWith("data:")) return false;
    try {
        const url = new URL(src);
        return ALLOWED_HOSTS.includes(url.hostname);
    } catch {
        return false;
    }
}

/**
 * Gambar yang aman untuk URL apa pun: memakai next/image untuk sumber yang
 * diizinkan (lokal, Unsplash, UploadThing, placehold) dan <img> biasa untuk
 * URL lain atau data URL (foto bukti lama).
 */
export function SmartImage({
    src,
    alt,
    className,
    fill = true,
    sizes,
    priority,
}: {
    src: string;
    alt: string;
    className?: string;
    fill?: boolean;
    sizes?: string;
    priority?: boolean;
}) {
    if (canOptimize(src)) {
        return (
            <Image
                src={src}
                alt={alt}
                fill={fill}
                sizes={sizes}
                priority={priority}
                className={cn(className)}
            />
        );
    }
    return (
        // eslint-disable-next-line @next/next/no-img-element
        <img
            src={src}
            alt={alt}
            loading={priority ? "eager" : "lazy"}
            className={cn(fill ? "absolute inset-0 h-full w-full object-cover" : undefined, className)}
        />
    );
}
