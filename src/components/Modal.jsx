import { useEffect } from "react";

function Modal({
  isOpen,
  onClose,
  title,
  children,
  maxWidth = "max-w-md",
  zIndex = "z-50",
}) {
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === "Escape" && isOpen) {
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className={`fixed inset-0 ${zIndex} flex items-end py-7 justify-center px-7 bg-black/60 backdrop-blur-sm animate-fadeIn`}
    >
      {/* Backdrop */}
      <div className="fixed inset-0" onClick={onClose} aria-hidden="true" />

      {/* Modal Card */}
      <div
        className={`relative w-full ${maxWidth} rounded-2xl bg-[#F3EEE3] border border-[#456556] p-6 text-white shadow-2xl transition-all scale-100 z-10 `}
      >
        {/* Header */}
        <div className="flex items-center justify-between ">
          <h3 className="text-lg font-bold text-[#D9541E] tracking-wide">{title}</h3>
          <button
            onClick={onClose}
            className="rounded-lg p-1 text-gray-400 hover:text-white hover:bg-[#10261F] transition text-sm"
            title="Close"
          >
            ✕
          </button>
        </div>

        {/* Content Body */}
        <div>{children}</div>
      </div>
    </div>
  );
}

export default Modal;
