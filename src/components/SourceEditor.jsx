import { useRef } from "react";

const formats = [
  ["Heading", "h2"],
  ["Bold", "strong"],
  ["Italic", "em"],
  ["Quote", "blockquote"],
  ["Paragraph", "p"],
];

export default function SourceEditor({ content, write }) {
  const editor = useRef(null);
  function wrap(tag) {
    const { selectionStart: start, selectionEnd: end } = editor.current;
    const open = "<" + tag + ">";
    const text = content.slice(start, end) || "Text";
    write(
      content.slice(0, start) +
        open +
        text +
        "</" +
        tag +
        ">" +
        content.slice(end),
    );
    requestAnimationFrame(() => {
      editor.current?.focus();
      editor.current?.setSelectionRange(
        start + open.length,
        start + open.length + text.length,
      );
    });
  }
  return (
    <>
      <div className="actions" aria-label="Formatting" role="group">
        {formats.map(([label, tag]) => (
          <button type="button" key={tag} onClick={() => wrap(tag)}>
            {label}
          </button>
        ))}
      </div>
      <label>
        Story (HTML or plain text)
        <textarea
          ref={editor}
          value={content}
          onChange={(e) => write(e.target.value)}
        />
      </label>
    </>
  );
}
