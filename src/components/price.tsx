import { rupees } from "@/lib/format";

/** A price exactly as the API sent it. Sale prices already include any running sale. */
export function Price({
  price,
  compareAt,
  maxPrice,
}: {
  price: number;
  compareAt?: number | null;
  /** When products have variants at different prices, the summary's highest one: shows "From". */
  maxPrice?: number;
}) {
  const onSale = compareAt != null && compareAt > price;
  return (
    <div className="price">
      {maxPrice != null && maxPrice > price && <span className="from">From </span>}
      <span className={onSale ? "now" : undefined}>{rupees(price)}</span>
      {onSale && (
        <s>
          <span className="sr-only">Was </span>
          {rupees(compareAt)}
        </s>
      )}
    </div>
  );
}
