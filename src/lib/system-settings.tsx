"use client";

import { createContext, useContext, useState, useEffect, ReactNode } from 'react';

export type SystemSettings = {
  currency: string;
  timezone: string;
  language: string;
};

type SystemSettingsContextType = {
  settings: SystemSettings;
  updateSettings: (newSettings: Partial<SystemSettings>) => void;
};

const defaultSettings: SystemSettings = {
  currency: 'BDT',
  timezone: 'Asia/Dhaka',
  language: 'en'
};

const SystemSettingsContext = createContext<SystemSettingsContextType | undefined>(undefined);

export function SystemSettingsProvider({ children }: { children: ReactNode }) {
  const [settings, setSettings] = useState<SystemSettings>(defaultSettings);

  // Load settings from localStorage on mount
  useEffect(() => {
    const savedSettings = localStorage.getItem('leaf-io-system-settings');
    if (savedSettings) {
      try {
        const parsed = JSON.parse(savedSettings);
        setSettings({ ...defaultSettings, ...parsed });
      } catch (error) {
        console.warn('Failed to parse saved system settings:', error);
      }
    }
  }, []);

  // Save settings to localStorage whenever they change
  useEffect(() => {
    localStorage.setItem('leaf-io-system-settings', JSON.stringify(settings));
  }, [settings]);

  const updateSettings = (newSettings: Partial<SystemSettings>) => {
    setSettings(prev => ({ ...prev, ...newSettings }));
  };

  return (
    <SystemSettingsContext.Provider value={{ settings, updateSettings }}>
      {children}
    </SystemSettingsContext.Provider>
  );
}

export function useSystemSettings() {
  const context = useContext(SystemSettingsContext);
  if (context === undefined) {
    throw new Error('useSystemSettings must be used within a SystemSettingsProvider');
  }
  return context;
}

// Currency formatting utilities
export function formatCurrency(amount: number, currency?: string): string {
  const currencySymbols: Record<string, string> = {
    BDT: '৳',
    USD: '$',
    EUR: '€',
    GBP: '£',
    INR: '₹'
  };

  const symbol = currencySymbols[currency || 'BDT'] || '৳';
  return `${symbol}${amount.toLocaleString()}`;
}

// Timezone-aware date formatting
export function formatDate(date: string | Date): string {
  const dateObj = typeof date === 'string' ? new Date(date) : date;

  // For now, just return a simple formatted date
  // In a real app, you'd use a library like date-fns-tz for proper timezone handling
  return dateObj.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric'
  });
}

// Language utilities
export const languageNames: Record<string, string> = {
  en: 'English',
  bn: 'বাংলা',
  hi: 'हिंदी',
  ur: 'اردو'
};

export function getLanguageName(code: string): string {
  return languageNames[code] || 'English';
}
