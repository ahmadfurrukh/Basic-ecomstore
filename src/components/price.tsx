import { rupees } from "@/lib/format";

/** A price exactly as the API sent it. Sale prices already include any running sale. */
export function Price({
  price,
  compareAt,
  maxPrice,
  large,
}: {
  price: number;
  compareAt?: number | null;
  /** When products have variants at different prices, the summary's highest one: shows "From". */
  maxPrice?: number;
  large?: boolean;
}) {
  const onSale = compareAt != null && compareAt > price;
  return (
    <div className={`price${onSale ? " on-sale" : ""}${large ? " price-lg" : ""}`}>
      {maxPrice != null && maxPrice > price && <span className="from">From</span>}
      <span className="now">{rupees(price)}</span>
      {onSale && (
        <s>
          <span className="sr-only">Was </span>
          {rupees(compareAt)}
        </s>
      )}
    </div>
  );
}

/** "-20%" for a sale, rounded down so it never overstates the saving. */
export function salePercent(price: number, compareAt: number | null | undefined): number | null {
  if (compareAt == null || compareAt <= price) return null;
  return Math.floor(((compareAt - price) / compareAt) * 100);
}
