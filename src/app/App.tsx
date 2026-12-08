import { Outlet } from "react-router-dom";
import { ApiDrawer } from "@/features/api-docs/ApiDrawer";
import { TopBar } from "@/features/layout/TopBar";
import { Toaster } from "@/features/layout/Toaster";
import { AppEffects } from "./AppEffects";

/** The page frame shared by every route: top bar, routed content, API drawer and toasts. */
export function App() {
  return (
    <>
      <AppEffects />
      <TopBar />
      <main className="mx-auto max-w-[1440px] px-6 pt-7 pb-16 max-sm:px-3 max-sm:pt-[18px] max-sm:pb-12">
        <Outlet />
      </main>
      <ApiDrawer />
      <Toaster />
    </>
  );
}
