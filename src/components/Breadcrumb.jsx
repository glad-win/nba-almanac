import { useState, useRef, useEffect } from "react";
import { Link } from "react-router-dom";
import { IconChevronDown, IconSun, IconMoon } from "@tabler/icons-react";
import SearchBar from "./SearchBar";
import { useTheme } from "../context/ThemeContext";

function DropdownItem({ label, active, onClick }) {
  return (
    <button
      onClick={onClick}
      className={`w-full text-left px-4 py-2 text-sm transition-colors hover:bg-(--bg-sk) tabular-nums ${
        active ? "text-(--tx-primary) font-semibold" : "text-(--tx-6)"
      }`}>
      {label}
    </button>
  );
}

export default function Breadcrumb({ items }) {
  const [openIndex, setOpenIndex] = useState(null);
  const ref = useRef(null);
  const { theme, toggleTheme } = useTheme();

  useEffect(() => {
    function handleClick(e) {
      if (ref.current && !ref.current.contains(e.target)) setOpenIndex(null);
    }
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  return (
    <nav
      ref={ref}
      className="sticky top-0 z-10 flex items-center gap-2 px-6 py-4 bg-(--bg) text-sm">
      <div className="flex-1 flex items-center gap-2 min-w-0">
        {items.map((item, i) => (
          <span key={i} className="flex items-center gap-2 relative">
            {i > 0 && <span className="text-(--bd-m)">/</span>}
            {item.dropdown ? (
              <>
                <button
                  onClick={() => setOpenIndex(openIndex === i ? null : i)}
                  className="flex items-center gap-1 text-(--tx-2) font-semibold hover:text-(--tx-primary) transition-colors">
                  {item.label}
                  <IconChevronDown
                    size={13}
                    className={`text-(--tx-9) transition-transform ${openIndex === i ? "rotate-180" : ""}`}
                  />
                </button>
                {openIndex === i && (
                  <div className="absolute top-full left-0 mt-2 w-36 bg-(--bg-dd) border border-(--bd) rounded-xl shadow-xl overflow-hidden overflow-y-auto max-h-64">
                    {item.dropdown.options.map((opt) => (
                      <DropdownItem
                        key={opt.value}
                        label={opt.label}
                        active={opt.value === item.dropdown.active}
                        onClick={() => {
                          item.dropdown.onSelect(opt.value);
                          setOpenIndex(null);
                        }}
                      />
                    ))}
                  </div>
                )}
              </>
            ) : item.to ? (
              <Link
                to={item.to}
                className="text-(--tx-9) hover:text-(--tx-6) transition-colors">
                {item.label}
              </Link>
            ) : (
              <span className="text-(--tx-2) font-semibold">{item.label}</span>
            )}
          </span>
        ))}
      </div>

      <SearchBar />

      <button
        onClick={toggleTheme}
        className="w-7 h-7 flex items-center justify-center rounded border border-(--bd-s) text-(--tx-8) hover:text-(--tx-primary) hover:border-(--bd-a) transition-colors ml-1 shrink-0"
      >
        {theme === 'dark' ? <IconSun size={14} /> : <IconMoon size={14} />}
      </button>
    </nav>
  );
}
