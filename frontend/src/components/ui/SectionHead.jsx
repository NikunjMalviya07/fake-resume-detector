export default function SectionHead({ title, support }) {
  return (
    <div className="max-w-2xl">
      <h2 className="text-4xl leading-tight">{title}</h2>
      {support && <p className="mt-3 text-muted">{support}</p>}
    </div>
  );
}