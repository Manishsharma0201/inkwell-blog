import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { useDispatch } from "react-redux";
import { ArrowRight, Eye, EyeOff } from "lucide-react";
import { useForm } from "react-hook-form";
import auth from "../appwrite/auth";
import { login } from "../store/authSlice";

export default function Account() {
  const signup = useLocation().pathname === "/signup";
  const dispatch = useDispatch();
  const [shown, show] = useState(false);
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm();
  async function submit(data) {
    try {
      if (signup) await auth.createAccount(data);
      else await auth.login(data);
      const userData = await auth.getCurrentUser();
      if (!userData) throw Error();
      dispatch(login({ userData }));
    } catch (error) {
      setError("root", {
        message:
          error.code === 401
            ? "Check your email and password."
            : error.code === 409
              ? "Email already registered. Try signing in."
              : "Could not connect to your account. Please retry.",
      });
    }
  }
  return (
    <div className="account">
      <section className="art">
        <span>Inkwell journal &nbsp; / &nbsp; Vol. 01</span>
        <h1>
          A quiet place
          <br />
          for <em>big ideas.</em>
        </h1>
      </section>
      <form onSubmit={handleSubmit(submit)}>
        <small>{signup ? "Membership" : "Reader sign in"}</small>
        <h1>{signup ? "Join Inkwell" : "Welcome back"}</h1>
        <p>
          {signup
            ? "Create an account to read and publish stories."
            : "Sign in to pick up where you left off."}
        </p>
        {signup && (
          <label>
            Display name
            <input
              autoComplete="name"
              required
              {...register("name", {
                validate: (v) => !!v.trim() || "Enter a name",
              })}
            />
            {errors.name?.message}
          </label>
        )}
        <label>
          Email address
          <input
            placeholder="you@example.com"
            autoComplete="email"
            type="email"
            required
            {...register("email")}
          />
        </label>
        <label>
          Password
          <div className="password">
            <input
              type={shown ? "text" : "password"}
              required
              placeholder={
                signup ? "At least 8 characters" : "Enter your password"
              }
              autoComplete={signup ? "new-password" : "current-password"}
              minLength={signup ? 8 : 1}
              {...register("password")}
            />
            <button
              type="button"
              aria-label={shown ? "Hide password" : "Show password"}
              onClick={() => show(!shown)}
            >
              {shown ? <EyeOff /> : <Eye />}
            </button>
          </div>
        </label>
        {errors.root && <p role="alert">{errors.root.message}</p>}
        <button className="primary" disabled={isSubmitting}>
          {isSubmitting
            ? "Please wait…"
            : signup
              ? "Create account"
              : "Sign in"}{" "}
          <ArrowRight />
        </button>
        <p>
          {signup ? "Already a member?" : "New to Inkwell?"}{" "}
          <Link to={signup ? "/login" : "/signup"}>
            {signup ? "Sign in" : "Create an account"}
          </Link>
        </p>
      </form>
    </div>
  );
}
