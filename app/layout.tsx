import type { Metadata } from "next";
import { Google_Sans_Flex } from "next/font/google";
import "./globals.css";

const sans = Google_Sans_Flex({
  subsets: ["latin"],
  weight: "variable",
  variable: "--font-google-sans",
  fallback: ["Google Sans", "system-ui", "sans-serif"],
});

export const metadata: Metadata = {
  title: "Daniel Jung",
  description: "ECE + Applied Physics student at Princeton. Finance + tech.",
  openGraph: {
    title: "Daniel Jung",
    description: "ECE + Applied Physics student at Princeton. Finance + tech.",
    type: "website",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    // the opening animation sets data-ready on <html> once the wheel has unfolded
    <html lang="en" className={sans.variable} suppressHydrationWarning>
      <body>
        <noscript>
          <style>{`.enter{opacity:1!important}.built{height:auto!important}.built>div{position:static!important}.fold{grid-template-rows:1fr!important;opacity:1!important}`}</style>
        </noscript>
        {children}
      </body>
    </html>
  );
}
