import type { Metadata } from "next";
import { Instrument_Sans } from "next/font/google";
import { SiteHeader } from "@/components/site-header";
import { messages } from "@/lib/messages";
import "./globals.css";

const instrumentSans = Instrument_Sans({
  variable: "--font-instrument-sans",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: { default: messages.appName, template: `%s | ${messages.appName}` },
  description: messages.appDescription,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${instrumentSans.variable} antialiased`}>
      <body className="font-sans">
        <SiteHeader />
        {children}
      </body>
    </html>
  );
}
