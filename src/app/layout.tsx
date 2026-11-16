import type { Metadata } from "next";
import { Cormorant_Garamond, EB_Garamond } from "next/font/google";
import { ImageKitProvider } from "@imagekit/next";
import { CAMPUS, CREST, IK_ENDPOINT, ikUrl } from "@/lib/ik";
import "./globals.css";

// Cormorant Garamond stands in for Perpetua (the original site's font, which is not freely licensed).
const display = Cormorant_Garamond({ variable: "--font-display", subsets: ["latin"], weight: ["500", "600", "700"] });
const body = EB_Garamond({ variable: "--font-body", subsets: ["latin"], style: ["normal", "italic"] });

export const metadata: Metadata = {
  title: "Victoria College · Class of 2019",
  description: "The Victoria College Class of 2019 yearbook. Spirit never dies.",
  icons: { icon: ikUrl(CREST, [{ width: 64, height: 64 }]) },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  const campus = `url(${ikUrl(CAMPUS)})`;
  return (
    <html lang="en" className={`${display.variable} ${body.variable}`}>
      <body style={{ "--campus": campus } as React.CSSProperties}>
        <ImageKitProvider urlEndpoint={IK_ENDPOINT}>{children}</ImageKitProvider>
      </body>
    </html>
  );
}
