import type { Metadata } from "next";
import { Sora, Inter, IBM_Plex_Mono } from "next/font/google";
import "./globals.css";
import "./art-direction.css";

const sora = Sora({
  variable: "--font-display",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const inter = Inter({
  variable: "--font-body",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600"],
});

const ibmPlexMono = IBM_Plex_Mono({
  variable: "--font-mono",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
});

export const metadata: Metadata = {
  title: "Nikhil Biju — AI & Data Science Engineer",
  description: "Portfolio of Nikhil Biju, an AI & Data Science Engineer building intelligent systems with AI, machine learning and Generative AI.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${sora.variable} ${inter.variable} ${ibmPlexMono.variable}`}
    >
      <body className="font-sans bg-[#030807] text-[#F1F7F3] antialiased overflow-x-hidden selection:bg-[#00B86B]/40 selection:text-[#F1F7F3]">
        {children}
      </body>
    </html>
  );
}
