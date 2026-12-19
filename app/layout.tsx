import "./globals.css";
import type { Metadata } from "next";
import { GeistMono } from "geist/font/mono";

const title = "Domenico Valentino";
const description =
  "I build machines for pathology labs, firmware for DJ gear and anything else that sounds hard or cool. Computer engineering at McGill, Montréal.";

export const metadata: Metadata = {
  metadataBase: new URL("https://domidev.net"),
  alternates: { canonical: "/" },
  title,
  description,
  openGraph: {
    title,
    description,
    url: "/",
    type: "website",
    images: [
      { url: "/social-preview.png", width: 1200, height: 630, alt: title },
    ],
  },
  twitter: { card: "summary_large_image", title, description },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={GeistMono.className}>
      <body>{children}</body>
    </html>
  );
}
