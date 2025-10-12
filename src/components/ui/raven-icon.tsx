import * as React from "react";

const RavenIcon = React.forwardRef<SVGSVGElement, React.SVGProps<SVGSVGElement>>(
  (props, ref) => {
    return (
      <svg
        ref={ref}
        viewBox="0 0 64 64"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        {...props}
      >
        {/* Raven body */}
        <path
          d="M32 8C22 8 14 16 14 26C14 36 22 44 32 44C42 44 50 36 50 26C50 16 42 8 32 8Z"
          fill="currentColor"
        />
        {/* Raven head */}
        <path
          d="M32 12C25 12 19 18 19 25C19 32 25 38 32 38C39 38 45 32 45 25C45 18 39 12 32 12Z"
          fill="currentColor"
        />
        {/* Raven beak */}
        <path
          d="M45 25L55 28L45 31L42 28L45 25Z"
          fill="#333333"
        />
        {/* Raven eye */}
        <circle
          cx="35"
          cy="23"
          r="2"
          fill="#FFFFFF"
        />
        {/* Raven wing */}
        <path
          d="M20 26C15 26 12 30 12 35C12 40 15 44 20 44C25 44 28 40 28 35C28 30 25 26 20 26Z"
          fill="currentColor"
        />
        {/* Raven tail feathers */}
        <path
          d="M15 35L8 32L15 38L18 35L15 35Z"
          fill="currentColor"
        />
        {/* Raven leg */}
        <path
          d="M28 44L26 52L24 52L26 44L28 44Z"
          fill="#333333"
        />
        <path
          d="M36 44L34 52L32 52L34 44L36 44Z"
          fill="#333333"
        />
        {/* Mysterious glow effect */}
        <circle
          cx="32"
          cy="25"
          r="15"
          fill="none"
          stroke="currentColor"
          strokeWidth="0.5"
          opacity="0.3"
        />
      </svg>
    );
  }
);

RavenIcon.displayName = "RavenIcon";

export { RavenIcon };