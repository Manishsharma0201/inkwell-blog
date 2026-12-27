import { useState } from "react";
import { Link } from "react-router-dom";
import { useArticles } from "../hooks";
import { date } from "../articles";
import service from "../appwrite/config";
export default function Dashboard() {
  const { posts, error, retry } = useArticles(true);
  const [q, search] = useState("");
  const [status, filter] = useState("");
  const [pending, setPending] = useState(false);
  const [message, notify] = useState("");
  if (error)
    return <button onClick={retry}>Could not load your posts. Retry</button>;
  if (!posts) return <p role="status">Loading your posts…</p>;
  const published = posts.filter((p) => p.status === "active");
  const months = Array.from({ length: 6 }, (_, i) => {
    const now = new Date();
    const start = new Date(now.getFullYear(), now.getMonth() - 5 + i, 1);
    const end = new Date(start.getFullYear(), start.getMonth() + 1, 1);
    return {
      month: start.toLocaleString("en", { month: "short" }),
      value: published.filter(
        (p) => new Date(p.$createdAt) >= start && new Date(p.$createdAt) < end,
      ).length,
    };
  });
  async function remove(post) {
    if (!confirm("Delete “" + post.title + "” permanently?")) return;
    setPending(true);
    notify("");
    try {
      await service.deletePost(post.$id);
      localStorage.removeItem("draft:" + post.userId + ":edit:" + post.$id);
      if (post.featuredImage)
        await service
          .deleteFile(post.featuredImage)
          .catch(() => notify("Post removed. Cover cleanup failed."));
      retry();
    } catch {
      notify("Could not delete the post. Please retry.");
    } finally {
      setPending(false);
    }
  }
  const results = posts.filter(
    (p) =>
      (!status || p.status === status) &&
      p.title.toLowerCase().includes(q.toLowerCase()),
  );
  return (
    <>
      <small>Writing desk</small>
      <h1>My posts</h1>
      <div className="stats">
        {[
          ["Published", published.length],
          ["Drafts", posts.length - published.length],
          ["Words", posts.reduce((total, p) => total + p.words, 0)],
        ].map(([label, n]) => (
          <section key={label}>
            <small>{label}</small>
            <h2>{n.toLocaleString()}</h2>
          </section>
        ))}
        <section>
          <small>Published · by creation month</small>
          <div className="chart">
            {months.map(({ month, value }) => (
              <div key={month}>
                {value}
                <i
                  style={{
                    height:
                      2 +
                      (36 * value) / Math.max(1, ...months.map((m) => m.value)),
                  }}
                />
                {month}
              </div>
            ))}
          </div>
        </section>
      </div>
      <div className="actions">
        <input
          type="search"
          placeholder="Find a post…"
          aria-label="Search my posts"
          onChange={(e) => search(e.target.value)}
        />
        <select
          aria-label="Publication status"
          onChange={(e) => filter(e.target.value)}
        >
          <option value="">All posts</option>
          <option value="active">Published</option>
          <option value="inactive">Drafts</option>
        </select>
      </div>
      {message && <p role="alert">{message}</p>}
      {!results.length && (
        <p>
          No posts found. <Link to="/add-post">Start writing</Link>
        </p>
      )}
      {results.map((p) => (
        <section key={p.$id} className="entry">
          <div>
            <small>
              {p.status === "active" ? "Published" : "Draft"} ·{" "}
              {date(p.$createdAt)}
            </small>
            <h3>
              <Link to={"/post/" + p.$id}>{p.title}</Link>
            </h3>
          </div>
          <Link to={"/edit-post/" + p.$id}>Edit</Link>
          <button disabled={pending} onClick={() => remove(p)}>
            Delete
          </button>
        </section>
      ))}
    </>
  );
}
