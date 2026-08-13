import { useEffect } from "react";
import { useLocation } from "react-router-dom";

/**
 * Scrolls the window to the top every time the route changes.
 * React Router keeps the browser's natural scroll position on
 * navigation, so without this, a new page can open mid-scroll
 * (e.g. near the footer) if the previous page was scrolled down.
 */
export default function ScrollTop() {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: "instant" });
  }, [pathname]);

  return null;
}
