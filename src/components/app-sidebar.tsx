"use client";

import * as React from "react";
import { usePathname } from "next/navigation";
import {
  Presentation,
  ShoppingCart,
  Package,
  Users,
  FileText,
  CreditCard,
  Settings,
  LogOut,
  Menu,
  DollarSign,
  Receipt,
  ArrowLeftRight,
  Calculator,
  Banknote,
  FileMinus,
  FilePlus,
  Truck,
  Building,
  BookOpen,
  ChevronDown,
  ChevronRight,
  User,
  Bell,
  Contact,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { logout } from "@/app/actions/auth";
import Link from "next/link";
import {
  Sheet,
  SheetContent,
  SheetTrigger,
  SheetClose,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { useIsMobile } from "@/hooks/use-mobile";
import { BooksIcon } from "@/components/ui/books-icon";
import { IconThemeToggle } from "@/components/ui/icon-theme-toggle";

interface NavItem {
  href: string;
  label: string;
  icon?: React.ComponentType<any>;
}

interface NavSubItem {
  href: string;
  label: string;
  icon: React.ComponentType<any>;
}

interface NavSectionItem {
  label: string;
  icon: React.ComponentType<any>;
  subItems: NavSubItem[];
}

type SectionItem = NavItem | NavSectionItem;

interface NavSection {
  title: string;
  icon: React.ComponentType<any>;
  items: SectionItem[];
  collapsible?: boolean;
}

function UserAccount() {
  const [isDropdownOpen, setIsDropdownOpen] = React.useState(false);

  // Close dropdown when clicking outside
  React.useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (isDropdownOpen) {
        const dropdown = document.getElementById('dropdownAvatarName');
        const button = document.getElementById('dropdownAvatarNameButton');
        
        if (dropdown && button && 
            !dropdown.contains(event.target as Node) && 
            !button.contains(event.target as Node)) {
          setIsDropdownOpen(false);
        }
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isDropdownOpen]);

  // Truncate email based on length
  const truncateEmail = (email: string) => {
    // If email is 20 characters or less, show the full email
    if (email.length <= 20) {
      return email;
    }
    
    // If email is longer than 20 characters, show first 7 characters + ... + domain
    const [localPart, domain] = email.split('@');
    if (localPart.length > 7) {
      return `${localPart.substring(0, 7)}...@${domain}`;
    }
    return email; // Fallback, shouldn't happen with real emails
  };

  return (
    <div className="flex items-center gap-3 relative">
      <div className="flex items-center">
        <div className="w-10 h-10 rounded-full bg-gray-300 flex items-center justify-center">
          <User className="w-5 h-5 text-black" />
        </div>
        <div className="flex flex-col ml-3">
          <span className="text-sm font-medium text-gray-900 dark:text-white">Razi</span>
          <span className="text-xs text-gray-500 dark:text-gray-400 truncate max-w-[160px]">
            {truncateEmail("multazimalrazi250@gmail.com")}
          </span>
        </div>
      </div>
      <div className="flex items-center">
        <button 
          id="dropdownAvatarNameButton" 
          className="flex items-center focus:outline-none flex-shrink-0" 
          type="button"
          onClick={() => setIsDropdownOpen(!isDropdownOpen)}
        >
          <span className="sr-only">Open user menu</span>
          <LogOut className="w-4 h-4 text-gray-900 dark:text-white" />
        </button>
      </div>

      {/* Dropdown menu */}
      <div 
        id="dropdownAvatarName" 
        className={`z-50 ${isDropdownOpen ? 'block' : 'hidden'} rounded-lg border bg-card text-card-foreground shadow-sm w-44 dark:bg-gray-700 dark:divide-gray-600 absolute right-0 mt-2 top-full`}
      >
        <div className="py-2">
          <form action={logout}>
            <button 
              type="submit"
              className="flex items-center justify-between w-full px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 dark:hover:bg-gray-600 dark:text-gray-200 dark:hover:text-white"
            >
              <span>Sign out</span>
              <LogOut className="w-4 h-4 ml-2" />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

function MobileUserAccount() {
  const [isDroprightOpen, setIsDroprightOpen] = React.useState(false);

  // Close dropdown when clicking outside
  React.useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (isDroprightOpen) {
        const dropdown = document.getElementById('mobileDropdownAvatarName');
        const button = document.getElementById('mobileDropdownAvatarNameButton');
        
        if (dropdown && button && 
            !dropdown.contains(event.target as Node) && 
            !button.contains(event.target as Node)) {
          setIsDroprightOpen(false);
        }
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isDroprightOpen]);

  // Truncate email based on length
  const truncateEmail = (email: string) => {
    // If email is 20 characters or less, show the full email
    if (email.length <= 20) {
      return email;
    }
    
    // If email is longer than 20 characters, show first 7 characters + ... + domain
    const [localPart, domain] = email.split('@');
    if (localPart.length > 7) {
      return `${localPart.substring(0, 7)}...@${domain}`;
    }
    return email; // Fallback, shouldn't happen with real emails
  };

  return (
    <div className="flex items-center justify-between w-full relative">
      <div className="flex items-center">
        <div className="w-10 h-10 rounded-full bg-gray-300 flex items-center justify-center">
          <User className="w-5 h-5 text-black" />
        </div>
        <div className="flex flex-col ml-3">
          <span className="text-sm font-medium text-gray-900 dark:text-white">Razi</span>
          <span className="text-xs text-gray-500 dark:text-gray-400 truncate max-w-[160px]">
            {truncateEmail("multazimalrazi250@gmail.com")}
          </span>
        </div>
      </div>
      <div className="flex items-center">
        <button 
          id="mobileDropdownAvatarNameButton" 
          className="flex items-center focus:outline-none flex-shrink-0" 
          type="button"
          onClick={() => setIsDroprightOpen(!isDroprightOpen)}
        >
          <span className="sr-only">Open user menu</span>
          <LogOut className="w-4 h-4 text-gray-900 dark:text-white" />
        </button>
      </div>

      {/* Dropdown menu */}
      <div 
        id="mobileDropdownAvatarName" 
        className={`z-50 ${isDroprightOpen ? 'block' : 'hidden'} rounded-lg border bg-card text-card-foreground shadow-sm w-36 dark:bg-gray-700 dark:divide-gray-600 absolute left-full ml-2 top-0`}
      >
        <div className="py-1">
          <form action={logout}>
            <button 
              type="submit"
              className="flex items-center justify-between w-full px-3 py-2 text-xs text-gray-700 hover:bg-gray-100 dark:hover:bg-gray-600 dark:text-gray-200 dark:hover:text-white"
            >
              <span>Sign out</span>
              <LogOut className="w-3 h-3 ml-2" />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

function DesktopHeader() {
  return (
    <header className="fixed top-0 left-0 right-0 z-30 hidden md:flex h-16 w-full items-center justify-between border-b bg-background px-6">
      <div className="flex items-center">
        <Link href="/dashboard" className="flex items-center gap-2 font-headline text-xl font-bold">
          <BooksIcon className="text-primary h-6 w-6" />
          Raven Books
        </Link>
      </div>
      <div className="flex items-center pr-4">
        <UserAccount />
      </div>
    </header>
  );
}

const navSections: NavSection[] = [
  {
    title: "Dashboard",
    icon: Presentation,
    items: [{ href: "/dashboard", label: "Dashboard" }],
    collapsible: false,
  },
  {
    title: "Orders",
    icon: ShoppingCart,
    items: [{ href: "/dashboard/orders", label: "Orders" }],
    collapsible: false,
  },
  {
    title: "Inventory",
    icon: Package,
    items: [{ href: "/dashboard/inventory", label: "Inventory" }],
    collapsible: false,
  },
  {
    title: "Customers",
    icon: Contact,
    items: [{ href: "/dashboard/customers", label: "Customers" }],
    collapsible: false,
  },
  {
    title: "Reports",
    icon: FileText,
    items: [{ href: "/dashboard/reports", label: "Reports" }],
    collapsible: false,
  },
  {
    title: "Dues",
    icon: CreditCard,
    items: [{ href: "/dashboard/dues", label: "Dues" }],
    collapsible: false,
  },
  {
    title: "Transactions",
    icon: Banknote,
    items: [
      { href: "/dashboard/finance/receipts", label: "Receipts", icon: Receipt },
      { href: "/dashboard/finance/payments", label: "Payments", icon: CreditCard },
      { href: "/dashboard/finance/transfers", label: "Inter Account transfer", icon: ArrowLeftRight },
      { href: "/dashboard/finance/expense-claims", label: "Expense Claims", icon: FileText },
    ],
  },
  {
    title: "Accounting",
    icon: Calculator,
    items: [
      { href: "/dashboard/finance/credit-notes", label: "Credit Notes", icon: FileMinus },
      { href: "/dashboard/finance/debit-notes", label: "Debit Notes", icon: FilePlus },
      { href: "/dashboard/finance/goods-receipts", label: "Goods Receipts", icon: Package },
      { href: "/dashboard/finance/delivery-notes", label: "Delivery Notes", icon: Truck },
      { href: "/dashboard/finance/capital-accounts", label: "Capital Accounts", icon: Building },
      { href: "/dashboard/finance/journal-entry", label: "Journal Entry", icon: BookOpen },
    ],
  },
  {
    title: "Settings",
    icon: Settings,
    items: [{ href: "/dashboard/settings", label: "Settings" }],
    collapsible: false,
  },
];

function MobileNav() {
  const [isOpen, setIsOpen] = React.useState(false);
  const [openSections, setOpenSections] = React.useState<Set<string>>(new Set());
  const pathname = usePathname();

  const getIsActive = (pathname: string, href: string) => {
    if (href === "/dashboard") {
      return pathname === "/dashboard";
    }
    return pathname.startsWith(href);
  };

  const toggleSection = (title: string) => {
    setOpenSections(prev => {
      const newSet = new Set(prev);
      if (newSet.has(title)) {
        newSet.delete(title);
      } else {
        newSet.add(title);
      }
      return newSet;
    });
  };

  const isNavItem = (item: SectionItem): item is NavItem => 'href' in item;

  const isSectionActive = (section: NavSection) => {
    for (const item of section.items) {
      if (isNavItem(item)) {
        if (getIsActive(pathname, item.href)) return true;
      } else {
        for (const subItem of item.subItems) {
          if (getIsActive(pathname, subItem.href)) return true;
        }
      }
    }
    return false;
  };

  React.useEffect(() => {
    const activeSections = navSections.filter(section => isSectionActive(section)).map(s => s.title);
    setOpenSections(new Set(activeSections));
  }, [pathname]);

  return (
    <Sheet open={isOpen} onOpenChange={setIsOpen}>
      <SheetTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          className="md:hidden hover:bg-transparent focus-visible:bg-transparent"
          style={{ width: '32px', height: '32px' }}
        >
          <Menu style={{ width: '24px', height: '24px' }} />
          <span className="sr-only">Toggle navigation menu</span>
        </Button>
      </SheetTrigger>
      <SheetContent side="left" className="w-64 p-0 overflow-y-auto">
        <SheetHeader className="sr-only">
          <SheetTitle>Navigation Menu</SheetTitle>
        </SheetHeader>
        <div className="p-4 border-b">
          <MobileUserAccount />
        </div>
        <div className="p-4" onFocusCapture={() => setIsOpen(true)} onBlurCapture={() => setIsOpen(false)}>
          <nav className="flex flex-col gap-2">
            {navSections.map((section) => {
              if (section.collapsible === false && section.items.length === 1 && isNavItem(section.items[0])) {
                const item = section.items[0];
                const isActive = getIsActive(pathname, item.href);
                return (
                  <Link
                    key={section.title}
                    href={item.href}
                    onClick={() => setIsOpen(false)}
                    className={`flex items-center justify-start gap-3 text-sm font-medium p-3 w-full h-auto rounded-md transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 ${
                      isActive
                        ? 'bg-primary/10 text-primary'
                        : 'hover:bg-accent hover:text-accent-foreground'
                    }`}
                  >
                    <section.icon className="h-4 w-4 shrink-0" />
                    <span className="truncate">{section.title}</span>
                  </Link>
                );
              } else {
                const isOpen = openSections.has(section.title);
                const sectionActive = isSectionActive(section);
                return (
                  <div key={section.title}>
                    <Button
                      variant="ghost"
                      className={`w-full justify-start gap-3 text-sm font-medium p-3 h-auto rounded-md transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 ${
                        sectionActive
                          ? 'bg-primary/10 text-primary'
                          : 'hover:bg-accent hover:text-accent-foreground'
                      }`}
                      onClick={() => toggleSection(section.title)}
                    >
                      <section.icon className="h-4 w-4 shrink-0" />
                      <span className="truncate">{section.title}</span>
                      {isOpen ? <ChevronDown className="h-4 w-4 ml-auto" /> : <ChevronRight className="h-4 w-4 ml-auto" />}
                    </Button>
                    {isOpen && (
                      <div className="mt-1 space-y-1">
                        {section.items.map((item, index) => {
                          if (isNavItem(item)) {
                            const isActive = getIsActive(pathname, item.href);
                            return (
                              <Link
                                key={item.href}
                                href={item.href}
                                onClick={() => setIsOpen(false)}
                                className={`flex items-center gap-3 text-sm font-medium pl-10 p-3 rounded-md ${
                                  isActive ? 'bg-primary/10 text-primary' : 'hover:bg-accent'
                                }`}
                              >
                                <span>{item.label}</span>
                              </Link>
                            );
                          } else {
                            // Not used in this structure
                            return null;
                          }
                        })}
                      </div>
                    )}
                  </div>
                );
              }
            })}
          </nav>
        </div>
      </SheetContent>
    </Sheet>
  );
}

function DesktopSidebar() {
  const pathname = usePathname();
  const [openSections, setOpenSections] = React.useState<Set<string>>(new Set());
  const isNavItem = (item: SectionItem): item is NavItem => 'href' in item;

  const getIsActive = (pathname: string, href: string) => {
    if (href === "/dashboard") {
      return pathname === "/dashboard";
    }
    return pathname.startsWith(href);
  };

  const toggleSection = (title: string) => {
    setOpenSections(prev => {
      const newSet = new Set(prev);
      if (newSet.has(title)) {
        newSet.delete(title);
      } else {
        newSet.add(title);
      }
      return newSet;
    });
  };

  const isSectionActive = (section: NavSection) => {
    for (const item of section.items) {
      if (isNavItem(item)) {
        if (getIsActive(pathname, item.href)) return true;
      } else {
        for (const subItem of item.subItems) {
          if (getIsActive(pathname, subItem.href)) return true;
        }
      }
    }
    return false;
  };

  React.useEffect(() => {
    const activeSections = navSections.filter(section => isSectionActive(section)).map(s => s.title);
    setOpenSections(new Set(activeSections));
  }, [pathname]);

  return (
    <div className="hidden md:flex w-64 flex-col fixed left-0 top-16 z-50 bg-background border-r overflow-hidden" style={{ height: 'calc(100vh - 4rem)' }}>
      <nav className="flex-1 px-4 py-4 overflow-y-auto">
        <div className="flex flex-col space-y-2">
          {navSections.map((section) => {
            if (section.collapsible === false && section.items.length === 1 && isNavItem(section.items[0])) {
              const item = section.items[0];
              const isActive = getIsActive(pathname, item.href);
              return (
                <Link key={section.title} href={item.href}>
                  <Button
                    variant={isActive ? "secondary" : "ghost"}
                    className="w-full justify-start gap-3 py-2.5 h-11 relative z-10"
                  >
                    <section.icon className="h-4 w-4" />
                    <span className="text-sm">{section.title}</span>
                  </Button>
                </Link>
              );
            } else {
              const isOpen = openSections.has(section.title);
              const sectionActive = isSectionActive(section);
              return (
                <div key={section.title}>
                  <Button
                    variant={sectionActive ? "secondary" : "ghost"}
                    className="w-full justify-start gap-3 py-2.5 h-11 relative z-10"
                    onClick={() => toggleSection(section.title)}
                  >
                    <section.icon className="h-4 w-4" />
                    <span className="text-sm">{section.title}</span>
                    {isOpen ? <ChevronDown className="h-4 w-4 ml-auto" /> : <ChevronRight className="h-4 w-4 ml-auto" />}
                  </Button>
                  {isOpen && (
                    <div className="mt-2 space-y-1">
                      {section.items.map((item, index) => {
                        if (isNavItem(item)) {
                          const isActive = getIsActive(pathname, item.href);
                          return (
                            <Link key={item.href} href={item.href}>
                              <Button
                                variant={isActive ? "secondary" : "ghost"}
                                className="w-full justify-start gap-3 py-2.5 h-11 text-sm font-medium pl-12"
                              >
                                <span>{item.label}</span>
                              </Button>
                            </Link>
                          );
                        } else {
                          // Not used
                          return null;
                        }
                      })}
                    </div>
                  )}
                </div>
              );
            }
          })}
        </div>
      </nav>
    </div>
  );
}

export function AppSidebar() {
  const isMobile = useIsMobile();

  return (
    <>
      {isMobile ? (
        <header className="sticky top-0 z-30 flex h-16 w-full items-center justify-between border-b bg-background px-1 sm:static sm:h-auto sm:border-0 sm:bg-transparent sm:px-6">
          <div className="flex items-center ml-3">
            <MobileNav />
          </div>
          <div className="flex items-center justify-center flex-1">
            <Link href="/dashboard" className="flex items-center gap-2 font-headline text-lg font-bold">
              <BooksIcon className="text-primary h-7 w-7 md:h-5 md:w-5" />
              <span className="text-lg md:text-sm">Raven Books</span>
            </Link>
          </div>
          <div className="flex items-center mr-3">
            <IconThemeToggle />
          </div>
        </header>
      ) : (
        <DesktopHeader />
      )}
      {!isMobile && <DesktopSidebar />}
    </>
  );
}
