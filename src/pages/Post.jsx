import { useEffect, useMemo, useState, useRef } from "react";
import { Link, useParams } from "react-router-dom";
import { Bookmark, Copy, Focus, Share2 } from "lucide-react";
import service from "../appwrite/config";
import { useArticles, useShelf, useUser } from "../hooks";
import { date, sanitize } from "../articles";
export default function Post() {
  const { slug } = useParams();
  const { posts, error, retry } = useArticles(false, slug);
  if (error)
    return (
      <div role="alert">
        Story unavailable.<button onClick={retry}>Retry</button>
      </div>
    );
  return posts ? (
    <Reader key={slug} post={posts[0]} />
  ) : (
    <p role="status">Loading story…</p>
  );
}
function Reader({ post }) {
  const user = useUser();
  const [saved, toggle] = useShelf("saved");
  const [, visit] = useShelf("recent");
  const [size, resize] = useState(20);
  const [focus, setFocus] = useState(false);
  const [message, notify] = useState("");
  const article = useRef();
  const bar = useRef();
  const { posts = [] } = useArticles();
  const related = posts
    .filter(
      (p) => p.$id !== post.$id && p.tags.some((t) => post.tags.includes(t)),
    )
    .slice(0, 3);
  const { markup, sections } = useMemo(() => {
    const root = document.createElement("template");
    root.innerHTML = sanitize(post.content);
    const sections = Array.from(
      root.content.querySelectorAll("h1,h2,h3"),
      (el, i) => {
        el.id = "section-" + i;
        return { id: el.id, title: el.textContent };
      },
    );
    return { markup: { __html: root.innerHTML }, sections };
  }, [post.content]);
  useEffect(() => {
    window.scrollTo(0, 0);
    if (post.status === "active") visit(post.$id, false);
    const update = () => {
      const rect = article.current.getBoundingClientRect();
      bar.current.value = Math.max(
        0,
        (innerHeight - rect.top) / Math.max(1, rect.height),
      );
    };
    update();
    const observer = new ResizeObserver(update);
    observer.observe(article.current);
    window.addEventListener("scroll", update);
    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", update);
    };
  }, [post, visit]);
  async function share(copy) {
    try {
      if (copy) {
        await navigator.clipboard.writeText(location.href);
        notify("Link copied");
      } else await navigator.share({ title: post.title, url: location.href });
    } catch (e) {
      if (e.name !== "AbortError")
        notify("Sharing unavailable. Copy the address from your browser.");
    }
  }
  return (
    <article ref={article} className="reader">
      <progress aria-label="Reading progress" ref={bar} max="1" />
      <small>
        {post.status === "active" ? date(post.$createdAt) : "Private draft"} ·{" "}
        {post.minutes} min read
      </small>
      <h1>{post.title}</h1>
      <div className="actions">
        <button onClick={() => setFocus(!focus)} aria-pressed={focus}>
          <Focus />
          {focus ? "Show tools" : "Focus"}
        </button>
        {!focus && (
          <>
            <button disabled={size <= 16} onClick={() => resize(size - 2)}>
              A−
            </button>
            <button disabled={size >= 28} onClick={() => resize(size + 2)}>
              A+
            </button>
            {post.status === "active" && (
              <>
                <button
                  aria-pressed={saved.includes(post.$id)}
                  onClick={() => toggle(post.$id)}
                >
                  <Bookmark />
                  {saved.includes(post.$id) ? "Saved" : "Save"}
                </button>
                <button onClick={() => share(true)}>
                  <Copy />
                  Copy link
                </button>
                {navigator.share && (
                  <button onClick={() => share(false)}>
                    <Share2 />
                    Share
                  </button>
                )}
              </>
            )}
            {user.$id === post.userId && (
              <Link to={"/edit-post/" + post.$id}>Edit</Link>
            )}
          </>
        )}
      </div>
      <span role="status">{message}</span>
      {!focus && post.featuredImage && (
        <img
          className="cover"
          alt=""
          src={service.getFileView(post.featuredImage)}
        />
      )}
      {!focus && sections.length > 1 && (
        <details>
          <summary>In this story</summary>
          {sections.map((s) => (
            <p key={s.id}>
              <a href={"#" + s.id}>{s.title}</a>
            </p>
          ))}
        </details>
      )}
      <div
        className="prose"
        style={{ fontSize: size }}
        dangerouslySetInnerHTML={markup}
      />
      {!focus && related.length > 0 && (
        <aside>
          <small>Related stories</small>
          {related.map((p) => (
            <p key={p.$id}>
              <Link to={"/post/" + p.$id}>{p.title}</Link>
            </p>
          ))}
        </aside>
      )}
    </article>
  );
}
