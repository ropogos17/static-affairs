"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

export function MobileNavigation({ label, children }: { label: string; children: ReactNode }) {
  const [expanded, setExpanded] = useState(false);
  const toggle = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const button = toggle.current;
    const disclosure = panel.current;
    const desktop = document.getElementById("desktop-navigation");
    if (!button || !disclosure || !desktop) return;

    let mobileVisible = button.getClientRects().length > 0;
    let focusedControl: HTMLElement | null = null;

    const recordFocus = () => {
      const active = document.activeElement;
      focusedControl = active instanceof HTMLElement &&
        (active === button || disclosure.contains(active) || desktop.contains(active))
        ? active
        : null;
    };

    function clearFocus(event: FocusEvent) {
      // Keep the last control only when CSS hid it before the observer ran.
      if (focusedControl && event.target === focusedControl && focusedControl.getClientRects().length) {
        focusedControl = null;
      }
    }

    const observer = new ResizeObserver(() => {
      const visible = button.getClientRects().length > 0;
      if (visible === mobileVisible) return;
      mobileVisible = visible;
      if (!visible) setExpanded(false);

      if (!focusedControl || !document.hasFocus()) return;

      if (visible) {
        if (desktop.contains(focusedControl)) button.focus();
      } else if (focusedControl === button) {
        desktop.querySelector<HTMLAnchorElement>("a[href]")?.focus();
      } else if (focusedControl instanceof HTMLAnchorElement && disclosure.contains(focusedControl)) {
        const href = focusedControl.href;
        const links = Array.from(desktop.querySelectorAll<HTMLAnchorElement>("a[href]"));
        links.find((link) => link.href === href)?.focus();
      }
    });

    recordFocus();
    document.addEventListener("focusin", recordFocus);
    document.addEventListener("focusout", clearFocus);
    observer.observe(button);
    return () => {
      document.removeEventListener("focusin", recordFocus);
      document.removeEventListener("focusout", clearFocus);
      observer.disconnect();
    };
  }, []);

  useEffect(() => {
    if (!expanded) return;

    function dismissOnEscape(event: KeyboardEvent) {
      if (event.key !== "Escape" || event.defaultPrevented) return;

      if (panel.current?.contains(document.activeElement)) {
        toggle.current?.focus();
      }
      setExpanded(false);
    }

    function dismissOnOutsideClick(event: MouseEvent) {
      if (
        event.target instanceof Node &&
        !toggle.current?.contains(event.target) &&
        !panel.current?.contains(event.target)
      ) {
        setExpanded(false);
      }
    }

    window.addEventListener("keydown", dismissOnEscape);
    window.addEventListener("click", dismissOnOutsideClick);
    return () => {
      window.removeEventListener("keydown", dismissOnEscape);
      window.removeEventListener("click", dismissOnOutsideClick);
    };
  }, [expanded]);

  return (
    <>
      <button
        ref={toggle}
        type="button"
        aria-label={label}
        aria-expanded={expanded}
        aria-controls="mobile-navigation"
        onClick={() => setExpanded((open) => !open)}
        className="group inline-grid min-h-11 min-w-11 cursor-pointer place-items-center rounded-md border border-border-control text-foreground hover:bg-surface-muted aria-expanded:bg-surface-tint noscript:hidden header-wide:hidden"
      >
        <span aria-hidden="true" className="relative size-[20px]">
          <span className="absolute inset-x-0 top-[6px] h-[2px] rounded-full bg-current group-aria-expanded:top-[9px] group-aria-expanded:rotate-45" />
          <span className="absolute inset-x-0 bottom-[6px] h-[2px] rounded-full bg-current group-aria-expanded:bottom-[9px] group-aria-expanded:-rotate-45" />
        </span>
      </button>
      <div
        ref={panel}
        id="mobile-navigation"
        hidden={!expanded}
        onClick={(event) => {
          if (event.target instanceof Element && event.target.closest("a[href]")) {
            setExpanded(false);
          }
        }}
        className="basis-full border-t border-border-subtle pt-[8px] header-wide:hidden"
      >
        {children}
      </div>
    </>
  );
}
