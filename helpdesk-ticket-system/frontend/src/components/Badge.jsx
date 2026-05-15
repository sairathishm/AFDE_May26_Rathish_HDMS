// Small colored chip used to render status & priority everywhere.
// We compute a class suffix from the value so each variant gets its own color.

export default function Badge({ kind = 'status', value }) {
  if (!value) return null;
  const slug = value.toLowerCase().replaceAll(' ', '-');
  return <span className={`badge badge-${kind}-${slug}`}>{value}</span>;
}
