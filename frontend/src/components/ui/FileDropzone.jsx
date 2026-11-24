import { useState, useRef } from "react";
import { UploadCloud, FileText, X } from "lucide-react";

export default function FileDropzone({
  file,
  onFileSelect,
  onFileRemove,
  accept = ".pdf,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  maxSizeMB = 5,
  error,
  onError,
}) {
  const [isDragging, setIsDragging] = useState(false);
  const inputRef = useRef(null);

  function validateAndSet(picked) {
    if (!picked) return;
    const ext = picked.name.split(".").pop().toLowerCase();
    if (!["pdf", "docx"].includes(ext)) {
      onError?.("Only PDF and DOCX files are accepted.");
      return;
    }
    if (picked.size > maxSizeMB * 1024 * 1024) {
      onError?.(`File size exceeds maximum limit of ${maxSizeMB} MB.`);
      return;
    }
    onError?.("");
    onFileSelect(picked);
  }

  return (
    <div>
      {!file ? (
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={(e) => {
            e.preventDefault();
            setIsDragging(false);
            if (e.dataTransfer.files?.[0]) validateAndSet(e.dataTransfer.files[0]);
          }}
          onClick={() => inputRef.current?.click()}
          tabIndex={0}
          role="button"
          aria-label="Upload resume file dropzone"
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              inputRef.current?.click();
            }
          }}
          className={`flex min-h-[180px] cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed p-6 text-center transition-colors ${
            isDragging
              ? "border-accent bg-accent/5"
              : "border-line bg-surface hover:border-line-hover"
          }`}
        >
          <UploadCloud className="h-10 w-10 text-accent mb-3" aria-hidden="true" />
          <p className="font-sans font-medium text-ink">
            Drag and drop a resume here, or <span className="text-accent underline underline-offset-4">browse</span>
          </p>
          <p className="mt-1 text-xs text-muted">
            PDF or DOCX (max {maxSizeMB} MB)
          </p>
          <input
            ref={inputRef}
            type="file"
            accept={accept}
            className="hidden"
            onChange={(e) => {
              if (e.target.files?.[0]) validateAndSet(e.target.files[0]);
            }}
          />
        </div>
      ) : (
        <div className="flex items-center justify-between rounded-xl border border-line bg-surface-2 p-4">
          <div className="flex items-center gap-3 min-w-0">
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-lg border border-line bg-surface text-accent">
              <FileText className="h-5 w-5" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <p className="truncate text-sm font-medium text-ink">{file.name}</p>
              <p className="font-mono text-xs text-muted">
                {Math.max(1, Math.round(file.size / 1024))} KB
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              onFileRemove();
              if (inputRef.current) inputRef.current.value = "";
            }}
            aria-label="Remove selected file"
            className="rounded-lg p-2 text-muted hover:bg-surface hover:text-ink transition-colors"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
      )}

      {error && (
        <p className="mt-2 text-xs font-mono text-fail" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}
