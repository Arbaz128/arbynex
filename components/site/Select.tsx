"use client";

import { useEffect, useId, useRef, useState, type KeyboardEvent } from "react";
import { Check, ChevronDown } from "lucide-react";

/**
 * Brand-styled single select (WAI-ARIA "select-only combobox" pattern).
 * Submits through a hidden input, so it works inside a plain <form>/Server Action.
 * Keys: Enter/Space/ArrowDown open, arrows move, Home/End, type-ahead, Enter selects, Esc/Tab close.
 */
export function Select({
  id,
  name,
  options,
  placeholder,
  defaultValue = "",
  labelId,
}: {
  id: string;
  name: string;
  options: readonly string[];
  placeholder: string;
  defaultValue?: string;
  /** id of the visible <label>, used for aria-labelledby. */
  labelId: string;
}) {
  const [value, setValue] = useState(defaultValue);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(Math.max(0, options.indexOf(defaultValue)));
  const rootRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const typed = useRef({ text: "", at: 0 });
  const listId = useId();

  // Close on outside click.
  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", onDown);
    return () => document.removeEventListener("mousedown", onDown);
  }, [open]);

  // Keep the active option in view.
  useEffect(() => {
    if (!open) return;
    listRef.current?.querySelector<HTMLElement>(`[data-index="${active}"]`)?.scrollIntoView({ block: "nearest" });
  }, [open, active]);

  const choose = (i: number) => {
    setValue(options[i]);
    setActive(i);
    setOpen(false);
    buttonRef.current?.focus();
  };

  const onKeyDown = (e: KeyboardEvent<HTMLButtonElement>) => {
    const last = options.length - 1;
    switch (e.key) {
      case "ArrowDown":
        e.preventDefault();
        if (!open) setOpen(true);
        else setActive((a) => Math.min(last, a + 1));
        return;
      case "ArrowUp":
        e.preventDefault();
        if (!open) setOpen(true);
        else setActive((a) => Math.max(0, a - 1));
        return;
      case "Home":
        if (open) { e.preventDefault(); setActive(0); }
        return;
      case "End":
        if (open) { e.preventDefault(); setActive(last); }
        return;
      case "Enter":
      case " ":
        e.preventDefault();
        if (open) choose(active);
        else setOpen(true);
        return;
      case "Escape":
        if (open) { e.preventDefault(); setOpen(false); }
        return;
      case "Tab":
        setOpen(false);
        return;
      default:
        if (e.key.length === 1 && /\S/.test(e.key)) {
          const now = Date.now();
          typed.current.text = (now - typed.current.at > 600 ? "" : typed.current.text) + e.key.toLowerCase();
          typed.current.at = now;
          const hit = options.findIndex((o) => o.toLowerCase().startsWith(typed.current.text));
          if (hit >= 0) {
            setActive(hit);
            if (!open) setValue(options[hit]);
          }
        }
    }
  };

  return (
    <div ref={rootRef} className="relative mt-2">
      <input type="hidden" name={name} value={value} />
      <button
        ref={buttonRef}
        id={id}
        type="button"
        role="combobox"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listId}
        aria-labelledby={`${labelId} ${id}`}
        aria-activedescendant={open ? `${listId}-${active}` : undefined}
        onClick={() => setOpen((o) => !o)}
        onKeyDown={onKeyDown}
        className={`flex h-12 w-full items-center justify-between gap-3 rounded-[10px] border bg-ink px-3.5 text-left text-[16px] transition-colors focus:outline-none focus-visible:border-signal ${
          open ? "border-signal" : "border-line hover:border-line-strong"
        } ${value ? "text-white" : "text-slate"}`}
      >
        <span className="truncate">{value || placeholder}</span>
        <ChevronDown size={18} strokeWidth={1.5} aria-hidden className={`shrink-0 text-slate transition-transform duration-150 ${open ? "rotate-180" : ""}`} />
      </button>

      <ul
        ref={listRef}
        id={listId}
        role="listbox"
        aria-labelledby={labelId}
        hidden={!open}
        className="scroll-thin absolute inset-x-0 top-[calc(100%+6px)] z-20 max-h-72 overflow-y-auto rounded-[12px] border border-line-strong bg-graphite p-1.5 shadow-[0_12px_32px_rgb(0_0_0/0.45)]"
      >
        {options.map((o, i) => {
          const selected = o === value;
          return (
            <li
              key={o}
              id={`${listId}-${i}`}
              data-index={i}
              role="option"
              aria-selected={selected}
              // mousemove, not mouseenter: scrolling the list under a still pointer must not steal the keyboard selection.
              onMouseMove={() => active !== i && setActive(i)}
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => choose(i)}
              className={`flex min-h-11 cursor-pointer items-center justify-between gap-3 rounded-[8px] px-3 text-[15px] transition-colors ${
                i === active ? "bg-ink text-white" : "text-body"
              } ${selected ? "text-signal" : ""}`}
            >
              {o}
              {selected && <Check size={16} strokeWidth={2} aria-hidden className="shrink-0 text-signal" />}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
