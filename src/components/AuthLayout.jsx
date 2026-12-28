import { useSelector } from "react-redux";
import { Navigate, Outlet } from "react-router-dom";

export default function AuthLayout({ authentication = true }) {
  const user = useSelector((state) => state.auth.userData);
  if (Boolean(user) !== authentication) {
    return <Navigate replace to={user ? "/" : "/login"} />;
  }
  return <Outlet key={user?.$id} />;
}
