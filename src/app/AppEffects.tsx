import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import { useAppSelector } from "@/store/hooks";
import { selectTheme, selectTs } from "@/store/selectors";

/** Renders nothing; keeps the document in step with app state (theme, TypeScript mode) and scrolls to top on navigation. */
export function AppEffects() {
  const theme = useAppSelector(selectTheme);
  const ts = useAppSelector(selectTs);
  const { pathname } = useLocation();

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    document.querySelector('meta[name="theme-color"]')?.setAttribute("content", theme === "dark" ? "#0a0b0d" : "#f8fafc");
  }, [theme]);

  useEffect(() => {
    document.body.classList.toggle("ts-mode", ts);
  }, [ts]);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return null;
}
