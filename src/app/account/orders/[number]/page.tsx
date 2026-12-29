"use client";

import type { TrackedOrder } from "@commerce/sdk";
import Link from "next/link";
import { use, useEffect, useState } from "react";

import { OrderDetails } from "@/components/order-details";
import { local } from "@/lib/account";

export default function AccountOrder({ params }: { params: Promise<{ number: string }> }) {
  const { number } = use(params);
  const [order, setOrder] = useState<TrackedOrder | null>(null);
  const [message, setMessage] = useState("");

  useEffect(() => {
    local<TrackedOrder>(`/api/customer/orders/${encodeURIComponent(number)}`).then(({ data, status }) => {
      setOrder(data);
      if (!data) setMessage(status === 401 ? "Please sign in to see this order." : "We couldn't find that order on your account.");
    });
  }, [number]);

  return (
    <main className="page container">
      <nav className="breadcrumbs">
        <Link href="/account">My account</Link>
        <span>/</span>
        <span aria-current="page">{decodeURIComponent(number)}</span>
      </nav>
      {order ? (
        <OrderDetails order={order} />
      ) : message ? (
        <div className="alert alert-error">
          {message}{" "}
          <Link className="link" href="/account">
            Go to my account
          </Link>
        </div>
      ) : (
        <div className="skeleton" style={{ height: 300 }} />
      )}
    </main>
  );
}
