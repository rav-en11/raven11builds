"use client";

import * as React from "react";
import { Home, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

export interface BreadcrumbItem {
  label: string;
  href?: string;
  icon?: React.ComponentType<any>;
  current?: boolean;
  onClick?: (event?: React.MouseEvent) => void;
}

interface BreadcrumbProps {
  items: BreadcrumbItem[];
  className?: string;
}

export function Breadcrumb({ items, className }: BreadcrumbProps) {
  return (
    <nav className={cn("flex pl-3", className)} aria-label="Breadcrumb">
      <ol className="inline-flex items-center space-x-1 md:space-x-2 rtl:space-x-reverse">
        {items.map((item, index) => (
          <li key={index} className="inline-flex items-center">
            {index > 0 && (
              <ChevronRight className="rtl:rotate-180 w-4 h-4 text-gray-600 dark:text-gray-300 mx-1" />
            )}
            {item.href ? (
              <a
                href={item.href}
                onClick={item.onClick}
                className="inline-flex items-center text-sm font-medium text-gray-600 hover:text-blue-600 dark:text-gray-300 dark:hover:text-white"
              >
                {item.icon && (
                  <item.icon className="w-3 h-3 me-2.5" aria-hidden="true" />
                )}
                {item.label}
              </a>
            ) : (
              <span
                className={cn(
                  "ms-1 text-sm font-medium md:ms-2",
                  item.current
                    ? "text-gray-600 dark:text-gray-300"
                    : "text-gray-600 hover:text-blue-600 dark:text-gray-300 dark:hover:text-white"
                )}
              >
                {item.icon && (
                  <item.icon className="w-3 h-3 me-2.5" aria-hidden="true" />
                )}
                {item.label}
              </span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}
