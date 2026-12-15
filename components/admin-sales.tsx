"use client";

import { useCallback, useEffect, useMemo, useState } from "react";

type AuthHeaders = () => Promise<Record<string, string>>;
type Order = {
  id: string;
  order_number: string;
  status: string;
  customer_name: string;
  customer_phone: string;
  city: string;
  payment_method: string;
  total: number;
  deposit_due: number;
  gift_wrap?: boolean;
  created_at: string;
  order_items: Array<{ product_id: string | null; name: string; quantity: number; line_total: number }>;
};

const STATUSES = ["new", "confirmed", "deposit_paid", "shipped", "delivered", "cancelled"];
const money = (value: number) => `${Math.round(value).toLocaleString("en-JO")} JOD`;

export function AdminSales({ authHeaders }: { authHeaders: AuthHeaders }) {
  const [days, setDays] = useState(30);
  const [orders, setOrders] = useState<Order[]>([]);
  const [status, setStatus] = useState("");
  const [loadedAt, setLoadedAt] = useState(0);

  const load = useCallback(async () => {
    setStatus("Loading…");
    const response = await fetch(`/api/admin/orders?days=${days}`, { headers: await authHeaders() });
    const result = await response.json();
    if (!response.ok) {
      setStatus(result.error || "Could not load orders.");
      return;
    }
    setOrders(result.orders || []);
    setLoadedAt(Date.now());
    setStatus("");
  }, [days, authHeaders]);

  useEffect(() => {
    load(); // eslint-disable-line react-hooks/set-state-in-effect -- fetch on tab open / range change
  }, [load]);

  const stats = useMemo(() => {
    const live = orders.filter((order) => order.status !== "cancelled");
    const revenue = live.reduce((sum, order) => sum + Number(order.total), 0);
    const byDay = new Map<string, number>();
    for (let i = days - 1; i >= 0; i--) byDay.set(new Date(loadedAt - i * 86400000).toISOString().slice(0, 10), 0);
    live.forEach((order) => {
      const key = order.created_at.slice(0, 10);
      if (byDay.has(key)) byDay.set(key, (byDay.get(key) || 0) + Number(order.total));
    });
    const sellers = new Map<string, { name: string; qty: number; revenue: number }>();
    live.forEach((order) =>
      order.order_items?.forEach((item) => {
        const key = item.product_id || item.name;
        const row = sellers.get(key) || { name: item.name, qty: 0, revenue: 0 };
        row.qty += item.quantity;
        row.revenue += Number(item.line_total);
        sellers.set(key, row);
      })
    );
    return {
      count: live.length,
      revenue,
      average: live.length ? revenue / live.length : 0,
      open: orders.filter((order) => ["new", "confirmed", "deposit_paid"].includes(order.status)).length,
      byDay: Array.from(byDay.entries()),
      best: Array.from(sellers.values()).sort((a, b) => b.revenue - a.revenue).slice(0, 8)
    };
  }, [orders, days, loadedAt]);
  const peak = Math.max(1, ...stats.byDay.map(([, value]) => value));

  async function setOrderStatus(id: string, next: string) {
    const response = await fetch(`/api/admin/orders/${id}`, {
      method: "PATCH",
      headers: { "content-type": "application/json", ...(await authHeaders()) },
      body: JSON.stringify({ status: next })
    });
    if (!response.ok) {
      setStatus((await response.json()).error || "Could not update order.");
      return;
    }
    setOrders((current) => current.map((order) => (order.id === id ? { ...order, status: next } : order)));
  }

  return (
    <section className="admin-panel">
      <h2>Sales</h2>
      <nav className="admin-tabs" aria-label="Date range">
        {[7, 30, 90, 365].map((value) => (
          <button key={value} type="button" className={days === value ? "active" : ""} onClick={() => setDays(value)}>
            {value === 365 ? "12 months" : `${value} days`}
          </button>
        ))}
      </nav>
      {status ? <p className="form-status">{status}</p> : null}

      <div className="admin-kpis">
        <div className="admin-kpi"><span>Revenue</span><b>{money(stats.revenue)}</b></div>
        <div className="admin-kpi"><span>Orders</span><b>{stats.count}</b></div>
        <div className="admin-kpi"><span>Average order</span><b>{money(stats.average)}</b></div>
        <div className="admin-kpi"><span>Open orders</span><b>{stats.open}</b></div>
      </div>

      <div className="admin-two">
        <div>
          <h3>Revenue per day</h3>
          <div className="admin-bars" role="img" aria-label="Revenue per day">
            {stats.byDay.map(([day, value]) => (
              <div key={day} style={{ height: `${(value / peak) * 100}%` }} data-label={`${day}: ${money(value)}`} />
            ))}
          </div>
        </div>
        <div>
          <h3>Best sellers</h3>
          {stats.best.length ? (
            <table className="admin-table">
              <thead><tr><th>Piece</th><th>Sold</th><th>Revenue</th></tr></thead>
              <tbody>
                {stats.best.map((row) => (
                  <tr key={row.name}><td>{row.name}</td><td>{row.qty}</td><td>{money(row.revenue)}</td></tr>
                ))}
              </tbody>
            </table>
          ) : <p>No sales in this period yet.</p>}
        </div>
      </div>

      <h3 style={{ marginTop: "2rem" }}>Orders</h3>
      <div className="admin-table-wrap">
        <table className="admin-table">
          <thead>
            <tr><th>Order</th><th>Date</th><th>Customer</th><th>City</th><th>Items</th><th>Total</th><th>Payment</th><th>Status</th></tr>
          </thead>
          <tbody>
            {orders.map((order) => (
              <tr key={order.id}>
                <td>{order.order_number}{order.gift_wrap ? " 🎁" : ""}</td>
                <td>{new Date(order.created_at).toLocaleDateString("en-GB")}</td>
                <td>{order.customer_name}<br /><a href={`https://wa.me/${order.customer_phone.replace(/\D/g, "").replace(/^0/, "962")}`} target="_blank" rel="noreferrer">{order.customer_phone}</a></td>
                <td>{order.city}</td>
                <td>{order.order_items?.map((item) => `${item.name} ×${item.quantity}`).join(", ")}</td>
                <td>{money(order.total)}</td>
                <td>{order.payment_method}</td>
                <td>
                  <select className="admin-status-select" value={order.status} onChange={(event) => setOrderStatus(order.id, event.target.value)}>
                    {STATUSES.map((value) => <option key={value} value={value}>{value.replace("_", " ")}</option>)}
                  </select>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
