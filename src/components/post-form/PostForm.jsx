import useDraft from "../../useDraft";
import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Editor } from "@tinymce/tinymce-react";
import { useUser, useArticles } from "../../hooks";
import { describe, sanitize } from "../../articles";
import service from "../../appwrite/config";

export default function PostForm() {
  const { slug } = useParams();
  return slug ? <Existing slug={slug} /> : <Composer />;
}
function Existing({ slug }) {
  const { posts, error, retry } = useArticles(true, slug);
  if (error)
    return (
      <div role="alert">
        You cannot edit this story.<button onClick={retry}>Retry</button>
      </div>
    );
  return posts ? (
    <Composer key={slug} post={posts[0]} />
  ) : (
    <p>Loading editor…</p>
  );
}
function Composer({ post }) {
  const user = useUser();
  const navigate = useNavigate();
  const [image, select] = useState();
  const [url, preview] = useState();
  const [busy, wait] = useState(false);
  const { draft, update, backup, resolve, finish, message } = useDraft(
    user.$id,
    post,
    image,
    busy,
  );
  const { title, content, status } = draft;
  const setTitle = (title) => update({ title });
  const write = (content) => update({ content });
  const change = (status) => update({ status });
  const [error, report] = useState("");
  const [source, toggle] = useState(!import.meta.env.VITE_TINYMCE_API_KEY);
  const [reading, read] = useState(false);
  const cover =
    url || (post?.featuredImage && service.getFileView(post.featuredImage));
  const { words, minutes } = describe({ content });
  useEffect(() => {
    if (!image) {
      preview(null);
      return;
    }
    const blob = URL.createObjectURL(image);
    preview(blob);
    return () => URL.revokeObjectURL(blob);
  }, [image]);
  async function save(event) {
    event.preventDefault();
    if (!title.trim() || !words) return report("Enter a title and story text.");
    if (!image && !post?.featuredImage)
      return report("Choose a cover before saving to Appwrite.");
    wait(true);
    report("");
    let uploaded;
    try {
      if (image) uploaded = await service.uploadFile(image, user.$id, status);
      const featuredImage = uploaded?.$id || post.featuredImage;
      if (!uploaded && post.status !== status)
        await service.setAccess(featuredImage, user.$id, status);
      const result = await service.save(post?.$id, {
        title: title.trim(),
        content: sanitize(content),
        status,
        userId: user.$id,
        featuredImage,
      });
      if (uploaded && post?.featuredImage)
        service
          .deleteFile(post.featuredImage)
          .catch(() => console.warn("Old cover still in storage"));
      finish();
      navigate("/post/" + result.$id, { replace: true });
    } catch (e) {
      if (!uploaded && !image && post?.featuredImage && post.status !== status)
        await service
          .setAccess(post.featuredImage, user.$id, post.status)
          .catch(() => {});
      if (uploaded) await service.deleteFile(uploaded.$id).catch(() => {});
      report(e.message || "Could not save. Please retry.");
      wait(false);
    }
  }
  if (backup)
    return (
      <section>
        <small>Local draft</small>
        <h1>Resume writing?</h1>
        <p>
          Recover the last text saved in this browser or discard it and start
          from the server version. Choose any unsaved cover again.
        </p>
        <div className="actions">
          <button className="primary" onClick={() => resolve(true)}>
            Restore draft
          </button>
          <button onClick={() => resolve(false)}>Discard local copy</button>
        </div>
      </section>
    );
  return (
    <form className="editor" onSubmit={save}>
      <small>Writing desk</small>
      <span role="status">{message}</span>
      <h1>{post ? "Edit story" : "New story"}</h1>
      <div className="actions">
        <span>
          {words} words · {minutes} min read
        </span>
        <button type="button" onClick={() => read(!reading)}>
          {reading ? "Back to editor" : "Preview"}
        </button>
      </div>
      <fieldset disabled={busy} hidden={reading}>
        <label>
          Title
          <input
            value={title}
            placeholder="Give your story a title"
            onChange={(e) => setTitle(e.target.value)}
          />
        </label>
        <label>
          Cover image
          <input
            type="file"
            accept="image/png,image/jpeg,image/webp,image/gif"
            onChange={(e) => select(e.target.files[0])}
          />
        </label>
      </fieldset>
      {cover && <img className="cover" alt="Cover preview" src={cover} />}
      {reading ? (
        <>
          <h2>{title}</h2>
          <div
            className="prose"
            dangerouslySetInnerHTML={{ __html: sanitize(content) }}
          />
        </>
      ) : (
        <fieldset disabled={busy}>
          <p>Include #topics in your story to make it easier to discover.</p>
          {import.meta.env.VITE_TINYMCE_API_KEY && (
            <button type="button" onClick={() => toggle(!source)}>
              {source ? "Rich text" : "Edit HTML"}
            </button>
          )}
          {source ? (
            <label>
              Story (HTML or plain text)
              <textarea
                value={content}
                onChange={(e) => write(e.target.value)}
              />
            </label>
          ) : (
            <Editor
              apiKey={import.meta.env.VITE_TINYMCE_API_KEY}
              disabled={busy}
              value={content}
              onEditorChange={write}
              init={{
                height: 480,
                menubar: false,
                plugins: "lists link image table code fullscreen wordcount",
                toolbar:
                  "undo redo | blocks | bold italic | bullist numlist | link image table | fullscreen code",
              }}
            />
          )}
        </fieldset>
      )}
      <label>
        Visibility
        <select
          disabled={busy}
          value={status}
          onChange={(e) => change(e.target.value)}
        >
          <option value="inactive">Draft</option>
          <option value="active">Published</option>
        </select>
      </label>
      {error && <p role="alert">{error}</p>}
      <button className="primary" disabled={busy}>
        {busy
          ? "Saving…"
          : status === "active"
            ? "Publish story"
            : "Save draft"}
      </button>
    </form>
  );
}
