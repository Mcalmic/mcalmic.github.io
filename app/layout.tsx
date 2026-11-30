import type { Metadata } from "next";
import "./globals.css";
import Sidebar from "./sidebar"
import { fira } from '@/app/fonts'

export const metadata: Metadata = {
  title: "Michael Zheng's Website",
  description: "A Personal Website",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${fira.className} antialiased`}
      >
        <div className="flex justify-center min-h-screen">
          <div className="flex flex-col md:flex-row max-w-7xl w-full md:gap-12 px-4 md:px-8">
            <Sidebar/>
            <div className="flex-1 min-w-0">
              {children}
            </div>
          </div>
        </div>
        {//<p className="absolute bottom-0 right-0 text-muted text-sm text-center">&copy; {new Date().getFullYear()} Michael Zheng. I guess this is copyrighted.</p>
        }
      </body>
    </html>
  );
}
