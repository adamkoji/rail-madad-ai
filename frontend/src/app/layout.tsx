import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Rail Madad · Fast Onboard Help & Railway Support",
  description:
    "Trusted by passengers and railway control rooms for instant onboard assistance, cleanliness, and safety support.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="warm-wave-canvas min-h-screen antialiased selection:bg-[#FF5500]/15 selection:text-[#FF5500]">
        {children}
      </body>
    </html>
  );
}
