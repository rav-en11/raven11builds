/*
 * LEGACY COMPONENT - NOT CURRENTLY USED
 * This component was replaced with FlowbiteDropdown for better functionality
 * Keeping as reference for future use or migration purposes
 */

// "use client";

// import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
// import { cn } from "@/lib/utils";

// interface Option {
//   value: string;
//   label: string;
//   description?: string;
// }

// interface SystemSettingDropdownProps {
//   options: Option[];
//   value: string;
//   onChange: (value: string) => void;
//   placeholder?: string;
//   icon?: React.ReactNode;
//   className?: string;
// }

// export function SystemSettingDropdown({
//   options,
//   value,
//   onChange,
//   placeholder = "Select option...",
//   icon,
//   className,
// }: SystemSettingDropdownProps) {

//   return (
//     <div className={cn("relative", className)}>
//       <Select value={value} onValueChange={onChange}>
//         <SelectTrigger className="bg-gray-50">
//           <div className="flex items-center">
//             {icon && <div className="mr-2">{icon}</div>}
//             <SelectValue placeholder={placeholder} />
//           </div>
//         </SelectTrigger>
//         <SelectContent>
//           {options.map((option) => (
//             <SelectItem key={option.value} value={option.value}>
//               <div className="flex flex-col items-start">
//                 <div className="font-medium">{option.label}</div>
//                 {option.description && (
//                   <div className="text-xs text-muted-foreground">{option.description}</div>
//                 )}
//               </div>
//             </SelectItem>
//           ))}
//         </SelectContent>
//       </Select>
//     </div>
//   );
// }
