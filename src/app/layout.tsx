import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL("https://akshay-portfolio-five-omega.vercel.app"),
  title: "Akshay Jaiswal — Full-Stack Engineer & Creative Developer",
  description:
    "Interactive illustrated portfolio of Akshay Jaiswal — founder of Aakar Studio, building 3D web experiences, AI tools, and fast full-stack apps.",
  openGraph: {
    title: "Akshay Jaiswal — Full-Stack Engineer & Creative Developer",
    description:
      "Scroll-driven Skyfall portfolio & animated crowd footer by Akshay Jaiswal, Founder of Aakar Studio.",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "Akshay Jaiswal Portfolio",
      },
    ],
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Akshay Jaiswal — Full-Stack Engineer & Creative Developer",
    description:
      "Interactive 3D web experiences, AI tools, and fast full-stack products.",
    images: ["/og-image.png"],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="scroll-smooth">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap"
          rel="stylesheet"
        />
        <link rel="preload" as="image" href="/art/character-chair.png" />
        <link rel="preload" as="image" href="/art/clouds-day.png" />
      </head>
      <body className="font-sans antialiased">
        {children}
      </body>
    </html>
  );
}
