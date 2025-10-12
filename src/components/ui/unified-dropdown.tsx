"use client";

import * as React from "react";
import { ChevronDown, Check } from "lucide-react";
import { cn } from "@/lib/utils";

interface DropdownOption {
  value: string;
  label: string;
  description?: string;
  icon?: React.ReactNode;
  disabled?: boolean;
}

interface EnhancedDropdownProps {
  options: DropdownOption[];
  value?: string;
  onChange?: (value: string) => void;
  placeholder?: string;
  className?: string;
  disabled?: boolean;
}

export function EnhancedDropdown({
  options,
  value,
  onChange,
  placeholder = "Select option...",
  className,
  disabled = false,
}: EnhancedDropdownProps) {
  const [isOpen, setIsOpen] = React.useState(false);
  const dropdownRef = React.useRef<HTMLDivElement>(null);
  const buttonRef = React.useRef<HTMLButtonElement>(null);

  // Close dropdown when clicking outside
  React.useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Handle keyboard navigation
  const handleKeyDown = React.useCallback((event: React.KeyboardEvent) => {
    switch (event.key) {
      case 'ArrowDown':
      case 'ArrowUp':
        event.preventDefault();
        if (!isOpen) {
          setIsOpen(true);
        }
        break;
      case 'Enter':
      case ' ':
        event.preventDefault();
        setIsOpen(!isOpen);
        break;
      case 'Escape':
        setIsOpen(false);
        buttonRef.current?.focus();
        break;
    }
  }, [isOpen]);

  const handleSelect = React.useCallback((optionValue: string) => {
    onChange?.(optionValue);
    setIsOpen(false);
    buttonRef.current?.focus();
  }, [onChange]);

  const selectedOption = options.find(option => option.value === value);

  return (
    <div className={cn("dropdown-custom", className)} ref={dropdownRef}>
      <button
        ref={buttonRef}
        type="button"
        onClick={() => !disabled && setIsOpen(!isOpen)}
        onKeyDown={handleKeyDown}
        className={cn(
          "dropdown-trigger-custom",
          value && "border-green-200 bg-green-50/30"
        )}
        disabled={disabled}
        aria-expanded={isOpen}
        aria-haspopup="listbox"
      >
        <span className="truncate">
          {selectedOption ? selectedOption.label : placeholder}
        </span>
        <span className={cn("dropdown-arrow-icon", isOpen && "rotated")}>
          <ChevronDown className="w-4 h-4" />
        </span>
      </button>

      {isOpen && (
        <div className="dropdown-menu-custom" role="listbox">
          {options.map((option) => (
            <div
              key={option.value}
              className={cn(
                "dropdown-item-custom",
                value === option.value && "selected",
                option.disabled && "opacity-50 cursor-not-allowed"
              )}
              onClick={() => !option.disabled && handleSelect(option.value)}
              role="option"
              aria-selected={value === option.value}
            >
              {option.icon && (
                <span className="mr-2 flex-shrink-0">
                  {option.icon}
                </span>
              )}
              <div className="flex-1 min-w-0">
                <div className="font-medium truncate">{option.label}</div>
                {option.description && (
                  <div className="text-xs text-muted-foreground truncate">
                    {option.description}
                  </div>
                )}
              </div>
              {value === option.value && (
                <span className="dropdown-check-icon">
                  <Check className="w-4 h-4" />
                </span>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}