import { createHashRouter, Navigate, type RouteObject } from "react-router-dom";
import { BadgesPage } from "@/features/badges/BadgesPage";
import { HandbookArticle } from "@/features/handbook/HandbookArticle";
import { HandbookHome } from "@/features/handbook/HandbookHome";
import { InterviewPage } from "@/features/interview/InterviewPage";
import { MapPage } from "@/features/map/MapPage";
import { PlaygroundPage } from "@/features/playground/PlaygroundPage";
import { ChallengePage } from "@/features/world/challenge/ChallengePage";
import { LessonPage } from "@/features/world/lesson/LessonPage";
import { WorldIndexRedirect } from "@/features/world/WorldIndexRedirect";
import { WorldLayout } from "@/features/world/WorldLayout";
import { App } from "./App";

/** The route table. Tests mount it with a memory router; the app uses `createAppRouter`. */
export const routes: RouteObject[] = [
  {
    path: "/",
    element: <App />,
    children: [
      { index: true, element: <MapPage /> },
      { path: "playground", element: <PlaygroundPage /> },
      { path: "interview", element: <InterviewPage /> },
      { path: "badges", element: <BadgesPage /> },
      { path: "handbook", element: <HandbookHome /> },
      { path: "handbook/:slug", element: <HandbookArticle /> },
      {
        path: "w/:worldId",
        element: <WorldLayout />,
        children: [
          { index: true, element: <WorldIndexRedirect /> },
          { path: "lesson", element: <LessonPage /> },
          { path: "c/:challengeId", element: <ChallengePage /> },
        ],
      },
      { path: "*", element: <Navigate to="/" replace /> },
    ],
  },
];

/**
 * Hash routes (#/w/4/c/w4-03) keep the same URLs as the original version and work on any static host,
 * with no server-side rewrites needed.
 */
export const createAppRouter = () => createHashRouter(routes);
