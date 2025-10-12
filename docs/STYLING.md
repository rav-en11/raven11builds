# Styling & UI Guidelines

## Overview

Leaf.io follows a design system approach using Tailwind CSS with custom design tokens and a consistent component library built on Radix UI primitives.

## Design System

### 1. Design Tokens

#### Color Palette
```css
:root {
  /* Primary Colors */
  --background: 0 0% 100%;           /* Pure white background */
  --foreground: 240 10% 3.9%;       /* Dark text */
  --primary: 240 5.9% 10%;          /* Primary actions */
  --primary-foreground: 0 0% 98%;   /* Text on primary */
  
  /* Secondary Colors */
  --secondary: 240 4.8% 95.9%;      /* Subtle backgrounds */
  --secondary-foreground: 240 5.9% 10%; /* Text on secondary */
  --muted: 240 4.8% 95.9%;          /* Muted elements */
  --muted-foreground: 240 3.8% 46.1%; /* Muted text */
  
  /* UI Colors */
  --border: 240 5.9% 90%;           /* Border color */
  --input: 240 5.9% 90%;            /* Input borders */
  --accent: 240 4.8% 95.9%;         /* Accent elements */
  --destructive: 0 84.2% 60.2%;     /* Error/danger */
  
  /* Form Field Enhancement */
  --field-background: 240 4.8% 95.9%; /* Gray-50 equivalent */
}
```

#### Typography Scale
```typescript
const typography = {
  fonts: {
    body: ['Roboto', 'sans-serif'],      // Clean, readable body text
    headline: ['Montserrat', 'sans-serif'], // Strong headlines
    code: ['Fira Code', 'monospace']      // Code/data display
  },
  sizes: {
    xs: '0.75rem',    // 12px - Small labels
    sm: '0.875rem',   // 14px - Body text
    base: '1rem',     // 16px - Default
    lg: '1.125rem',   // 18px - Large text
    xl: '1.25rem',    // 20px - Headings
    '2xl': '1.5rem',  // 24px - Page titles
    '3xl': '1.875rem' // 30px - Display text
  }
};
```

#### Spacing System
```typescript
const spacing = {
  0: '0px',
  1: '0.25rem',   // 4px
  2: '0.5rem',    // 8px
  3: '0.75rem',   // 12px
  4: '1rem',      // 16px
  6: '1.5rem',    // 24px
  8: '2rem',      // 32px
  12: '3rem',     // 48px
  16: '4rem',     // 64px
  20: '5rem'      // 80px
};
```

### 2. Component Design Principles

#### Consistency Rules
1. **Form Fields**: All inputs use `bg-gray-50` for elegant appearance
2. **Borders**: Standard 1px borders, no thick borders on dialogs
3. **Focus States**: Clean `focus:outline-none` without heavy ring styles
4. **Dropdown Heights**: Standard `max-h-48` (4 items visible)
5. **Search Integration**: All dropdowns include search functionality

#### Component Hierarchy
```
Base Components (ui/) → Business Components (module/) → Page Components (app/)
```

## Component Styling Guidelines

### 1. Form Components

#### Input Field Standards
```typescript
// Standard input styling
const inputStyles = `
  flex h-10 w-full rounded-md border px-3 py-2 text-sm 
  bg-gray-50 focus:outline-none
  disabled:cursor-not-allowed disabled:opacity-50
`;

// Usage example
<Input 
  className="bg-gray-50" 
  placeholder="Enter product name"
/>
```

#### Dropdown Component Standards
```typescript
// Dropdown button styling
const dropdownButtonStyles = `
  flex h-10 w-full items-center justify-between 
  rounded-md border px-3 py-2 text-sm 
  bg-gray-50 focus:outline-none
`;

// Dropdown menu styling
const dropdownMenuStyles = `
  absolute top-full left-0 right-0 z-50 mt-2 
  overflow-hidden rounded-lg border border-black 
  bg-background shadow-2xl
`;
```

#### Search Integration Pattern
```typescript
// Standard search input in dropdowns
<div className="p-2 border-b">
  <Input
    placeholder="Search..."
    value={searchTerm}
    onChange={(e) => setSearchTerm(e.target.value)}
    className="h-8 text-xs"
    autoFocus
  />
</div>
```

### 2. Dialog Components

#### Dialog Container Standards
```typescript
// Dialog overlay
const dialogOverlayStyles = `
  fixed inset-0 z-50 flex items-center justify-center 
  bg-black/50 p-0
`;

// Dialog content
const dialogContentStyles = `
  w-full max-w-2xl mx-4 border-black card-no-outline 
  max-h-[90vh] overflow-hidden
`;
```

#### Dialog Header Pattern
```typescript
<CardHeader>
  <div className="flex items-center justify-between">
    <CardTitle>Dialog Title</CardTitle>
    <Button variant="outline" size="sm" onClick={onClose}>
      <X className="h-4 w-4" />
    </Button>
  </div>
  <p className="text-sm text-muted-foreground">
    Descriptive text about the dialog purpose.
  </p>
</CardHeader>
```

### 3. Data Display Components

#### Table Styling Standards
```typescript
// Table container
const tableContainerStyles = `
  w-full overflow-auto border rounded-lg
`;

// Table header
const tableHeaderStyles = `
  bg-gray-50 border-b font-medium text-left
`;

// Table cell
const tableCellStyles = `
  px-4 py-3 text-sm border-b last:border-b-0
`;
```

#### Card Component Standards
```typescript
// Standard card
const cardStyles = `
  rounded-lg border bg-card text-card-foreground shadow-sm
`;

// Card with action
const actionCardStyles = `
  ${cardStyles} hover:shadow-md transition-shadow cursor-pointer
`;
```

### 4. Navigation Components

#### Sidebar Styling
```typescript
const sidebarStyles = `
  flex h-full w-64 flex-col border-r bg-sidebar
`;

const sidebarItemStyles = `
  flex items-center gap-3 rounded-lg px-3 py-2 text-sm
  transition-colors hover:bg-sidebar-accent hover:text-sidebar-accent-foreground
`;

const sidebarActiveStyles = `
  bg-sidebar-accent text-sidebar-accent-foreground
`;
```

## Responsive Design Guidelines

### 1. Breakpoint Strategy
```css
/* Mobile First Approach */
.container {
  @apply px-4;                    /* Mobile: 16px padding */
}

@media (min-width: 640px) {       /* sm: tablet */
  .container {
    @apply px-6;                  /* 24px padding */
  }
}

@media (min-width: 1024px) {      /* lg: desktop */
  .container {
    @apply px-8;                  /* 32px padding */
  }
}
```

### 2. Component Responsive Patterns

#### Grid Layouts
```typescript
// Responsive grid classes
const gridResponsive = `
  grid grid-cols-1          /* Mobile: 1 column */
  sm:grid-cols-2            /* Tablet: 2 columns */
  lg:grid-cols-3            /* Desktop: 3 columns */
  xl:grid-cols-4            /* Large: 4 columns */
  gap-4                     /* Consistent spacing */
`;
```

#### Typography Responsive
```typescript
// Responsive text sizing
const headingResponsive = `
  text-xl sm:text-2xl lg:text-3xl
`;

const bodyResponsive = `
  text-sm sm:text-base
`;
```

### 3. Dialog Responsive Behavior
```typescript
// Mobile-optimized dialog
const dialogResponsive = `
  w-full max-w-md mx-4        /* Mobile: full width with margin */
  sm:max-w-lg                 /* Tablet: larger max width */
  lg:max-w-2xl                /* Desktop: even larger */
`;
```

## Animation & Transitions

### 1. Standard Transitions
```css
/* Smooth transitions for interactive elements */
.transition-smooth {
  @apply transition-all duration-200 ease-in-out;
}

/* Hover states */
.hover-lift {
  @apply transition-transform hover:scale-105;
}

/* Focus states */
.focus-ring {
  @apply focus:outline-none focus:ring-2 focus:ring-offset-2;
}
```

### 2. Loading States
```typescript
// Skeleton loading animation
const skeletonStyles = `
  animate-pulse bg-gray-200 rounded
`;

// Spinner animation
const spinnerStyles = `
  animate-spin rounded-full border-2 border-gray-300 border-t-blue-600
`;
```

### 3. Dropdown Animations
```css
/* Dropdown slide animation */
@keyframes dropdown-slide {
  from {
    opacity: 0;
    transform: translateY(-8px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.dropdown-enter {
  animation: dropdown-slide 150ms ease-out;
}
```

## Accessibility Guidelines

### 1. Color Accessibility
```typescript
// High contrast ratios
const accessibleColors = {
  textOnWhite: '#1a1a1a',      // 16.9:1 contrast ratio
  textOnGray: '#374151',       // 8.2:1 contrast ratio
  linkColor: '#2563eb',        // 4.5:1 minimum contrast
  errorColor: '#dc2626',       // Sufficient contrast for errors
};
```

### 2. Focus Management
```typescript
// Focus trap for dialogs
const focusTrapProps = {
  autoFocus: true,
  restoreFocus: true,
  initialFocus: 'input[autofocus]'
};

// Skip links for keyboard navigation
<a href="#main-content" className="sr-only focus:not-sr-only">
  Skip to main content
</a>
```

### 3. ARIA Labels
```typescript
// Descriptive labels for complex components
<button 
  aria-label="Add new product to inventory"
  aria-describedby="product-help-text"
>
  Add Product
</button>

// Status announcements
<div 
  role="status" 
  aria-live="polite"
  className="sr-only"
>
  {statusMessage}
</div>
```

## CSS Architecture

### 1. Utility-First Approach
```css
/* Prefer utility classes over custom CSS */
.good {
  @apply flex items-center justify-between p-4 rounded-lg;
}

/* Avoid one-off custom styles */
.avoid {
  display: flex;
  align-items: center;
  padding: 16px;
  /* ... custom properties */
}
```

### 2. Component-Level Styles
```css
/* Use @layer for organized CSS */
@layer components {
  .card-no-outline {
    outline: none !important;
    box-shadow: none !important;
  }
  
  .dropdown-item {
    @apply flex w-full items-center px-4 py-3 text-sm text-left 
           transition-colors hover:bg-gray-50 focus:bg-gray-50 focus:outline-none;
  }
}
```

### 3. Global Styles
```css
/* Minimal global styles in globals.css */
@layer base {
  body {
    @apply bg-background text-foreground font-body;
  }
  
  /* Prevent horizontal scroll */
  html, body {
    @apply overflow-x-hidden max-w-full;
  }
  
  /* Smooth scrolling */
  * {
    @apply scroll-smooth;
  }
}
```

## Performance Considerations

### 1. CSS Optimization
- **Purge Unused Styles**: Tailwind's purging removes unused CSS
- **Critical CSS**: Inline critical styles for faster loading
- **CSS Compression**: Minification in production builds

### 2. Bundle Size Management
```typescript
// Tree-shakable icon imports
import { Search, Plus, X } from 'lucide-react';

// Avoid barrel imports that increase bundle size
// Avoid: import * as Icons from 'lucide-react';
```

### 3. Runtime Performance
```typescript
// Memoize style calculations
const buttonStyles = useMemo(() => 
  cn(
    "inline-flex items-center justify-center rounded-md text-sm font-medium",
    variant === 'primary' && "bg-primary text-primary-foreground",
    variant === 'outline' && "border border-input hover:bg-accent"
  ), 
  [variant]
);
```

## Brand Guidelines

### 1. Visual Identity
- **Primary Color**: Professional dark (#1a1a1a)
- **Accent Color**: Subtle gray (#f9fafb)
- **Success Color**: Green (#10b981)
- **Warning Color**: Orange (#f59e0b)
- **Error Color**: Red (#ef4444)

### 2. Logo Usage
```typescript
// Logo component with proper sizing
<div className="flex items-center gap-2">
  <div className="w-8 h-8 bg-primary rounded" />
  <span className="font-headline font-bold text-xl">leaf.io</span>
</div>
```

### 3. Voice & Tone in UI Text
- **Helpful**: Clear instructions and feedback
- **Professional**: Business-appropriate language
- **Concise**: Minimal yet informative text
- **Consistent**: Standardized terminology

## Testing Guidelines

### 1. Visual Regression Testing
```typescript
// Component visual testing
describe('ProductCard Component', () => {
  it('renders correctly with all props', () => {
    render(<ProductCard {...mockProps} />);
    expect(screen.getByTestId('product-card')).toMatchSnapshot();
  });
});
```

### 2. Accessibility Testing
```typescript
// Accessibility compliance testing
import { axe, toHaveNoViolations } from 'jest-axe';

expect.extend(toHaveNoViolations);

test('ProductForm is accessible', async () => {
  const { container } = render(<ProductForm />);
  const results = await axe(container);
  expect(results).toHaveNoViolations();
});
```

This styling guide ensures consistency, accessibility, and maintainability across the entire Leaf.io application while providing clear guidelines for future development.