"use client";

import { Suspense, useEffect, useRef } from "react";
import { usePathname, useSearchParams } from "next/navigation";

/** New pages start at the top; going back keeps the place you left. */
export function ScrollToTop() {
  return (
    <Suspense fallback={null}>
      <RouteScrollReset />
    </Suspense>
  );
}

function RouteScrollReset() {
  const pathname = usePathname();
  const search = useSearchParams().toString();

  const wentBack = useRef(false);

  useEffect(() => {
    const onPop = () => {
      wentBack.current = true;
    };
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, []);

  useEffect(() => {
    if (wentBack.current) {
      wentBack.current = false;
      return;
    }
    window.scrollTo({ top: 0, left: 0, behavior: "smooth" });
  }, [pathname, search]);

  return null;
}
