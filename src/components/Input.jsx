function Input({
  label,
  type = "text",
  name,
  value,
  onChange,
  placeholder,
  required = false,
  error,
  helperText,
  className = "",
  autoFocus = false,
  disabled = false,
}) {
  return (
    <div className="w-full space-y-1.5 text-left">
      {label && (
        <label className="block text-xs font-medium text-gray-300">
          {label} {required && <span className="text-[#D9541E]">*</span>}
        </label>
      )}
      <input
        type={type}
        name={name}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        required={required}
        autoFocus={autoFocus}
        disabled={disabled}
        className={`w-full rounded-lg border bg-[#10261F] px-3.5 py-2.5 text-sm text-white placeholder-gray-500 outline-none transition focus:border-[#D9541E] focus:ring-1 focus:ring-[#D9541E] disabled:opacity-50 ${
          error ? "border-red-500/70" : "border-[#456556]"
        } ${className}`}
      />
      {error && <p className="text-xs text-red-400">{error}</p>}
      {helperText && !error && (
        <p className="text-xs text-gray-400">{helperText}</p>
      )}
    </div>
  );
}

export default Input;
