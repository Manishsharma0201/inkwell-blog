import { useState, useEffect } from "react";
import { useDispatch } from "react-redux";
import authService from "./appwrite/auth";
import { login, logout } from "./store/authSlice";
import Header from "./components/Header/Header";
import { Outlet } from "react-router-dom";

export default function App() {
  const [state, setState] = useState("loading");
  const dispatch = useDispatch();
  useEffect(() => {
    let current = true;
    function endSession() {
      current = false;
      dispatch(logout());
      setState("ready");
    }
    function sync(event) {
      if (event.key === "inkwell:logout") endSession();
    }
    window.addEventListener("storage", sync);
    window.addEventListener("session-expired", endSession);
    authService
      .getCurrentUser()
      .then((userData) => {
        if (!current) return;
        dispatch(userData ? login({ userData }) : logout());
        setState("ready");
      })
      .catch(() => current && setState("error"));
    return () => {
      current = false;
      window.removeEventListener("storage", sync);
      window.removeEventListener("session-expired", endSession);
    };
  }, [dispatch]);
  if (state === "loading") return <main role="status">Checking session…</main>;
  if (state === "error")
    return (
      <main>
        Could not verify your session.{" "}
        <button onClick={() => location.reload()}>Retry</button>
      </main>
    );
  return (
    <>
      <Header />
      <main>
        <Outlet />
      </main>
    </>
  );
}
