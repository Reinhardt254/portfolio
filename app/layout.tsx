import Navbar from "@/components/navbar";
import "./globals.css";
import type { Metadata } from "next";
import { Inter } from "next/font/google";
import { Teko } from "next/font/google";
import { Analytics } from "@vercel/analytics/react";
import Footer from "@/components/footer";

// Runs before first paint so light mode never flashes when dark is default.
const themeScript = `(function(){try{var d=document.documentElement;var t=localStorage.getItem("theme");if(t!=="light"&&t!=="dark"){t="dark";localStorage.setItem("theme","dark");}if(t==="light"){d.classList.remove("dark");d.style.colorScheme="light";}else{d.classList.add("dark");d.style.colorScheme="dark";}}catch(e){document.documentElement.classList.add("dark");document.documentElement.style.colorScheme="dark";}})();`;

const inter = Inter({ subsets: ["latin"] });
const headingsFont = Teko({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

export const metadata: Metadata = {
  title: "Reinhardt Lagat | Software engineer",
  description:
    "An experinced Software Engineer, Software developer, web developer based in Nairobi Kenya",
  icons: {
    icon: "/logo/logo.png",
    apple: "/logo/logo.png",
  },
  keywords: [
    "kipchirchir",
    "Reinhardt Kipchirchir",
    "Reinhardt",
    "Reinhardt Lagat",
    "Reinhardt kipchirchir lagat",
    "Lagat",
    "software engineer",
    "web developer",
    "portfolio",
    "fullstack developer",
    "software developer",
  ],
  alternates: {
    canonical: "https://reinhardtdev.com/",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className={`${headingsFont.className} ${inter.className}`}>
        <div className="bg-background text-foreground min-h-screen flex flex-col justify-between items-center h-full w-full">
          <div className="site-chrome-nav z-50 sticky top-0 w-full flex justify-center items-center bg-background border-b border-border">
            <div className="navbar">
              <Navbar />
            </div>
          </div>
          {children}
          <div className="footer site-chrome-footer">
            <Footer />
          </div>
        </div>
        <Analytics />
      </body>
    </html>
  );
}
