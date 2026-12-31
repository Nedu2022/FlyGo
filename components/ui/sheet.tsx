"use client";

import { X } from "lucide-react";
import { useEffect, useLayoutEffect, useRef, useState, type PointerEvent, type ReactNode } from "react";
import { createPortal } from "react-dom";

/** Matches the exit transition of `.sheet` in globals.css. */
const EXIT_MS = 340;

type SheetProps = {
  open: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
  /** Stays pinned under the scrolling body, clear of the home indicator. */
  footer?: ReactNode;
  /** Fills the screen height, for searchable or long lists. */
  tall?: boolean;
  /** Classes for the scrolling body. */
  bodyClass?: string;
};

/**
 * The one bottom sheet every phone picker uses. Built on <dialog>, so focus
 * trapping, Esc and the inert page behind it come from the browser. Closes by
 * the X, a tap outside, or dragging the header down. Mark a control with
 * `data-autofocus` to start there.
 */
export function Sheet(props: SheetProps) {
  const [mounted, setMounted] = useState(false);
  if (props.open && !mounted) setMounted(true);
  if (!mounted) return null;
  return createPortal(<SheetDialog {...props} onExited={() => setMounted(false)} />, document.body);
}

function SheetDialog({
  open,
  onClose,
  title,
  children,
  footer,
  tall = false,
  bodyClass = "px-5 pb-5",
  onExited,
}: SheetProps & { onExited: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const drag = useRef<{ y: number; at: number } | null>(null);

  // A layout effect runs inside the tap that opened the sheet, which is what
  // lets iOS raise the keyboard for an autofocused field.
  useLayoutEffect(() => {
    const el = dialog.current;
    if (!el) return;
    if (open && !el.open) {
      el.showModal();
      (el.querySelector<HTMLElement>("[data-autofocus]") ?? el).focus();
    } else if (!open && el.open) {
      el.close();
    }
  }, [open]);

  const exited = useRef(onExited);
  useEffect(() => {
    exited.current = onExited;
  });
  useEffect(() => {
    if (open) return;
    const timer = window.setTimeout(() => exited.current(), EXIT_MS);
    return () => window.clearTimeout(timer);
  }, [open]);

  const move = (event: PointerEvent) => {
    if (!drag.current || !dialog.current) return;
    const by = Math.max(0, event.clientY - drag.current.y);
    dialog.current.style.transition = "none";
    dialog.current.style.transform = `translateY(${by}px)`;
  };
  const release = (event: PointerEvent) => {
    const from = drag.current;
    drag.current = null;
    if (!from || !dialog.current) return;
    dialog.current.style.transition = "";
    dialog.current.style.transform = "";
    const by = event.clientY - from.y;
    const speed = by / Math.max(1, event.timeStamp - from.at);
    if (event.type === "pointerup" && (by > 120 || (by > 24 && speed > 0.5))) onClose();
  };

  return (
    <dialog
      ref={dialog}
      data-sheet
      tabIndex={-1}
      aria-label={title}
      className={`sheet ${tall ? "h-[calc(100dvh-2.5rem)]" : ""}`}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
      // React bubbles these from a sheet opened inside this one; only answer our own.
      onCancel={(event) => {
        if (event.target !== event.currentTarget) return;
        event.preventDefault();
        onClose();
      }}
      onClose={(event) => {
        if (open && event.target === event.currentTarget) onClose();
      }}
    >
      <div
        className="shrink-0 cursor-grab touch-none select-none"
        onPointerDown={(event) => {
          if ((event.target as HTMLElement).closest("button")) return;
          drag.current = { y: event.clientY, at: event.timeStamp };
          event.currentTarget.setPointerCapture(event.pointerId);
        }}
        onPointerMove={move}
        onPointerUp={release}
        onPointerCancel={release}
      >
        <span aria-hidden="true" className="mx-auto mt-2 block h-1 w-9 rounded-full bg-line" />
        <div className="flex items-center justify-between gap-4 pb-2 pl-5 pr-3 pt-1">
          <h2 className="text-h3 font-bold tracking-tight text-ink">{title}</h2>
          <button
            type="button"
            aria-label="Close"
            onClick={onClose}
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-ink"
          >
            <X size={22} strokeWidth={2} aria-hidden="true" />
          </button>
        </div>
      </div>

      <div className={`min-h-0 flex-1 overflow-y-auto overscroll-contain ${bodyClass}`}>{children}</div>

      {footer ? (
        <div className="shrink-0 border-t border-line bg-white px-5 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-3">
          {footer}
        </div>
      ) : (
        <div className="h-[env(safe-area-inset-bottom)] shrink-0" />
      )}
    </dialog>
  );
}
