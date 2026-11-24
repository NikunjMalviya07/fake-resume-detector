// Turns "Trust the resume, after you *verify* it." into text with one italic cyan word.
export function renderEm(text) {
  return text
    .split(/(\*[^*]+\*)/g)
    .filter(Boolean)
    .map((part, i) =>
      part.startsWith("*") ? (
        <em key={i} className="italic text-accent">{part.slice(1, -1)}</em>
      ) : (
        part
      )
    );
}