import type { Metadata } from "next";
import { Manrope, Outfit } from "next/font/google";
import "./globals.css";
import { Analytics } from "@vercel/analytics/next";
import Script from "next/script";
import Footer from "@/components/layout/Footer";
import Navbar from "@/components/layout/Navbar";
import SmoothScroll from "@/components/layout/SmoothScroll";
import Subscribe from "@/components/layout/Subscribe";
import TransitionProvider from "@/components/transition/TransitionProvider";

import { SITE_URL } from "@/utils/site";

const manrope = Manrope({
  variable: "--font-body",
  subsets: ["latin"],
});

const outfit = Outfit({
  variable: "--font-outfit",
  subsets: ["latin"],
});

const siteUrl = SITE_URL;

const structuredData = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Person",
      "@id": `${siteUrl}/#person`,
      name: "Noufal Rahman",
      url: siteUrl,
      jobTitle: "Full Stack Developer",
      worksFor: {
        "@type": "Organization",
        name: "Zoho Corporation",
      },
      sameAs: [
        "https://github.com/iamnoufal",
        "https://linkedin.com/in/iamnoufal",
        "https://instagram.com/_iam_noufal",
      ],
    },
    {
      "@type": "WebSite",
      "@id": `${siteUrl}/#website`,
      name: "Noufal Rahman",
      url: siteUrl,
      publisher: { "@id": `${siteUrl}/#person` },
    },
  ],
};

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Noufal Rahman — Full Stack Developer & Creative Thinker",
    template: "%s | Noufal Rahman",
  },
  description:
    "Full Stack Developer & Creative Thinker. Building stuff that matters at Zoho Corporation.",
  keywords: [
    "Noufal Rahman",
    "Full Stack Developer",
    "Software Engineer",
    "React",
    "Next.js",
    "TypeScript",
    "Web Developer",
    "Zoho",
    "IIT Madras",
    "GCT Coimbatore",
  ],
  authors: [{ name: "Noufal Rahman", url: siteUrl }],
  creator: "Noufal Rahman",
  openGraph: {
    type: "website",
    locale: "en_US",
    url: siteUrl,
    siteName: "Noufal Rahman",
    title: "Noufal Rahman — Full Stack Developer & Creative Thinker",
    description:
      "Full Stack Developer & Creative Thinker. Building stuff that matters with React, Next.js, and TypeScript.",
    images: [
      {
        url: "/opengraph-image",
        width: 1200,
        height: 630,
        alt: "Noufal Rahman website preview",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Noufal Rahman — Full Stack Developer & Creative Thinker",
    description:
      "Full Stack Developer & Creative Thinker. Building stuff that matters with React, Next.js, and TypeScript.",
    images: ["/opengraph-image"],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="scroll-smooth">
      <body
        className={`${manrope.variable} ${outfit.variable} antialiased min-h-screen flex flex-col font-sans`}
      >
        <SmoothScroll>
          <TransitionProvider>
            <Navbar />
            <main className="grow flex flex-col">{children}</main>
            <Script
              src={`https://www.googletagmanager.com/gtag/js?id=${process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID}`}
            />
            <Script id="google-analytics">
              {`
                window.dataLayer = window.dataLayer || [];
                function gtag(){dataLayer.push(arguments);}
                gtag('js', new Date());
                gtag('config', '${process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID}');
              `}
            </Script>
            <Subscribe />
            <Footer />
          </TransitionProvider>
        </SmoothScroll>
        <Analytics />
        <script
          type="application/ld+json"
          // biome-ignore lint/security/noDangerouslySetInnerHtml: Safe serialized JSON-LD structured data
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(structuredData).replace(/</g, "\\u003c"),
          }}
        />
      </body>
    </html>
  );
}
