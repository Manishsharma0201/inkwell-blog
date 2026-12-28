import { useState } from "react";
import { useDispatch } from "react-redux";
import authService from "../../appwrite/auth";
import { logout } from "../../store/authSlice";

export default function LogoutBtn() {
  const dispatch = useDispatch();
  const [pending, setPending] = useState(false);
  async function signOut() {
    setPending(true);
    try {
      await authService.logout();
      dispatch(logout());
      localStorage.setItem("inkwell:logout", String(Date.now()));
    } catch {
      setPending(false);
      alert("Could not confirm sign out. Check your connection and try again.");
    }
  }
  return (
    <button disabled={pending} onClick={signOut}>
      {pending ? "Signing out…" : "Sign out"}
    </button>
  );
}
