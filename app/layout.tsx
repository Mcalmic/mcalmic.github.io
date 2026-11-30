import type { Metadata } from "next";
import "./globals.css";
import Sidebar from "./sidebar"
import { fira } from '@/app/fonts'

const title = "Michael Zheng | Software Engineer & Game Developer";
const description = "Portfolio of Michael Zheng, a software engineer who builds games and websites. Writeups on Lyin' Jack (GCC Summer Jam Grand Prize), Trichromatomy, spotcheck.lol and Monkey Business.";

export const metadata: Metadata = {
  metadataBase: new URL("https://mcalmic.github.io"),
  // Project pages set their own title, which becomes "<title> | Michael Zheng"
  title: { default: title, template: "%s | Michael Zheng" },
  description,
  authors: [{ name: "Michael Zheng" }],
  openGraph: {
    type: "website",
    siteName: "Michael Zheng",
    url: "/",
    title,
    description,
    images: ["/images/lyinjack.png"],
  },
  twitter: {
    card: "summary_large_image",
    creator: "@themcalmic",
    title,
    description,
    images: ["/images/lyinjack.png"],
  },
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
