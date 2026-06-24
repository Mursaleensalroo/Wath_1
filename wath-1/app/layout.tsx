// app/layout.tsx
import "./globals.css";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Wath — find your path",
  description: "Career guidance for Indian students: find your next real step after 10th, 12th, or your degree.",
};

const Compass = () => (
  <svg className="glyph" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <circle cx="12" cy="12" r="10" stroke="#34389a" strokeWidth="1.6" />
    <path d="M15.5 8.5L11 11L8.5 15.5L13 13L15.5 8.5Z" fill="#ee9b2e" stroke="#ee9b2e" strokeWidth="1.2" strokeLinejoin="round" />
  </svg>
);

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link
          href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:wght@500;600;700&family=Plus+Jakarta+Sans:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500&display=swap"
          rel="stylesheet"
        />
      </head>
      <body>
        <div className="wrap">
          <header className="masthead">
            <div className="brand">
              <Compass />
              <span className="name">Wath<span>.</span></span>
            </div>
            <span className="who">career paths for Indian students</span>
          </header>
          {children}
          <footer>
            <span>Wath · “path” in Kashmiri</span>
            <span className="mono">curated map · live research · official sources</span>
          </footer>
        </div>
      </body>
    </html>
  );
}
