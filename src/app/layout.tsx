import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

export const metadata: Metadata = {
  title: "DrNotify — Smart Patient Management",
  description: "Scheduling intelligence for medical practices",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={inter.variable}>
      <body className={`min-h-screen antialiased text-gray-800 ${inter.variable} ${inter.className} font-sans`}>
        {children}
      </body>
    </html>
  );
}
