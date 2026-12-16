import type { Metadata, Viewport } from "next";
import { Plus_Jakarta_Sans, JetBrains_Mono } from "next/font/google";
import "./globals.css";

const plusJakarta = Plus_Jakarta_Sans({
  variable: "--font-plus-jakarta",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains-mono",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

export const metadata: Metadata = {
  metadataBase: new URL("https://rawatmotor-dusky.vercel.app"),
  title: "RawatMotor — Buku Servis Digital & Inspektor Anatomi Motor Indonesia",
  description:
    "Pantau jadwal ganti oli, rem, CVT, ban, dan pajak STNK untuk 80+ model motor Indonesia. Dilengkapi inspektor anatomi visual, Mode Bengkel, dan sertifikat rawat .PNG offline.",
  alternates: {
    canonical: "/",
  },
  applicationName: "RawatMotor",
  authors: [{ name: "mrfdl" }],
  verification: {
    google: "V72WEBvgsE72vxEI-qSNPVPgTMXHbUHPkOqnq03aTCY",
  },
  openGraph: {
    type: "website",
    locale: "id_ID",
    url: "https://rawatmotor-dusky.vercel.app",
    siteName: "RawatMotor",
    title: "RawatMotor — Buku Servis Digital & Inspektor Anatomi Motor Indonesia",
    description:
      "Pantau 42 suku cadang dengan pemicu ganda KM & bulan, rekomendasi oli JASO MB/MA2, pengingat kalender .ics, Mode Bengkel, dan ekspor .PNG offline.",
  },
  twitter: {
    card: "summary_large_image",
    title: "RawatMotor — Buku Servis Digital & Inspektor Anatomi Motor Indonesia",
    description:
      "Buku servis digital local-first & PWA offline untuk pengendara motor Indonesia. 80 model motor, 42 sparepart, dan sertifikat rawat .PNG.",
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#F5F4F0" },
    { media: "(prefers-color-scheme: dark)", color: "#111110" },
  ],
  width: "device-width",
  initialScale: 1,
};

const themeInitScript = `
(function() {
  try {
    var saved = localStorage.getItem('rawatmotor-theme');
    var prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
    if (saved === 'dark' || (!saved && prefersDark)) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  } catch (e) {}
})();
`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="id"
      suppressHydrationWarning
      className={`${plusJakarta.variable} ${jetbrainsMono.variable} h-full scroll-smooth`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body className="min-h-full bg-bg-main text-text-primary antialiased selection:bg-accent/20 selection:text-text-primary">
        {children}
      </body>
    </html>
  );
}
