"use client";

import { useRef, useState, type ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X } from "react-feather";
import Wordmark from "./Wordmark";

const links = [
  { href: "/#services", label: "Services" },
  { href: "/#projects", label: "Work" },
];

export default function Navbar({ children }: { children?: ReactNode }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const toggle = useRef<HTMLButtonElement>(null);

  function closeMenu() {
    setOpen(false);
  }

  return (
    <header className="site-header" onKeyDown={(event) => {
      if (open && event.key === "Escape") {
        closeMenu();
        toggle.current?.focus();
      }
    }}>
      <div className="site-container header-inner">
        <Wordmark onClick={closeMenu} />
        <button
          ref={toggle}
          className="nav-toggle"
          type="button"
          aria-label={open ? "Close menu" : "Open menu"}
          aria-expanded={open}
          aria-controls="site-navigation"
          onClick={() => setOpen(!open)}
        >
          {open ? <X size={22} aria-hidden="true" /> : <Menu size={22} aria-hidden="true" />}
        </button>
        <nav id="site-navigation" className="site-navigation" aria-label="Main navigation" data-open={open}
          onClick={(event) => {
            if (event.target instanceof Element && event.target.closest("a")) closeMenu();
          }}>
          {links.map(({ href, label }) => (
            <Link key={href} href={href}
              aria-current={label === "Work" && pathname === "/projects" ? "true" : undefined}>
              {label}
            </Link>
          ))}
          {children}
          <Link className="button button-primary nav-contact" href="/#contact">
            Discuss a Project
          </Link>
        </nav>
      </div>
    </header>
  );
}
