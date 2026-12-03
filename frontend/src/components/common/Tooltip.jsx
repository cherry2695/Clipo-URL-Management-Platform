export default function Tooltip({ label, children, position = 'top' }) {
  const posClasses =
    position === 'bottom'
      ? 'top-full mt-1.5 left-1/2 -translate-x-1/2'
      : 'bottom-full mb-1.5 left-1/2 -translate-x-1/2';

  return (
    <span className="relative inline-flex group">
      {children}
      <span
        role="tooltip"
        className={`pointer-events-none opacity-0 group-hover:opacity-100 group-focus-within:opacity-100 transition-opacity duration-150 absolute z-30 whitespace-nowrap px-2 py-1 text-[11px] font-medium text-white bg-[#172033] rounded-md shadow-sm ${posClasses}`}
      >
        {label}
      </span>
    </span>
  );
}
