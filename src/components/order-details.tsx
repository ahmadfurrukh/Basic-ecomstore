import type { TrackedOrder } from "@commerce/sdk";

import { dateTime, JOURNEY, label, rupees, shortDate } from "@/lib/format";

import { TruckIcon } from "./icons";

function tone(status: string): string {
  if (status === "delivered" || status === "paid") return "pill-ok";
  if (status === "cancelled" || status === "returned" || status === "failed_delivery" || status === "refunded") return "pill-danger";
  if (status === "awaiting_verification" || status === "unpaid") return "pill-warn";
  return "pill-muted";
}

export function StatusPill({ status }: { status: string }) {
  return <span className={`pill ${tone(status)}`}>{label(status)}</span>;
}

/** Everything the shopper may see about an order: status, progress, courier, items, totals and history. */
export function OrderDetails({ order }: { order: TrackedOrder }) {
  const stage = JOURNEY.indexOf(order.fulfillment_status as (typeof JOURNEY)[number]);
  const offPath = stage < 0;
  return (
    <div className="stack" style={{ gap: 24 }}>
      <div className="panel stack">
        <div className="spread">
          <div>
            <div className="small muted">Order</div>
            <h2 style={{ fontSize: "1.5rem" }}>{order.number}</h2>
            <div className="small muted">Placed {shortDate(order.placed_at)}</div>
          </div>
          <div className="row">
            <StatusPill status={order.fulfillment_status} />
            <StatusPill status={order.payment_status} />
          </div>
        </div>
        {!offPath && (
          <div>
            <div className="progress" aria-hidden="true">
              {JOURNEY.map((step, index) => (
                <span key={step} className={index <= stage ? "done" : ""} />
              ))}
            </div>
            <div className="progress-labels">
              {JOURNEY.map((step, index) => (
                <span key={step} className={index <= stage ? "done" : ""}>
                  {label(step)}
                </span>
              ))}
            </div>
            <p className="sr-only">Current status: {label(order.fulfillment_status)}</p>
          </div>
        )}
        {(order.courier || order.tracking_number) && (
          <div className="alert alert-info" style={{ alignItems: "center" }}>
            <TruckIcon className="icon-sm" />
            <span style={{ flex: 1 }}>
              {order.courier || "Courier"}
              {order.tracking_number && <> · Tracking number <strong>{order.tracking_number}</strong></>}
            </span>
            {order.tracking_url && (
              <a className="link" href={order.tracking_url} target="_blank" rel="noopener noreferrer">
                Track with courier
              </a>
            )}
          </div>
        )}
      </div>

      <div className="layout-2" style={{ gap: 24 }}>
        <div className="panel">
          <div className="panel-title">Items</div>
          <table className="items-table">
            <tbody>
              {order.items.map((item, index) => (
                <tr key={index}>
                  <td>
                    <strong>{item.product_name}</strong>
                    {item.variant_name && <div className="small muted">{item.variant_name}</div>}
                    <div className="small muted">Qty {item.quantity}</div>
                  </td>
                  <td>{rupees(item.line_total_paisa)}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <div className="summary-rows" style={{ marginTop: 16 }}>
            <div>
              <span>Subtotal</span>
              <span>{rupees(order.subtotal_paisa)}</span>
            </div>
            {order.code_discount_paisa > 0 && (
              <div className="discount">
                <span>Discount</span>
                <span>−{rupees(order.code_discount_paisa)}</span>
              </div>
            )}
            <div>
              <span>Delivery to {order.city}</span>
              <span>{order.shipping_paisa === 0 ? "Free" : rupees(order.shipping_paisa)}</span>
            </div>
            {order.cod_fee_paisa > 0 && (
              <div>
                <span>Cash on delivery fee</span>
                <span>{rupees(order.cod_fee_paisa)}</span>
              </div>
            )}
            <div className="total">
              <span>Total</span>
              <span>{rupees(order.total_paisa)}</span>
            </div>
            <div className="small muted">Payment: {label(order.payment_method)}</div>
          </div>
        </div>
        <aside className="panel">
          <div className="panel-title">History</div>
          <ol className="timeline">
            {[...order.steps].reverse().map((step, index) => (
              <li key={index}>
                <strong className="small">{label(step.status)}</strong>
                <div className="small muted">{dateTime(step.at)}</div>
              </li>
            ))}
          </ol>
        </aside>
      </div>
    </div>
  );
}
