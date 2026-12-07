"use client"

import Link from "next/link"
import { Menu, Moon, Sun } from "lucide-react"
import { useTheme } from "next-themes"
import { useSyncExternalStore } from "react"
import { Button } from "@/components/ui/button"
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet"

const links = [
  { href: "/explore", label: "Explore" },
  { href: "/collections", label: "Collections" },
  { href: "/saved", label: "Saved" },
  { href: "/evolve", label: "Evolve" },
  { href: "/learn", label: "Learn" },
  { href: "/studio", label: "Studio" },
]

function subscribeToNothing() {
  return () => {}
}

function ThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme()
  const ready = useSyncExternalStore(subscribeToNothing, () => true, () => false)
  const dark = ready && resolvedTheme === "dark"

  return (
    <Button
      type="button"
      variant="ghost"
      size="icon"
      className="max-sm:size-10"
      aria-label={dark ? "Switch to light mode" : "Switch to dark mode"}
      onClick={() => setTheme(dark ? "light" : "dark")}
    >
      {dark ? <Sun /> : <Moon />}
    </Button>
  )
}

export function SiteNav() {
  return (
    <header className="sticky top-0 z-30 h-14 shrink-0 border-b border-border bg-background/85 backdrop-blur-md">
      <div className="mx-auto flex h-full w-full max-w-[1600px] items-center justify-between gap-2 px-4 sm:px-5">
        <Link href="/" className="text-[15px] font-semibold tracking-tight">
          Entropy
        </Link>
        <div className="flex items-center gap-1">
          <nav className="hidden items-center gap-1 sm:flex">
            {links.map((link) => (
              <Button key={link.href} variant="ghost" asChild>
                <Link href={link.href}>{link.label}</Link>
              </Button>
            ))}
          </nav>
          <ThemeToggle />
          <Sheet>
            <SheetTrigger asChild>
              <Button type="button" variant="ghost" size="icon" className="size-10 sm:hidden" aria-label="Menu">
                <Menu />
              </Button>
            </SheetTrigger>
            <SheetContent side="right" className="w-[min(100%,18rem)] data-[side=right]:w-[min(100%,18rem)]">
              <SheetHeader>
                <SheetTitle>Entropy</SheetTitle>
              </SheetHeader>
              <nav className="flex flex-col gap-1 px-2">
                {links.map((link) => (
                  <SheetClose key={link.href} asChild>
                    <Link href={link.href} className="rounded-lg px-3 py-3 text-base hover:bg-muted">
                      {link.label}
                    </Link>
                  </SheetClose>
                ))}
              </nav>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  )
}
