import Image from "next/image";

const GALLERY_IMAGES = [
    "/sementara/bunga-01.jpg",
    "/sementara/bunga-02.jpg",
    "/sementara/bunga-03.jpg",
    "/sementara/bunga-05.jpg",
    "/sementara/bunga-06.jpg",
    "/sementara/bunga-07.jpg",
    "/sementara/bunga-08.jpg",
    "/sementara/bunga-09.jpg",
    "/sementara/bunga-10.jpg",
    "/sementara/bunga-11.jpg",
    "/sementara/bunga-12.jpg",
];

/** Galeri berjalan (marquee) dengan foto contoh; berhenti saat hover, mati saat reduced motion. */
export function MarqueeGallery({ images = GALLERY_IMAGES }: { images?: string[] }) {
    const row = [...images, ...images];

    return (
        <section aria-label="Galeri foto berjalan" className="overflow-hidden bg-surface py-10 md:py-14">
            <div className="container-page mb-5 flex items-end justify-between gap-4">
                <div>
                    <p className="eyebrow">Galeri</p>
                    <h2 className="mt-1 text-2xl font-bold md:text-3xl">Sekilas rangkaian bunga</h2>
                </div>
                <span className="sample-badge bg-black/70">Foto contoh</span>
            </div>

            <div className="group relative w-full overflow-hidden">
                <div className="flex w-max gap-4 animate-marquee group-hover:[animation-play-state:paused]">
                    {row.map((src, index) => (
                        <div
                            key={`${src}-${index}`}
                            className="relative h-48 w-40 shrink-0 overflow-hidden rounded-card border border-line bg-white sm:h-60 sm:w-48"
                        >
                            <Image
                                src={src}
                                alt="Foto contoh rangkaian bunga"
                                fill
                                sizes="200px"
                                className="object-cover"
                            />
                        </div>
                    ))}
                </div>
            </div>
            <p className="container-page mt-4 text-sm text-subtle">
                Foto contoh untuk development, bukan karya HWest Florist.
            </p>
        </section>
    );
}
