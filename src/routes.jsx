import { lazy } from "react";
export const Home = lazy(() => import("./pages/Home"));
export const Post = lazy(() => import("./pages/Post"));
export const Dashboard = lazy(() => import("./pages/Dashboard"));
export const Write = lazy(() => import("./components/post-form/PostForm"));
