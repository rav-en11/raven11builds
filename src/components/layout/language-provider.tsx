"use client";

import { useEffect } from "react";
import { useSystemSettings } from "@/lib/system-settings";

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const { settings } = useSystemSettings();

  useEffect(() => {
    // Update the document language when settings change
    document.documentElement.lang = settings.language;
  }, [settings.language]);

  return <>{children}</>;
}