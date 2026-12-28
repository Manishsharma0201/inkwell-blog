import { useState, useEffect, useRef } from "react";
import { unstable_useBlocker as useBlocker } from "react-router-dom";

export default function useDraft(userId, post, image, busy) {
  const key = "draft:" + userId + ":" + (post ? "edit:" + post.$id : "new");
  const initial = JSON.stringify({
    title: post?.title || "",
    content: post?.content || "",
    status: post?.status || "inactive",
  });
  const [draft, set] = useState(() => JSON.parse(initial));
  const [backup, recover] = useState(() => localStorage.getItem(key));
  const [message, notify] = useState("");
  const saved = useRef(false);
  const value = JSON.stringify(draft);
  const dirty = value !== initial;
  const pending = useRef(null);
  useEffect(
    () => () => {
      if (pending.current && !saved.current) {
        try {
          localStorage.setItem(key, pending.current);
        } catch {
          // Storage may be unavailable during teardown.
        }
      }
    },
    [key],
  );
  const blocker = useBlocker(
    ({ nextLocation }) =>
      nextLocation.pathname !== "/login" &&
      !saved.current &&
      (dirty || !!image || busy),
  );
  useEffect(() => {
    if (blocker.state !== "blocked") return;
    if (
      !busy &&
      confirm(
        "Leave the editor? Text is saved locally when possible. Selected files must be chosen again.",
      )
    )
      blocker.proceed();
    else blocker.reset();
  }, [blocker, busy]);
  useEffect(() => {
    if (backup) return;
    pending.current = dirty ? value : null;
    if (!dirty) {
      localStorage.removeItem(key);
      notify("");
      return;
    }
    function persist() {
      if (!saved.current) localStorage.setItem(key, value);
    }
    function warn(event) {
      if (saved.current) return;
      event.preventDefault();
      event.returnValue = "";
    }
    notify("Saving locally…");
    const timer = setTimeout(() => {
      try {
        persist();
        notify("Text saved on this device");
      } catch {
        notify("Storage full. Copy your text before leaving.");
      }
    }, 600);
    window.addEventListener("pagehide", persist);
    window.addEventListener("beforeunload", warn);
    return () => {
      clearTimeout(timer);
      window.removeEventListener("pagehide", persist);
      window.removeEventListener("beforeunload", warn);
    };
  }, [key, dirty, value, backup]);
  function resolve(restore) {
    if (restore) set(JSON.parse(backup));
    else localStorage.removeItem(key);
    recover(null);
  }
  function finish() {
    saved.current = true;
    localStorage.removeItem(key);
  }
  return {
    draft,
    backup,
    resolve,
    finish,
    message,
    update: (patch) => set((prev) => ({ ...prev, ...patch })),
  };
}
