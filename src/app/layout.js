import { Inter } from "next/font/google";
import "./globals.css";
import PWARegister from "@/components/PWARegister";
const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

export const metadata = {
  title: {
    default: "DXM India | Admin Portal",
    template: "%s | DXM Admin",
  },
  description: "DXM India administration and management portal.",
  applicationName: "DXM India Admin",
  manifest: "/manifest.webmanifest",
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "DXM Admin",
  },
  formatDetection: {
    telephone: false,
  },
  robots: {
    index: false,
    follow: false,
  },
};

export const viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#090909",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" data-theme="bloodbath">
      <body className={`${inter.variable} antialiased`}>
        <PWARegister />
        {children}
      </body>
    </html>
  );
}
