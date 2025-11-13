/**
 * Utility function to generate button classes based on button style settings
 * @param {Object} buttonStyle - { shape: string, size: number }
 * @param {Object} options - Additional options like variant, baseClasses
 * @returns {string} - Combined Tailwind classes
 */
export const getButtonClasses = (buttonStyle, options = {}) => {
  const { shape = "rounded-lg", size = 1 } = buttonStyle || {};
  const { variant = "primary", baseClasses = "" } = options;

  // Size mappings
  const sizeClasses = {
    0: "px-3 py-1.5 text-xs", // Small
    1: "px-5 py-2 text-sm", // Medium
    2: "px-6 py-3 text-base", // Large
  };

  // Shape mappings
  const shapeClasses = {
    "rounded-lg": "rounded-lg",
    "rounded-full": "rounded-full",
    "rounded-full-outline": "rounded-full",
    "sharp": "rounded-none",
    "subtle": "rounded-lg",
  };

  // Variant styles
  const variantClasses = {
    primary: variant === "primary" 
      ? "bg-primary text-white hover:opacity-90"
      : "bg-primary text-white hover:opacity-90",
    outline: "border-2 border-primary text-primary hover:bg-blue-50 dark:hover:bg-blue-900/20",
    subtle: "text-primary hover:bg-blue-50 dark:hover:bg-blue-900/20",
  };

  // Determine variant based on shape
  let activeVariant = "primary";
  if (shape === "rounded-full-outline" || shape === "sharp") {
    activeVariant = "outline";
  } else if (shape === "subtle") {
    activeVariant = "subtle";
  }

  // Override if explicitly provided
  if (options.variant) {
    activeVariant = options.variant;
  }

  // Build classes
  const classes = [
    sizeClasses[size] || sizeClasses[1],
    shapeClasses[shape] || shapeClasses["rounded-lg"],
    variantClasses[activeVariant],
    "font-medium",
    "transition-all",
    "focus:outline-none",
    "focus:ring-2",
    "focus:ring-offset-2",
    "focus:ring-primary",
    baseClasses,
  ].filter(Boolean).join(" ");

  return classes;
};

/**
 * Get icon button classes (for circular icon buttons)
 * @param {Object} buttonStyle - { shape: string, size: number }
 * @returns {string} - Combined Tailwind classes
 */
export const getIconButtonClasses = (buttonStyle) => {
  const { size = 1, shape = "rounded-full" } = buttonStyle || {};
  
  const sizeClasses = {
    0: "w-7 h-7", // Small
    1: "w-9 h-9", // Medium (default)
    2: "w-11 h-11", // Large
  };

  const shapeClasses = {
    "rounded-lg": "rounded-lg",
    "rounded-full": "rounded-full",
    "rounded-full-outline": "rounded-full",
    "sharp": "rounded-none",
    "subtle": "rounded-lg",
  };

  // For outline and subtle variants, use different styling
  const isOutline = shape === "rounded-full-outline" || shape === "sharp";
  const isSubtle = shape === "subtle";

  // Icon size based on button size
  const iconSizeClasses = {
    0: "text-base", // Small
    1: "text-xl", // Medium (default)
    2: "text-2xl", // Large
  };

  const baseClasses = [
    sizeClasses[size] || sizeClasses[1],
    shapeClasses[shape] || "rounded-full",
    "flex items-center justify-center",
    "transition-all",
    "focus:outline-none",
    "focus:ring-2",
    "focus:ring-offset-2",
    "focus:ring-offset-surface-dark",
    "focus:ring-primary",
  ];

  if (isOutline) {
    baseClasses.push(
      "border-2 border-primary text-primary",
      "bg-transparent",
      "hover:bg-blue-50 dark:hover:bg-blue-900/20"
    );
  } else if (isSubtle) {
    baseClasses.push(
      "text-primary",
      "bg-transparent",
      "hover:bg-blue-50 dark:hover:bg-blue-900/20"
    );
  } else {
    baseClasses.push(
      "bg-primary text-white",
      "hover:opacity-90"
    );
  }

  return baseClasses.join(" ");
};

