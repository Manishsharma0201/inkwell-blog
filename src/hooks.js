import { useState, useEffect, useCallback } from "react";
import { useSelector } from "react-redux";
import service from "./appwrite/config";
import { describe } from "./articles";
export function useUser() {
  return useSelector((s) => s.auth.userData);
}
export function useArticles(mine = false, id = null) {
  const user = useUser();
  const [result, setResult] = useState({});
  const [attempt, setAttempt] = useState(0);
  const key = JSON.stringify([user.$id, mine, id, attempt]);
  useEffect(() => {
    let active = true;
    const load = async () => {
      if (id) {
        const post = await service.getPost(id);
        if (post.userId !== user.$id && (mine || post.status !== "active"))
          throw Error();
        return [post];
      }
      return service.list(mine, user.$id);
    };
    load()
      .then((posts) => {
        if (active) setResult({ key, posts: posts.map(describe) });
      })
      .catch(() => {
        if (active) setResult({ key, error: true });
      });
    return () => {
      active = false;
    };
  }, [key, id, mine, user.$id]);
  return {
    ...(result.key === key ? result : {}),
    retry: () => setAttempt((a) => a + 1),
  };
}
export function useShelf(name) {
  const key = "inkwell:" + useUser().$id + ":" + name;
  const read = useCallback(
    () => JSON.parse(localStorage.getItem(key) || "[]"),
    [key],
  );
  const [items, setItems] = useState(read);
  useEffect(() => {
    function sync() {
      setItems(read());
    }
    window.addEventListener("storage", sync);
    return () => window.removeEventListener("storage", sync);
  }, [read]);
  const change = useCallback(
    (id, toggle = true) => {
      const current = read();
      const other = current.filter((item) => item !== id);
      const next = toggle && current.includes(id) ? other : [id, ...other];
      localStorage.setItem(
        key,
        JSON.stringify(toggle ? next : next.slice(0, 30)),
      );
      setItems(next);
    },
    [key, read],
  );
  return [items, change];
}
