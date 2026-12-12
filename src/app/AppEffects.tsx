import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import { useAppSelector, useAppStore } from "@/store/hooks";
import { checkAchievements } from "@/store/thunks";
import { selectTheme, selectTs } from "@/store/selectors";

/** Renders nothing; keeps the document in step with app state (theme, TypeScript mode) and scrolls to top on navigation. */
export function AppEffects() {
  const theme = useAppSelector(selectTheme);
  const ts = useAppSelector(selectTs);
  const { pathname } = useLocation();
  const store = useAppStore();

  // Badges earned before badges existed (an older save, an import) are granted quietly, once, when the app starts
  useEffect(() => {
    store.dispatch(checkAchievements(true));
  }, [store]);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    document.querySelector('meta[name="theme-color"]')?.setAttribute("content", theme === "dark" ? "#09090e" : "#faf9fd");
  }, [theme]);

  useEffect(() => {
    document.body.classList.toggle("ts-mode", ts);
  }, [ts]);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return null;
}
