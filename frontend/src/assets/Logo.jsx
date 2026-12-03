export default function Logo({ className = '', showText = true, size = 'md' }) {
  const iconSizes = {
    sm: 'w-7 h-7',
    md: 'w-8 h-8',
    lg: 'w-10 h-10',
  };

  const textSizes = {
    sm: 'text-lg',
    md: 'text-xl',
    lg: 'text-2xl',
  };

  return (
    <span className={`inline-flex items-center gap-2.5 select-none ${className}`}>
      <svg
        className={iconSizes[size] || iconSizes.md}
        viewBox="0 0 36 36"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        <rect width="36" height="36" rx="10" fill="#635BFF" />
        <path
          d="M15.2 21.8L12.6 24.4C11.1 25.9 8.7 25.9 7.2 24.4C5.7 22.9 5.7 20.5 7.2 19L11.4 14.8C12.9 13.3 15.3 13.3 16.8 14.8"
          stroke="white"
          strokeWidth="2.4"
          strokeLinecap="round"
        />
        <path
          d="M20.8 14.2L23.4 11.6C24.9 10.1 27.3 10.1 28.8 11.6C30.3 13.1 30.3 15.5 28.8 17L24.6 21.2C23.1 22.7 20.7 22.7 19.2 21.2"
          stroke="#DBEAFE"
          strokeWidth="2.4"
          strokeLinecap="round"
        />
        <path d="M14.5 21.5L21.5 14.5" stroke="white" strokeWidth="2.4" strokeLinecap="round" />
      </svg>
      {showText && (
        <span className={`font-bold tracking-tight text-[#172033] ${textSizes[size] || textSizes.md}`}>
          Clipo
        </span>
      )}
    </span>
  );
}
