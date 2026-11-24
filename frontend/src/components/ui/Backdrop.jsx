// Page background: soft glow, faint grid, grain. Purely decorative.
export default function Backdrop() {
  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-0">
      <div className="absolute inset-0 bg-glow" />
      <div className="absolute inset-0 bg-grid" />
      <div className="absolute inset-0 bg-grain" />
    </div>
  );
}