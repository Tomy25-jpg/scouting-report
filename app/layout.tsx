import type { ReactNode } from "react";
import "./globals.css";
import "./extra.css";

export const metadata = { title: "Scouting Report Builder" };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
