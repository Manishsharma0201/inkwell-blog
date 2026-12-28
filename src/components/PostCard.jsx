import { Link } from "react-router-dom";
import { Bookmark } from "lucide-react";
import service from "../appwrite/config";
import { date } from "../articles";
export default function PostCard({ post, saved, toggle }) {
  const url = "/post/" + post.$id;
  return (
    <article className="story">
      <Link to={url}>
        {post.featuredImage && (
          <img
            loading="lazy"
            alt=""
            src={service.getFileView(post.featuredImage)}
          />
        )}
        <div>
          <small>{post.tags[0] || "Journal"}</small>
          <h3>{post.title}</h3>
          <p>{post.text}</p>
        </div>
      </Link>
      <div className="row meta">
        {date(post.$createdAt)} · {post.minutes} min read
        <button
          aria-label={saved ? "Remove bookmark" : "Bookmark"}
          aria-pressed={saved}
          onClick={() => toggle(post.$id)}
        >
          <Bookmark fill={saved ? "currentColor" : "none"} />
        </button>
      </div>
    </article>
  );
}
