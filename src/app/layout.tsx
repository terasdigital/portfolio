import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import "./globals.css";
import Navbar from "@/components/navbar";
import SocialLinks from "@/components/SocialLinks";
import Wordmark from "@/components/Wordmark";
import { name } from "@/lib/site";
import { getTestimonials } from "@/lib/testimonials";

export const metadata: Metadata = {
  title: {
    default: name + " | Freelance Web Design & Development",
    template: "%s | " + name,
  },
  description: "Freelance web design and development by Adhitya Ramadhan Putra. Get a landing page, business website, or custom web app for your business.",
};

async function TestimonialsLink() {
  const testimonials = await getTestimonials();
  return testimonials.length ? <Link href="/#testimonials">Testimonials</Link> : null;
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>
        <a className="skip-link" href="#main">Skip to content</a>
        <Navbar>
          <Suspense fallback={null}><TestimonialsLink /></Suspense>
        </Navbar>
        {children}
        <footer className="site-footer">
          <div className="site-container footer-inner">
            <Wordmark />
            <p>© {new Date().getFullYear()} {name}</p>
            <SocialLinks />
          </div>
        </footer>
      </body>
    </html>
  );
}
