import type { Metadata } from "next"
import { Geist, Geist_Mono } from "next/font/google"
import { Suspense } from "react"
import { ArtworkViewer } from "@/components/explore/artwork-viewer"
import { SiteNav } from "@/components/nav/site-nav"
import { SavedProvider } from "@/components/saved/saved-provider"
import { ThemeProvider } from "@/components/theme-provider"
import { TooltipProvider } from "@/components/ui/tooltip"
import "./globals.css"

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
})

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
})

export const metadata: Metadata = {
  title: {
    default: "Entropy",
    template: "%s · Entropy",
  },
  description: "Play with chaos. Create with order. A procedural geometric art studio.",
}

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="flex min-h-svh flex-col bg-background text-foreground">
        <ThemeProvider>
          <TooltipProvider>
            <SavedProvider>
              <SiteNav />
              <div className="flex flex-1 flex-col">{children}</div>
              <Suspense fallback={null}>
                <ArtworkViewer />
              </Suspense>
            </SavedProvider>
          </TooltipProvider>
        </ThemeProvider>
      </body>
    </html>
  )
}
