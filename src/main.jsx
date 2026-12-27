import { StrictMode, lazy, Suspense } from "react";
import ReactDOM from "react-dom/client";
import { Provider } from "react-redux";
import {
  RouterProvider,
  createBrowserRouter,
  Navigate,
} from "react-router-dom";
import store from "./store/store";
import App from "./App";
import AuthLayout from "./components/AuthLayout";
import Account from "./pages/Account";
import "./index.css";
import "./features.css";
const Home = lazy(() => import("./pages/Home"));
const Post = lazy(() => import("./pages/Post"));
const Dashboard = lazy(() => import("./pages/Dashboard"));
const Write = lazy(() => import("./components/post-form/PostForm"));
const router = createBrowserRouter([
  {
    path: "/",
    element: <App />,
    errorElement: (
      <main>
        <h1>Something went wrong</h1>
        <p>
          <a href="/">Return home</a>
        </p>
      </main>
    ),
    children: [
      {
        element: <AuthLayout authentication={false} />,
        children: [
          { path: "login", element: <Account key="login" /> },
          { path: "signup", element: <Account key="signup" /> },
        ],
      },
      {
        element: <AuthLayout />,
        children: [
          { index: true, element: <Home key="discover" /> },
          { path: "library", element: <Home key="library" /> },
          { path: "all-posts", element: <Navigate replace to="/" /> },
          { path: "dashboard", element: <Dashboard /> },
          { path: "add-post", element: <Write /> },
          { path: "edit-post/:slug", element: <Write /> },
          { path: "post/:slug", element: <Post /> },
          {
            path: "*",
            element: (
              <section className="empty">
                <h1>Page not found</h1>
                <p>
                  <a href="/">Find a story</a>
                </p>
              </section>
            ),
          },
        ],
      },
    ],
  },
]);
ReactDOM.createRoot(document.getElementById("root")).render(
  <StrictMode>
    <Provider store={store}>
      <Suspense fallback={<main role="status">Loading…</main>}>
        <RouterProvider router={router} />
      </Suspense>
    </Provider>
  </StrictMode>,
);
