"use client";

import { Moon, Sun } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useTheme } from "@/lib/theme-provider";
import { useToast } from "@/components/ui/toast";

export function IconThemeToggle() {
  const { theme, setTheme } = useTheme();
  const { addToast } = useToast();

  const toggleTheme = () => {
    const newTheme = theme === 'light' ? 'dark' : 'light';
    setTheme(newTheme);

    addToast({
      type: 'success',
      title: 'Theme Updated',
      description: `Switched to ${newTheme} mode`
    });
  };

  const isDark = theme === 'dark';

  return (
    <Button
      variant="ghost"
      size="icon"
      onClick={toggleTheme}
      className="hover:bg-transparent focus-visible:bg-transparent"
      style={{ width: '32px', height: '32px' }}
      aria-label={`Switch to ${isDark ? 'light' : 'dark'} theme`}
    >
      {isDark ? (
        <Sun style={{ width: '24px', height: '24px' }} />
      ) : (
        <Moon style={{ width: '24px', height: '24px' }} />
      )}
    </Button>
  );
}