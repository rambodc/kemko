import type { ReactNode } from "react";

export type Navigate = (path: string) => void;

/** A normal link that the public site handles in-page (history.pushState), keeping modifier-clicks native. */
export function RouteLink({ to, navigate, children, className = "" }: { to: string; navigate: Navigate; children: ReactNode; className?: string }) {
  return (
    <a
      className={className}
      href={to}
      onClick={(event) => {
        if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
        event.preventDefault();
        navigate(to);
      }}
    >
      {children}
    </a>
  );
}
