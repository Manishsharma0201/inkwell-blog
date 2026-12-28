import { useEffect, useState } from "react";
import { Link, useSearchParams, useLocation } from "react-router-dom";
import { Grid2X2, List, Search } from "lucide-react";
import PostCard from "../components/PostCard";
import { useArticles, useShelf } from "../hooks";
export default function Home() {
  const library = useLocation().pathname === "/library";
  const [params, set] = useSearchParams();
  const [saved, toggle] = useShelf("saved");
  const [recent] = useShelf("recent");
  const { posts, error, retry } = useArticles();
  const q = params.get("q") || "";
  const [input, type] = useState(q);
  useEffect(() => type(q), [q]);
  useEffect(() => {
    if (input === q) return;
    const timer = setTimeout(
      () =>
        set(
          (prev) => {
            prev.set("q", input);
            prev.delete("page");
            return prev;
          },
          { replace: true },
        ),
      300,
    );
    return () => clearTimeout(timer);
  }, [input, q, set]);
  if (error)
    return (
      <div role="alert">
        Could not load stories.<button onClick={retry}>Try again</button>
      </div>
    );
  if (!posts) return <p role="status">Loading stories…</p>;
  function update(key, value) {
    const next = new URLSearchParams(params);
    next.delete("page");
    if (value) next.set(key, value);
    else next.delete(key);
    set(next);
  }
  const history = params.get("tab") === "recent";
  const ids = history ? recent : saved;
  const source = library
    ? posts
        .filter((p) => ids.includes(p.$id))
        .sort((a, b) => ids.indexOf(a.$id) - ids.indexOf(b.$id))
    : posts;
  const tags = [...new Set(source.flatMap((p) => p.tags))];
  const selected = params.get("tags")?.split(",") || [];
  const sort = params.get("sort");
  const list = params.get("view") === "list";
  const filtered = source.filter(
    (p) =>
      selected.every((tag) => p.tags.includes(tag)) &&
      (p.title + " " + p.text).toLowerCase().includes(q.trim().toLowerCase()),
  );
  if (sort === "az") filtered.sort((a, b) => a.title.localeCompare(b.title));
  if (sort === "old" || sort === "new")
    filtered.sort(
      (a, b) =>
        a.$createdAt.localeCompare(b.$createdAt) * (sort === "new" ? -1 : 1),
    );
  const pages = Math.ceil(filtered.length / 6);
  const page = Math.min(
    pages || 1,
    Math.max(1, parseInt(params.get("page")) || 1),
  );
  return (
    <>
      <small>{library ? "On this device" : "The journal"}</small>
      <h1>{library ? "Your library" : "Discover stories"}</h1>
      {library && (
        <div className="actions">
          <button
            className={!history ? "active" : ""}
            onClick={() => update("tab", "")}
          >
            Bookmarks
          </button>
          <button
            className={history ? "active" : ""}
            onClick={() => update("tab", "recent")}
          >
            Recently read
          </button>
        </div>
      )}
      <div className="actions">
        <div className="search">
          <Search />
          <input
            type="search"
            aria-label="Search stories"
            placeholder="Search stories…"
            value={input}
            onChange={(e) => type(e.target.value)}
          />
        </div>
        <select
          aria-label="Sort stories"
          value={sort || ""}
          onChange={(e) => update("sort", e.target.value)}
        >
          <option value="">
            {library ? "Recently added" : "Latest first"}
          </option>
          {library && <option value="new">Latest first</option>}
          <option value="old">Oldest first</option>
          <option value="az">Title A–Z</option>
        </select>
        <button
          aria-label="Grid view"
          aria-pressed={!list}
          onClick={() => update("view", "")}
        >
          <Grid2X2 />
        </button>
        <button
          aria-label="List view"
          aria-pressed={list}
          onClick={() => update("view", "list")}
        >
          <List />
        </button>
      </div>
      {tags.length > 0 && (
        <div className="tags">
          {tags.map((t) => (
            <button
              key={t}
              aria-pressed={selected.includes(t)}
              onClick={() =>
                update(
                  "tags",
                  (selected.includes(t)
                    ? selected.filter((x) => x !== t)
                    : [...selected, t]
                  ).join(","),
                )
              }
            >
              {t}
            </button>
          ))}
        </div>
      )}
      <div className={list ? "stack" : "gridCards"}>
        {filtered.slice((page - 1) * 6, page * 6).map((post) => (
          <PostCard
            key={post.$id}
            post={post}
            saved={saved.includes(post.$id)}
            toggle={toggle}
          />
        ))}
      </div>
      {!filtered.length && (
        <section className="empty">
          <h2>
            {source.length
              ? "No matches"
              : library
                ? "Nothing here yet"
                : "No stories yet"}
          </h2>
          {source.length ? (
            <button
              onClick={() => {
                type("");
                set({});
              }}
            >
              Clear filters
            </button>
          ) : (
            <p>
              <Link to={library ? "/" : "/add-post"}>
                {library ? "Browse stories" : "Write the first story"}
              </Link>
            </p>
          )}
        </section>
      )}
      {pages > 1 && (
        <div className="actions">
          <button
            disabled={page === 1}
            onClick={() => update("page", page - 1)}
          >
            Previous
          </button>
          {page} / {pages}
          <button
            disabled={page === pages}
            onClick={() => update("page", page + 1)}
          >
            Next
          </button>
        </div>
      )}
    </>
  );
}
