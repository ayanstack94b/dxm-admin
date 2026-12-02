import { Inter } from "next/font/google";
import "./globals.css";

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
  robots: {
    index: false,
    follow: false,
  },
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" data-theme="bloodbath">
      <body className={`${inter.variable} antialiased`}>{children}</body>
    </html>
  );
}
