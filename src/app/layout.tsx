import type { Metadata, Viewport } from "next";
import { Inter, Roboto_Mono } from "next/font/google";
import "./globals.css";
import { ToastProvider } from "@/components/ui/toast";
import { EnhancedErrorBoundaryWrapper } from "@/components/shared/enhanced-error-boundary";
import { SystemSettingsProvider } from "@/lib/system-settings";
import { LanguageProvider } from "@/components/layout/language-provider";
import { ThemeProvider } from "@/lib/theme-provider";

// ✅ Optimized font loading with Next.js
const inter = Inter({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-inter',
});

const robotoMono = Roboto_Mono({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-roboto-mono',
});

export const metadata: Metadata = {
  title: "Raven Books",
  description: "Manage your retail business with ease.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${inter.variable} ${robotoMono.variable}`} suppressHydrationWarning>
      <body className="font-inter antialiased">
        <EnhancedErrorBoundaryWrapper>
          <SystemSettingsProvider>
            <LanguageProvider>
              <ThemeProvider>
                <ToastProvider>
                  {children}
                </ToastProvider>
              </ThemeProvider>
            </LanguageProvider>
          </SystemSettingsProvider>
        </EnhancedErrorBoundaryWrapper>
      </body>
    </html>
  );
}