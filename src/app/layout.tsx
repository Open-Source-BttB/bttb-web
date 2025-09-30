import type { Metadata } from "next";
import { GeistMono } from "geist/font/mono";
import localFont from "next/font/local";
import "./globals.css";
import clsx from "clsx";
import { Providers } from "./providers";

const InterVariable = localFont({
  variable: "--font-inter",
  src: [
    { path: "./InterVariable.woff2", style: "normal" },
    { path: "./InterVariable-Italic.woff2", style: "italic" },
  ],
});
export const metadata: Metadata = {
  title: "bttb.ai - Spiritual Workouts",
  description: "Daily spiritual workouts and mindfulness exercises",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={clsx(
        GeistMono.variable,
        InterVariable.variable,
        "antialiased scrollbar-gutter-stable"
      )}
      suppressHydrationWarning
    >
      {/* <body className="flex min-h-full bg-white dark:bg-slate-900"> */}
      <body className="bg-blue-300 min-h-screen">
        <div className="isolate">
          {/* <div>{children}</div> */}
          <Providers>{children}</Providers>
        </div>
      </body>
    </html>
  );
}
