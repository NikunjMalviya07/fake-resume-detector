// Two colours only: base text (ink) and **highlighted** words (--code-highlight).
function tokens(line) {
  return line
    .split(/(\*\*[^*]+\*\*)/g)
    .filter(Boolean)
    .map((p) => (p.startsWith("**") ? { t: p.slice(2, -2), hl: true } : { t: p }));
}

export default function CodeBlock({ lines, filename = "verify.js", label, className = "" }) {
  return (
    <figure aria-label={label} className={`min-w-0 overflow-hidden rounded-xl border border-line bg-bg/60 ${className}`}>
      <div className="flex items-center gap-3 border-b border-line px-4 py-2.5">
        <span className="flex gap-1.5" aria-hidden="true">
          <i className="h-2.5 w-2.5 rounded-full bg-line" />
          <i className="h-2.5 w-2.5 rounded-full bg-line" />
          <i className="h-2.5 w-2.5 rounded-full bg-line" />
        </span>
        <span className="rounded-md border border-line px-2.5 py-0.5 font-mono text-xs text-muted">{filename}</span>
      </div>
      <pre className="overflow-x-auto px-4 py-4 font-mono text-[13px] leading-[1.8] sm:text-[15px] lg:text-base">
        {lines.map((line, i) => (
          <div key={i} className="code-line flex" style={{ animationDelay: `${i * 90}ms` }}>
            <span aria-hidden="true" className="mr-4 w-5 shrink-0 select-none text-right text-muted/50">{i + 1}</span>
            <code className="whitespace-pre">
              {tokens(line).map((tk, j) => (
                <span key={j} className={tk.hl ? "text-code-hl" : "text-ink"}>{tk.t}</span>
              ))}
            </code>
          </div>
        ))}
      </pre>
    </figure>
  );
}