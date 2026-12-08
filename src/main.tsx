import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { Provider } from "react-redux";
import { RouterProvider } from "react-router-dom";
import { createAppRouter } from "@/app/router";
import { makeStore } from "@/store";
import { attachPersistence, loadPreloadedState } from "@/store/persistence";
import "@fontsource-variable/space-grotesk";
import "@/styles/index.css";

const store = makeStore(loadPreloadedState());
attachPersistence(store);

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <Provider store={store}>
      <RouterProvider router={createAppRouter()} />
    </Provider>
  </StrictMode>,
);
