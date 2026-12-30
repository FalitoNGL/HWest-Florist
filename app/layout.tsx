import localFont from "next/font/local";
import type { Metadata, Viewport } from "next";
import "./globals.css";
import { SiteHeader } from "@/components/layout/site-header";
import { SiteFooter } from "@/components/layout/site-footer";
import { BottomNav } from "@/components/layout/bottom-nav";
import { FloatingWhatsapp } from "@/components/layout/floating-whatsapp";
import { ScrollProgress } from "@/components/ui/scroll-progress";
import { BackToTop } from "@/components/ui/back-to-top";
import { Toaster } from "@/components/ui/sonner";
import { getSettings } from "@/lib/settings";
import { SITE_URL } from "@/lib/constants";

// Font dipasang lokal di app/fonts agar build tidak bergantung jaringan Google Fonts.
const manrope = localFont({
    src: "./fonts/manrope-latin-var.woff2",
    weight: "400 800",
    variable: "--font-manrope",
    display: "swap",
});

const bodoniModa = localFont({
    src: [
        { path: "./fonts/bodonomoda/bodoni-moda-latin-400-normal.woff2", weight: "400" },
        { path: "./fonts/bodonomoda/bodoni-moda-latin-500-normal.woff2", weight: "500" },
        { path: "./fonts/bodonomoda/bodoni-moda-latin-600-normal.woff2", weight: "600" },
        { path: "./fonts/bodonomoda/bodoni-moda-latin-700-normal.woff2", weight: "700" },
        { path: "./fonts/bodonomoda/bodoni-moda-latin-800-normal.woff2", weight: "800" },
        { path: "./fonts/bodonomoda/bodoni-moda-latin-900-normal.woff2", weight: "900" },
    ],
    weight: "400 900",
    variable: "--font-bodoni",
    display: "swap",
});

export const metadata: Metadata = {
    metadataBase: new URL(SITE_URL),
    title: {
        default: "HWest Florist | Papan Bunga & Buket Bunga Sagulung, Batam",
        template: "%s | HWest Florist",
    },
    description:
        "HWest Florist, toko papan bunga dan buket di Sagulung, Batam. Pilih papan bunga, buket, atau dekorasi bunga, isi form, lalu lanjutkan pemesanan lewat WhatsApp.",
    keywords: ["toko papan bunga dan buket", "toko papan bunga batam", "papan bunga sagulung", "buket sagulung", "HWest Florist"],
    openGraph: {
        type: "website",
        locale: "id_ID",
        url: SITE_URL,
        siteName: "HWest Florist",
        title: "HWest Florist | Papan Bunga & Buket Bunga Sagulung, Batam",
        description:
            "Toko papan bunga dan buket di Sagulung, Batam. Papan bunga, buket, dan dekorasi bunga untuk berbagai acara. Pesan lewat website, konfirmasi lewat WhatsApp.",
        images: [
            {
                url: "/og-image.jpg",
                width: 1200,
                height: 630,
                alt: "HWest Florist, papan bunga dan buket di Sagulung, Batam",
            },
        ],
    },
    twitter: {
        card: "summary_large_image",
        title: "HWest Florist | Papan Bunga & Buket Bunga Sagulung, Batam",
        description:
            "Toko papan bunga dan buket di Sagulung, Batam. Papan bunga, buket, dan dekorasi bunga untuk berbagai acara. Pesan lewat website, konfirmasi lewat WhatsApp.",
        images: ["/og-image.jpg"],
    },
    manifest: "/manifest.json",
    // Ikon tab memakai file app/icon.png (konvensi Next.js) dan apple-icon.png;
    // rujukan ikon lama (icon-192/512, logo-icon) sudah dibuang.
};

export const viewport: Viewport = {
    themeColor: "#FBF1EF",
    width: "device-width",
    initialScale: 1,
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
    const settings = await getSettings();

    const jsonLd = {
        "@context": "https://schema.org",
        "@type": "Florist",
        name: settings.STORE_NAME,
        url: SITE_URL,
        telephone: `+${settings.WHATSAPP_NUMBER}`,
        address: {
            "@type": "PostalAddress",
            streetAddress: settings.STORE_ADDRESS,
            addressLocality: "Batam",
            addressRegion: "Kepulauan Riau",
            addressCountry: "ID",
        },
        geo: { "@type": "GeoCoordinates", latitude: 1.0368035989532196, longitude: 103.96205267482874 },
        description:
            "Toko papan bunga dan buket di Sagulung, Batam. Papan bunga, buket, dekorasi bunga, dan dekorasi acara.",
        openingHours: "Mo-Su 08:00-22:00",
        sameAs: [settings.INSTAGRAM_URL, settings.TIKTOK_URL, settings.FACEBOOK_URL].filter(Boolean),
    };

    return (
        <html lang="id">
            <body className={`${manrope.variable} ${bodoniModa.variable} font-sans`}>
                <ScrollProgress />
                <SiteHeader />
                <main className="min-h-[60vh]">{children}</main>
                <SiteFooter settings={settings} />
                <FloatingWhatsapp phone={settings.WHATSAPP_NUMBER} />
                <BackToTop />
                <BottomNav />
                <Toaster />
                <script
                    type="application/ld+json"
                    dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
                />
            </body>
        </html>
    );
}
