import type { Metadata, Viewport } from "next";
import { Archivo, Sora } from "next/font/google";
import Script from "next/script";
import "./globals.css";
import { GoatCounter } from "@/components/analytics/GoatCounter";
import { cn } from "@/lib/utils";
import {
  GOATCOUNTER_CODE,
  SITE_DESCRIPTION,
  SITE_LOCALE,
  SITE_NAME,
  SITE_ORG,
  SITE_URL,
} from "@/lib/site";

// Polices du site SOS Serpents, tortues, grenouilles : Sora pour les titres,
// Archivo pour le texte.
const sora = Sora({
  variable: "--font-sora",
  subsets: ["latin"],
  display: "swap",
});

const archivo = Archivo({
  variable: "--font-archivo",
  subsets: ["latin"],
  display: "swap",
});

const DEFAULT_TITLE = `${SITE_NAME} | Trouver une structure près de chez vous`;

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: DEFAULT_TITLE,
    template: `%s | ${SITE_NAME}`,
  },
  description: SITE_DESCRIPTION,
  applicationName: SITE_NAME,
  authors: [{ name: SITE_ORG, url: "https://lashf.org" }],
  openGraph: {
    type: "website",
    locale: SITE_LOCALE,
    url: SITE_URL,
    siteName: SITE_NAME,
    title: DEFAULT_TITLE,
    description: SITE_DESCRIPTION,
  },
  twitter: {
    card: "summary_large_image",
    title: DEFAULT_TITLE,
    description: SITE_DESCRIPTION,
  },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#708957",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="fr"
      className={cn("h-full antialiased", sora.variable, archivo.variable)}
    >
      <head>
        <link rel="preconnect" href="https://tiles.openfreemap.org" />
      </head>
      <body className="h-full font-sans" suppressHydrationWarning>
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:absolute focus:left-3 focus:top-3 focus:z-50 focus:rounded-md focus:bg-sos-olive focus:px-3 focus:py-2 focus:text-sm focus:font-medium focus:text-white focus:shadow-md"
        >
          Aller au contenu principal
        </a>
        {children}
        {GOATCOUNTER_CODE && <GoatCounter code={GOATCOUNTER_CODE} />}
        {/* Les liens d'invitation Netlify Identity arrivent sur la page
            d'accueil : le widget les traite puis renvoie vers l'admin. */}
        <Script
          src="https://identity.netlify.com/v1/netlify-identity-widget.js"
          strategy="afterInteractive"
        />
        <Script id="netlify-identity-redirect" strategy="afterInteractive">
          {`
            if (window.netlifyIdentity) {
              window.netlifyIdentity.on('init', function (user) {
                if (!user) {
                  window.netlifyIdentity.on('login', function () {
                    document.location.href = '/admin/';
                  });
                }
              });
            }
          `}
        </Script>
      </body>
    </html>
  );
}
