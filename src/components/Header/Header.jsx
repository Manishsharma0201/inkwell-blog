import { useState } from "react";
import { useSelector } from "react-redux";
import { Link, NavLink, useLocation } from "react-router-dom";
import { Feather, Moon, Sun, PenLine } from "lucide-react";
import LogoutBtn from "./LogoutBtn";

export default function Header() {
  const location = useLocation();
  const user = useSelector((s) => s.auth.userData);
  const [dark, setDark] = useState(
    document.documentElement.dataset.theme === "dark",
  );
  function toggle() {
    const theme = dark ? "light" : "dark";
    document.documentElement.dataset.theme = theme;
    localStorage.setItem("theme", theme);
    setDark(!dark);
  }
  return (
    <header>
      <nav>
        <Link className="brand" to="/">
          <Feather />
          Inkwell
        </Link>
        {user && (
          <div className="links">
            <NavLink to="/">Discover</NavLink>
            <NavLink to="/library">Library</NavLink>
            <NavLink to="/dashboard">My posts</NavLink>
          </div>
        )}
        <button className="icon" aria-label="Switch theme" onClick={toggle}>
          {dark ? <Sun /> : <Moon />}
        </button>
        {user ? (
          <>
            <Link className="primary" to="/add-post">
              <PenLine />
              Write
            </Link>
            <LogoutBtn />
          </>
        ) : (
          <Link to={location.pathname === "/signup" ? "/login" : "/signup"}>
            {location.pathname === "/signup" ? "Sign in" : "Join Inkwell"}
          </Link>
        )}
      </nav>
    </header>
  );
}
