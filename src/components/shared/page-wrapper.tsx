import { ReactNode } from "react";

interface PageWrapperProps {
  children: ReactNode;
  className?: string;
}

export function PageWrapper({ children, className = "" }: PageWrapperProps) {
  return (
    <div className={`flex-1 space-y-4 p-4 pt-4 md:p-8 md:pt-6 max-w-full overflow-x-hidden ${className}`}>
      {children}
    </div>
  );
}