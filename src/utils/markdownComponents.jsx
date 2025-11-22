/**
 * Utility functions for creating theme-aware markdown components
 * Simplifies the Message component by reducing repetitive code
 */

/**
 * Get theme-aware text color classes
 */
export const getTextColor = (theme, variant = 'default') => {
  if (theme === "light") {
    return variant === 'bold' ? "text-gray-900" : "text-gray-900";
  }
  return variant === 'bold' ? "text-white" : "text-gray-100";
};

/**
 * Get theme-aware border color classes
 */
export const getBorderColor = (theme) => {
  return theme === "light" ? "border-gray-300" : "border-gray-600";
};

/**
 * Get theme-aware background color classes
 */
export const getBgColor = (theme, variant = 'default') => {
  if (theme === "light") {
    return variant === 'header' ? "bg-gray-100" : "bg-gray-200";
  }
  return variant === 'header' ? "bg-gray-800" : "bg-gray-700";
};

/**
 * Factory function to create a simple themed component
 */
export const createThemedComponent = (tag, baseClasses, theme, options = {}) => {
  const { textVariant, additionalClasses = '' } = options;
  const textColor = getTextColor(theme, textVariant);
  const className = `${baseClasses} ${textColor} ${additionalClasses}`.trim();
  
  return ({ node, children, ...props }) => {
    const Component = tag;
    return <Component className={className} {...props}>{children}</Component>;
  };
};

/**
 * Create markdown components with theme support
 * Returns a components object ready for ReactMarkdown
 */
export const createMarkdownComponents = (theme, isStreaming, markdownRef) => {
  const isLight = theme === "light";
  
  return {
    // Headings
    h1: createThemedComponent('h1', 'text-2xl font-bold mb-2 mt-2.5 first:mt-0', theme, { textVariant: 'default' }),
    h2: createThemedComponent('h2', 'text-xl font-bold mb-1.5 mt-2.5 first:mt-0', theme, { textVariant: 'default' }),
    h3: createThemedComponent('h3', 'text-lg font-semibold mb-1.5 mt-2 first:mt-0', theme, { textVariant: 'default' }),
    
    // Paragraphs
    p: ({ node, children, ...props }) => (
      <p 
        className={`leading-relaxed mb-3 last:mb-0 text-base ${getTextColor(theme)}`}
        data-last-paragraph={isStreaming ? "true" : undefined}
        {...props}
      >
        {children}
      </p>
    ),
    
    // Lists
    ul: createThemedComponent('ul', 'list-disc list-inside mb-3 space-y-1 text-base', theme),
    ol: createThemedComponent('ol', 'list-decimal list-inside mb-3 space-y-1 text-base', theme),
    li: createThemedComponent('li', 'ml-4', theme),
    
    // Text formatting
    strong: createThemedComponent('strong', 'font-bold', theme, { textVariant: 'bold' }),
    em: createThemedComponent('em', 'italic', theme),
    
    // Code blocks
    code: ({ node, inline, ...props }) => {
      if (inline) {
        return (
          <code className={`px-1.5 py-0.5 rounded text-sm font-mono ${
            isLight ? "bg-gray-200 text-gray-800" : "bg-gray-700 text-gray-200"
          }`} {...props} />
        );
      }
      return (
        <code className={`block p-2.5 rounded-lg text-sm font-mono overflow-x-auto mb-2.5 ${
          isLight ? "bg-gray-200 text-gray-800" : "bg-gray-700 text-gray-200"
        }`} {...props} />
      );
    },
    
    pre: ({ node, ...props }) => (
      <pre className="mb-2.5 overflow-x-auto" {...props} />
    ),
    
    // Tables
    table: ({ node, ...props }) => (
      <div className="overflow-x-auto mb-2.5">
        <table className={`min-w-full border-collapse text-base ${getBorderColor(theme)}`} {...props} />
      </div>
    ),
    
    thead: ({ node, ...props }) => (
      <thead className={getBgColor(theme, 'header')} {...props} />
    ),
    
    tbody: ({ node, ...props }) => (
      <tbody {...props} />
    ),
    
    tr: ({ node, ...props }) => (
      <tr className={`border-b ${getBorderColor(theme)}`} {...props} />
    ),
    
    th: ({ node, ...props }) => (
      <th className={`px-3 py-2 text-left font-semibold text-sm ${getTextColor(theme, 'bold')} border-r ${getBorderColor(theme)}`} {...props} />
    ),
    
    td: ({ node, ...props }) => (
      <td className={`px-3 py-2 text-sm ${getTextColor(theme)} border-r ${getBorderColor(theme)}`} {...props} />
    ),
    
    // Blockquotes
    blockquote: ({ node, ...props }) => (
      <blockquote className={`border-l-4 pl-3.5 my-2.5 italic text-base ${
        isLight ? "border-gray-400 text-gray-700" : "border-gray-500 text-gray-300"
      }`} {...props} />
    ),
    
    // Links
    a: ({ node, ...props }) => (
      <a className="text-primary underline hover:opacity-80" {...props} />
    ),
    
    // Horizontal rule
    hr: ({ node, ...props }) => (
      <hr className={`my-4 ${getBorderColor(theme)}`} {...props} />
    ),
  };
};

