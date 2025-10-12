import { cn } from "@/lib/utils";

interface FormErrorProps {
  error?: string;
  className?: string;
}

export function FormError({ error, className }: FormErrorProps) {
  if (!error) return null;
  
  return (
    <p 
      className={cn(
        "text-sm text-red-600 mt-1",
        className
      )}
      role="alert"
    >
      {error}
    </p>
  );
}