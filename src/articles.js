import DOMPurify from "dompurify";
export function sanitize(html) {
  return DOMPurify.sanitize(html, {
    USE_PROFILES: { html: true },
    FORBID_TAGS: ["style", "form", "input", "button", "video", "audio"],
    FORBID_ATTR: ["style", "id", "name", "class"],
  });
}
export function describe(post) {
  const root = document.createElement("template");
  root.innerHTML = sanitize(post.content);
  const text = root.content.textContent.trim();
  const words = text.match(/\S+/g)?.length || 0;
  return {
    ...post,
    text,
    words,
    minutes: Math.max(1, Math.ceil(words / 220)),
    tags: [...new Set(text.toLowerCase().match(/#[\p{L}\d_-]+/gu) || [])],
  };
}
export function date(value) {
  return new Date(value).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}
