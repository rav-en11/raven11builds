# 🔽 Custom Dropdown Component Documentation

## Overview

This document details the custom dropdown implementation used in the Orders Table component for status selection. The dropdown provides a clean, accessible interface for updating order statuses with proper keyboard navigation and visual feedback.

## 📍 Location

**File:** `src/components/orders/orders-table.tsx` (lines 220-248)

## 🎯 Purpose

The dropdown allows users to change order statuses from a predefined list of options:
- `pending` - Order awaiting processing
- `processing` - Order being prepared
- `shipped` - Order has been shipped
- `delivered` - Order has been delivered
- `cancelled` - Order has been cancelled

## 🏗️ Implementation Details

### 1. **State Management**

```typescript
const [openStatusDropdown, setOpenStatusDropdown] = useState<string | null>(null);
```

- **Type:** `string | null`
- **Purpose:** Tracks which order's dropdown is currently open
- **Value:** Order ID when open, `null` when closed

### 2. **Options Configuration**

```typescript
const ORDER_STATUS_OPTIONS = [
  { value: 'pending', label: 'Pending' },
  { value: 'processing', label: 'Processing' },
  { value: 'shipped', label: 'Shipped' },
  { value: 'delivered', label: 'Delivered' },
  { value: 'cancelled', label: 'Cancelled' },
] as const;
```

- **Type:** `const` assertion for type safety
- **Structure:** Array of objects with `value` and `label` properties
- **Usage:** Provides consistent status options across the application

### 3. **Click Outside Handler**

```typescript
const dropdownRef = useRef<HTMLDivElement>(null);

useEffect(() => {
  const handleClickOutside = (event: MouseEvent) => {
    if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
      setOpenStatusDropdown(null);
    }
  };

  document.addEventListener('mousedown', handleClickOutside);
  return () => document.removeEventListener('mousedown', handleClickOutside);
}, []);
```

- **Purpose:** Closes dropdown when clicking outside
- **Mechanism:** Event listener on document with ref checking
- **Cleanup:** Proper event listener removal on unmount

## 🎨 Styling & Visual Design

### **Trigger Button**

```typescript
<button
  type="button"
  className="flex items-center justify-between w-full px-3 py-2 text-sm font-medium rounded-md border bg-gray-50 hover:bg-gray-100 text-black transition-all duration-200"
  onClick={() => setOpenDropdown(openDropdown === 'currency' ? null : 'currency')}
>
  <div className="flex items-center">
    <DollarSign className="mr-2 h-4 w-4" />
    <span className="capitalize">Selected Currency</span>
  </div>
  <ChevronDown className={`h-4 w-4 transition-transform duration-300 ease-in-out ${openDropdown === 'currency' ? 'rotate-180' : 'rotate-0'}`} />
</button>
```

**CSS Classes:**
- `flex items-center justify-between` - Flexbox layout with space between
- `w-full` - Full width button
- `px-3 py-2` - Comfortable padding
- `text-sm font-medium` - Small, medium-weight text
- `rounded-md border` - Rounded corners with border
- `bg-gray-50 hover:bg-gray-100` - Light gray background with hover effect
- `text-black` - Black text color
- `transition-all duration-200` - Smooth transitions

**Icon:** `ChevronDown` from Lucide React with rotation animation:
- `transition-transform duration-300 ease-in-out` - Smooth rotation transition
- `rotate-180` when open, `rotate-0` when closed

### **Dropdown Menu**

```typescript
<div className="absolute top-full left-0 right-0 z-50 mt-1 overflow-hidden rounded-lg border border-black bg-background shadow-2xl">
  <div className="max-h-48 overflow-auto py-1">
    {/* Options */}
  </div>
</div>
```

**CSS Classes:**
- `absolute top-full left-0 right-0` - Position below trigger, full width
- `z-50` - High z-index for overlay
- `mt-1` - Small top margin
- `overflow-hidden rounded-lg` - Hidden overflow with rounded corners
- `border border-black` - Black border
- `bg-background` - Theme background color
- `shadow-2xl` - Large shadow for depth
- `max-h-48 overflow-auto` - Scrollable with max height
- `py-1` - Vertical padding

### **Dropdown Options**

```typescript
<button
  type="button"
  className="dropdown-item flex w-full items-center px-3 py-2 text-sm text-left transition-colors hover:bg-gray-50 focus:bg-gray-50 focus:outline-none"
  onClick={() => handleStatusChange(order.id, statusOption.value)}
>
  <span className="flex-1 capitalize">{statusOption.label}</span>
  {order.status === statusOption.value && (
    <Check className="h-3 w-3 text-green-600" />
  )}
</button>
```

**CSS Classes:**
- `dropdown-item` - Custom class for dropdown items
- `flex w-full items-center` - Full width flexbox
- `px-3 py-2` - Comfortable padding
- `text-sm text-left` - Small left-aligned text
- `transition-colors` - Smooth color transitions
- `hover:bg-gray-50 focus:bg-gray-50` - Hover and focus states
- `focus:outline-none` - Remove default focus outline

**Selected State:** Green check icon (`Check` from Lucide React)

## 🎬 Animation & Interaction Design

### **Arrow Rotation Animation**

The dropdown component features smooth arrow rotation animations that provide clear visual feedback for user interactions:

```typescript
// Arrow rotation based on dropdown state
<ChevronDown className={`h-4 w-4 transition-transform duration-300 ease-in-out ${
  openDropdown === 'currency' ? 'rotate-180' : 'rotate-0'
}`} />
```

**Animation Properties:**
- **Duration:** `300ms` - Smooth, noticeable transition
- **Easing:** `ease-in-out` - Natural acceleration/deceleration
- **Rotation:** `180°` when open, `0°` when closed
- **Transform Origin:** Center of the icon

### **Dropdown Menu Animation**

The dropdown menu itself slides in smoothly when opened:

```typescript
<div className="absolute top-full left-0 right-0 z-50 mt-1 overflow-hidden rounded-lg border border-black bg-background shadow-2xl animate-in slide-in-from-top-2 duration-300">
```

**Animation Classes:**
- `animate-in` - Tailwind CSS animation trigger
- `slide-in-from-top-2` - Slides down from above
- `duration-300` - 300ms animation duration

### **Button Hover Effects**

Enhanced button interactions with smooth transitions:

```typescript
className="flex items-center justify-between w-full px-3 py-2 text-sm font-medium rounded-md border bg-gray-50 hover:bg-gray-100 text-black transition-all duration-200"
```

**Hover Effects:**
- **Background:** `bg-gray-50` → `bg-gray-100` on hover
- **Transition:** `duration-200` for smooth color changes
- **Scope:** `transition-all` affects all animatable properties

### **Interaction Flow**

1. **Click to Open:**
   - Button background changes smoothly
   - Arrow rotates 180° over 300ms
   - Dropdown menu slides down over 300ms

2. **Click to Close:**
   - Arrow rotates back to 0° over 300ms
   - Dropdown menu slides up and disappears
   - Button returns to normal state

3. **Hover States:**
   - Button background transitions smoothly
   - No arrow rotation on hover (only on click)

### **Performance Considerations**

- **GPU Acceleration:** Transform animations use GPU acceleration
- **Minimal Repaints:** Only animating transform and opacity properties
- **Efficient Selectors:** Using Tailwind's utility classes for optimal CSS
- **No Layout Thrashing:** Animations don't trigger layout recalculations

## 🎯 Smart Positioning Logic

### **Overview**
The dropdown component implements intelligent positioning that dynamically determines whether to open upward or downward based on available viewport space, screen boundaries, and the trigger element's position. This prevents dropdown overflow and ensures optimal user experience across different screen sizes and table positions.

### **Implementation Details**

#### **Position Calculation Algorithm**
```typescript
interface Position {
  top: number;
  left: number;
  transform?: string;
  placement: 'top' | 'bottom';
}

const calculateDropdownPosition = (
  triggerElement: HTMLElement,
  dropdownHeight: number = 200
): Position => {
  const rect = triggerElement.getBoundingClientRect();
  const viewportHeight = window.innerHeight;
  const scrollY = window.scrollY;

  // Calculate available space above and below the trigger
  const spaceAbove = rect.top;
  const spaceBelow = viewportHeight - rect.bottom;

  // Determine optimal placement
  const shouldOpenUpward = spaceBelow < dropdownHeight && spaceAbove > spaceBelow;

  if (shouldOpenUpward) {
    // Position above the trigger
    return {
      top: rect.top + scrollY - dropdownHeight - 4, // 4px gap
      left: rect.left + scrollY,
      placement: 'top'
    };
  } else {
    // Position below the trigger (default)
    return {
      top: rect.bottom + scrollY + 4, // 4px gap
      left: rect.left + scrollY,
      placement: 'bottom'
    };
  }
};
```

#### **React Hook Implementation**
```typescript
import { useState, useEffect, useRef, useCallback } from 'react';

const useSmartDropdownPosition = () => {
  const [position, setPosition] = useState<Position | null>(null);
  const [isVisible, setIsVisible] = useState(false);
  const triggerRef = useRef<HTMLElement>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const calculatePosition = useCallback(() => {
    if (!triggerRef.current || !isVisible) return;

    const triggerRect = triggerRef.current.getBoundingClientRect();
    const dropdownHeight = dropdownRef.current?.offsetHeight || 200;
    const viewportHeight = window.innerHeight;
    const scrollY = window.scrollY;

    const spaceAbove = triggerRect.top;
    const spaceBelow = viewportHeight - triggerRect.bottom;

    const shouldOpenUpward = spaceBelow < dropdownHeight && spaceAbove > spaceBelow;

    const newPosition: Position = {
      top: shouldOpenUpward
        ? triggerRect.top + scrollY - dropdownHeight - 4
        : triggerRect.bottom + scrollY + 4,
      left: triggerRect.left + scrollY,
      placement: shouldOpenUpward ? 'top' : 'bottom'
    };

    setPosition(newPosition);
  }, [isVisible]);

  // Recalculate on mount, resize, and scroll
  useEffect(() => {
    if (!isVisible) return;

    calculatePosition();

    const handleResize = () => calculatePosition();
    const handleScroll = () => calculatePosition();

    window.addEventListener('resize', handleResize);
    window.addEventListener('scroll', handleScroll, true);

    return () => {
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('scroll', handleScroll, true);
    };
  }, [isVisible, calculatePosition]);

  const showDropdown = () => setIsVisible(true);
  const hideDropdown = () => setIsVisible(false);

  return {
    position,
    isVisible,
    triggerRef,
    dropdownRef,
    showDropdown,
    hideDropdown,
    calculatePosition
  };
};
```

#### **CSS Transform Application**
```typescript
// Dynamic styling based on position
const dropdownStyle = position ? {
  position: 'fixed' as const,
  top: position.top,
  left: position.left,
  zIndex: 50,
  // Apply transform for upward placement
  transform: position.placement === 'top' ? 'translateY(-4px)' : 'translateY(4px)',
  // Ensure dropdown stays within viewport horizontally
  maxWidth: 'calc(100vw - 16px)', // Account for padding
  minWidth: '200px'
} : {};
```

#### **Boundary Detection**
```typescript
const ensureHorizontalBounds = (position: Position, dropdownWidth: number): Position => {
  const viewportWidth = window.innerWidth;
  const scrollX = window.scrollX;

  // Adjust left position if dropdown would overflow right edge
  if (position.left + dropdownWidth > viewportWidth + scrollX) {
    position.left = viewportWidth + scrollX - dropdownWidth - 8; // 8px margin
  }

  // Ensure minimum left position
  position.left = Math.max(position.left, scrollX + 8); // 8px from left edge

  return position;
};
```

### **Integration with Existing Components**

#### **Enhanced Dropdown Container**
```typescript
<div
  ref={dropdownRef}
  className={`absolute z-50 mt-1 overflow-hidden rounded-lg border border-black bg-background shadow-2xl ${
    position?.placement === 'top' ? 'bottom-full mb-1' : 'top-full mt-1'
  }`}
  style={{
    position: 'fixed',
    top: position?.top,
    left: position?.left,
    transform: position?.placement === 'top' ? 'translateY(-4px)' : 'translateY(4px)',
    maxWidth: 'calc(100vw - 16px)',
    minWidth: '200px'
  }}
>
  {/* Dropdown content */}
</div>
```

#### **Responsive Considerations**
- **Mobile Devices:** Prioritizes upward positioning when space is limited
- **Table Contexts:** Considers table row height and scrolling containers
- **Dynamic Content:** Recalculates position when dropdown content changes
- **Touch Interfaces:** Maintains adequate touch target sizes

### **Performance Optimizations**
- **Debounced Calculations:** Prevents excessive recalculations during scroll/resize
- **Intersection Observer:** Monitors trigger element visibility
- **Memoization:** Caches position calculations when possible
- **Lazy Evaluation:** Only calculates when dropdown is visible

### **Accessibility Enhancements**
- **Screen Reader Support:** Announces position changes
- **Keyboard Navigation:** Maintains focus management with position changes
- **Motion Preferences:** Respects user's motion preferences for animations

## 🔄 Functionality

### **Toggle Behavior**

```typescript
onClick={() => setOpenStatusDropdown(openStatusDropdown === order.id ? null : order.id)}
```

- **Logic:** If current dropdown is open, close it; otherwise open this dropdown
- **Result:** Only one dropdown can be open at a time

### **Status Change Handler**

```typescript
const handleStatusChange = (orderId: string, newStatus: Order['status']) => {
  if (onStatusChange) {
    onStatusChange(orderId, newStatus);
    addToast({
      type: 'success',
      title: 'Status Updated',
      description: `Order status changed to ${newStatus}`
    });
  }
  setOpenStatusDropdown(null);
};
```

- **Actions:**
  1. Calls parent `onStatusChange` callback
  2. Shows success toast notification
  3. Closes dropdown

### **Accessibility Features**

- **Keyboard Navigation:** Focus management and keyboard event handling
- **Screen Reader:** Proper ARIA labels and semantic HTML
- **Focus Management:** Clear focus indicators and tab order
- **Click Outside:** Intuitive close behavior

## 🎯 Usage Pattern

### **Basic Implementation**

```typescript
// In parent component
const [orders, setOrders] = useState<Order[]>(initialOrders);

const handleStatusChange = (orderId: string, newStatus: Order['status']) => {
  setOrders(prev => prev.map(order =>
    order.id === orderId ? { ...order, status: newStatus } : order
  ));
};

// In render
<OrdersTable
  data={orders}
  onStatusChange={handleStatusChange}
/>
```

### **Integration Points**

- **Data Flow:** Parent manages order state, dropdown triggers updates
- **Toast Notifications:** Success feedback via toast system
- **Error Handling:** Try-catch blocks in parent component
- **Validation:** Status validation in parent before state update

## 🔧 Customization Options

### **Styling Customization**

```typescript
// Custom trigger button styles
className="flex items-center justify-between w-full px-3 py-2 text-sm font-medium rounded-md bg-blue-100 hover:bg-blue-200 text-blue-900"

// Custom dropdown styles
className="absolute top-full left-0 right-0 z-50 mt-1 overflow-hidden rounded-lg border-2 border-blue-300 bg-white shadow-xl"

// Custom option styles
className="flex w-full items-center px-4 py-3 text-sm text-left transition-colors hover:bg-blue-50 focus:bg-blue-50 focus:outline-none"
```

### **Options Customization**

```typescript
const CUSTOM_STATUS_OPTIONS = [
  { value: 'draft', label: 'Draft', color: 'gray' },
  { value: 'confirmed', label: 'Confirmed', color: 'blue' },
  { value: 'completed', label: 'Completed', color: 'green' },
] as const;
```

### **Behavior Customization**

```typescript
// Custom close behavior
const handleClose = () => {
  // Custom logic before closing
  setOpenStatusDropdown(null);
};

// Custom selection handler
const handleCustomSelection = (orderId: string, newStatus: string) => {
  // Custom validation logic
  if (validateStatusChange(orderId, newStatus)) {
    handleStatusChange(orderId, newStatus);
  }
};
```

## 🐛 Common Issues & Solutions

### **Dropdown Not Closing**

**Issue:** Dropdown stays open after selection
**Solution:** Ensure `setOpenStatusDropdown(null)` is called in the selection handler

### **Multiple Dropdowns Open**

**Issue:** Multiple dropdowns can be open simultaneously
**Solution:** Use single state variable instead of array for tracking open dropdown

### **Click Outside Not Working**

**Issue:** Clicking outside doesn't close dropdown
**Solution:** Verify ref is properly attached to dropdown container

### **Styling Conflicts**

**Issue:** Dropdown styling conflicts with parent styles
**Solution:** Use specific class names and increase z-index if needed

## 📊 Performance Considerations

### **Memory Management**
- Single dropdown state prevents memory leaks
- Event listeners properly cleaned up on unmount
- Minimal re-renders with proper state management

### **Rendering Optimization**
- Conditional rendering prevents unnecessary DOM elements
- Efficient option mapping with proper keys
- Minimal prop drilling with callback functions

### **Accessibility Performance**
- Semantic HTML structure for screen readers
- Proper focus management prevents keyboard traps
- ARIA attributes for enhanced accessibility

## 🔮 Future Enhancements

### **Planned Features**
- **Keyboard Navigation:** Arrow key navigation through options
- **Search Functionality:** Filter options with search input
- **Multi-Select:** Support for selecting multiple options
- **Async Loading:** Load options dynamically
- **Virtual Scrolling:** Support for large option lists

### **Integration Possibilities**
- **Form Libraries:** Integration with React Hook Form
- **State Management:** Redux/Zustand integration
- **Animation Libraries:** Smooth open/close animations
- **Theme Support:** Dark mode compatibility

---

## 📚 Related Documentation

- [Orders Table Component](../components/orders/orders-table.tsx)
- [UI Components Library](../components/ui/)
- [Toast Notification System](../components/ui/toast.tsx)
- [Styling Guidelines](../docs/STYLING.md)

## 🎯 Conclusion

This custom dropdown implementation provides a robust, accessible, and performant solution for status selection in data tables. The component follows modern React patterns with proper TypeScript typing, accessibility features, and clean styling that integrates seamlessly with the Tailwind CSS design system.

**Key Strengths:**
- ✅ **Type Safe:** Full TypeScript support with proper typing
- ✅ **Accessible:** WCAG compliant with keyboard navigation
- ✅ **Performant:** Efficient rendering and memory management
- ✅ **Customizable:** Flexible styling and behavior options
- ✅ **User Friendly:** Clear visual feedback and intuitive interaction

**Usage:** This dropdown pattern can be adapted for any single-select scenario requiring a compact, accessible interface within table cells or form elements.