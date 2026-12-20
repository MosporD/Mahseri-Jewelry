"use client";

import { useCallback, useEffect, useState } from "react";

type AuthHeaders = () => Promise<Record<string, string>>;
type Alert = {
  id: string;
  customer_name: string | null;
  phone: string;
  karat: "21K" | "18K";
  target_jod_gram: number;
  lang: string;
  today: number | null;
  reached: boolean;
  created_at: string;
};

const message = (lang: string, karat: string, price: string) =>
  lang === "ar"
    ? `مرحباً من مجوهرات المحسيري 👋 سعر غرام الذهب عيار ${karat.replace("K", "")} نزل اليوم إلى ${price} دينار، كما طلبت. تصفح التشكيلة: https://mahserijewellery.com/ar/shop/gold`
    : `Hello from Mahseri Jewellery 👋 ${karat} gold is down to ${price} JOD per gram today, as you asked. Browse the collection: https://mahserijewellery.com/shop/gold`;

export function AdminPriceAlerts({ authHeaders }: { authHeaders: AuthHeaders }) {
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [status, setStatus] = useState("");

  const load = useCallback(async () => {
    setStatus("Loading…");
    const response = await fetch("/api/admin/price-alerts", { headers: await authHeaders() });
    const result = await response.json();
    if (!response.ok) {
      setStatus(result.error || "Could not load alerts.");
      return;
    }
    setAlerts(result.alerts || []);
    setStatus("");
  }, [authHeaders]);

  useEffect(() => {
    load(); // eslint-disable-line react-hooks/set-state-in-effect -- fetch on tab open
  }, [load]);

  async function mark(alert: Alert, next: "triggered" | "cancelled") {
    const response = await fetch(`/api/admin/price-alerts/${alert.id}`, {
      method: "PATCH",
      headers: { "content-type": "application/json", ...(await authHeaders()) },
      body: JSON.stringify({ status: next, price: alert.today })
    });
    if (!response.ok) {
      setStatus((await response.json()).error || "Action failed.");
      return;
    }
    setAlerts((current) => current.filter((item) => item.id !== alert.id));
  }

  const reached = alerts.filter((alert) => alert.reached).length;

  return (
    <section className="admin-panel">
      <h2>Gold price alerts</h2>
      <p className="form-status">
        {reached ? `${reached} customer${reached === 1 ? "" : "s"} reached their price. Tap WhatsApp to message them, then mark as sent.` : "No alert has reached its price yet."}
      </p>
      {status ? <p className="form-status">{status}</p> : null}
      <table className="admin-table">
        <thead>
          <tr><th>Customer</th><th>Karat</th><th>Target</th><th>Today</th><th /></tr>
        </thead>
        <tbody>
          {alerts.map((alert) => (
            <tr key={alert.id} className={alert.reached ? "is-reached" : ""}>
              <td>{alert.customer_name || "—"}<br /><small>+{alert.phone}</small></td>
              <td>{alert.karat}</td>
              <td>{alert.target_jod_gram.toFixed(2)}</td>
              <td>{alert.today ? alert.today.toFixed(2) : "—"}</td>
              <td className="admin-actions">
                {alert.reached && alert.today ? (
                  <>
                    <a
                      className="btn btn-gold"
                      href={`https://wa.me/${alert.phone}?text=${encodeURIComponent(message(alert.lang, alert.karat, alert.today.toFixed(2)))}`}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      WhatsApp
                    </a>
                    <button type="button" className="text-link" onClick={() => mark(alert, "triggered")}>Mark as sent</button>
                  </>
                ) : null}
                <button type="button" className="text-link" onClick={() => mark(alert, "cancelled")}>Cancel</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}
