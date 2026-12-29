/** The store name as a two-part wordmark: the first word heavy, the rest in a fine serif. */
export function Brand({ name }: { name: string }) {
  const [first, ...rest] = name.trim().split(/\s+/);
  return (
    <span className="brand">
      <b>{first}</b>
      {rest.length > 0 && ` ${rest.join(" ")}`}
    </span>
  );
}
