import { type ClassValue, clsx } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

// Currency formatting
export function formatCurrency(amount: number, currency = "BDT"): string {
  const currencySymbols: Record<string, string> = {
    BDT: "৳",
    USD: "$",
    EUR: "€",
    GBP: "£",
    INR: "₹"
  };

  const symbol = currencySymbols[currency] || "৳";
  return `${symbol}${amount.toLocaleString()}`;
}

// Date formatting
export function formatDate(date: Date | string, format: "short" | "long" | "relative" = "short", timezone?: string): string {
  const dateObj = typeof date === "string" ? new Date(date) : date;

  if (format === "relative") {
    const now = new Date();
    const diffInMs = now.getTime() - dateObj.getTime();
    const diffInDays = Math.floor(diffInMs / (1000 * 60 * 60 * 24));

    if (diffInDays === 0) return "Today";
    if (diffInDays === 1) return "Yesterday";
    if (diffInDays < 7) return `${diffInDays} days ago`;
    if (diffInDays < 30) return `${Math.floor(diffInDays / 7)} weeks ago`;
    if (diffInDays < 365) return `${Math.floor(diffInDays / 30)} months ago`;
    return `${Math.floor(diffInDays / 365)} years ago`;
  }

  // Use timezone-aware formatting if timezone is provided
  const locale = timezone ? getLocaleFromTimezone(timezone) : "en-BD";

  return dateObj.toLocaleDateString(locale, {
    year: "numeric",
    month: format === "long" ? "long" : "short",
    day: "numeric",
    timeZone: timezone
  });
}

// Helper function to get locale from timezone
function getLocaleFromTimezone(timezone: string): string {
  const timezoneLocales: Record<string, string> = {
    "Asia/Dhaka": "en-BD",
    "Asia/Kolkata": "en-IN",
    "UTC": "en-GB",
    "America/New_York": "en-US",
    "Europe/London": "en-GB",
    "Australia/Sydney": "en-AU"
  };

  return timezoneLocales[timezone] || "en-US";
}

// Text truncation
export function truncateText(text: string, maxLength: number): string {
  if (text.length <= maxLength) return text;
  return text.slice(0, maxLength - 3) + "...";
}

// Status badge utilities
export function getStatusColor(status: string, type: "order" | "due" = "order"): string {
  if (type === "order") {
    switch (status.toLowerCase()) {
      case "delivered": return "!text-green-600";
      case "shipped": return "!text-emerald-600";
      case "processing": return "!text-amber-600";
      case "pending": return "!text-orange-600";
      case "cancelled": return "!text-red-600";
      default: return "!text-gray-600";
    }
  } else {
    switch (status.toLowerCase()) {
      case "paid": return "!text-green-600";
      case "overdue": return "!text-red-600";
      case "pending": return "!text-amber-600";
      default: return "!text-gray-600";
    }
  }
}

// Validation helpers
export function isValidEmail(email: string): boolean {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

export function isValidPhone(phone: string): boolean {
  const phoneRegex = /^[\+]?[0-9\s\-\(\)]{10,}$/;
  return phoneRegex.test(phone);
}