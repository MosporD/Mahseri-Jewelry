"use client";

import { useMemo, useState } from "react";
import { rowToProduct, slugify } from "@/src/lib/bulk-products";
import { csvRecords } from "@/src/lib/csv";

type AuthHeaders = () => Promise<Record<string, string>>;

/** Spreadsheet (CSV) + a folder of photos -> many products in one go. */
export function AdminBulkUpload({ authHeaders, onDone }: { authHeaders: AuthHeaders; onDone: () => void }) {
  const [rows, setRows] = useState<Record<string, string>[]>([]);
  const [fileName, setFileName] = useState("");
  const [photos, setPhotos] = useState<Map<string, File>>(new Map());
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState("");
  const [report, setReport] = useState<Array<{ row: number; id?: string; ok: boolean; error?: string }>>([]);

  const checked = useMemo(
    () =>
      rows.map((row) => {
        const { product, errors } = rowToProduct(row);
        const image = (row.image || "").trim();
        const isUrl = /^https?:\/\//i.test(image);
        const photo = image && !isUrl ? photos.get(image.toLowerCase()) : undefined;
        const photoNote = !image ? "no photo" : isUrl ? "photo URL" : photo ? "photo matched" : "photo file not selected";
        return { row, product, errors, photo, photoNote, photoMissing: Boolean(image && !isUrl && !photo) };
      }),
    [rows, photos]
  );
  const ready = checked.filter((item) => item.product);
  const invalid = checked.length - ready.length;

  async function readCsv(file: File) {
    setFileName(file.name);
    setReport([]);
    const records = csvRecords(await file.text());
    setRows(records);
    setStatus(records.length ? "" : "No rows found. Use the template's column names in the first row.");
  }

  function pickPhotos(files: FileList | null) {
    const map = new Map<string, File>();
    Array.from(files || []).forEach((file) => map.set(file.name.toLowerCase(), file));
    setPhotos(map);
  }

  async function runImport() {
    if (!ready.length) return;
    setBusy(true);
    setReport([]);
    try {
      const headers = await authHeaders();
      const toSend: Record<string, string>[] = [];
      let uploaded = 0;
      for (const item of ready) {
        const row = { ...item.row };
        if (item.photo && item.product) {
          setStatus(`Uploading photo ${++uploaded} of ${ready.filter((r) => r.photo).length}…`);
          const form = new FormData();
          form.set("file", item.photo);
          form.set("folder", `${item.product.collection}/${slugify(item.product.category)}`);
          const response = await fetch("/api/admin/upload", { method: "POST", headers, body: form });
          const result = await response.json();
          if (!response.ok) throw new Error(`Photo ${item.photo.name}: ${result.error || "upload failed"}`);
          row.image = result.url;
        } else if (item.photoMissing) {
          row.image = "";
        }
        toSend.push(row);
      }
      setStatus(`Saving ${toSend.length} products…`);
      const response = await fetch("/api/admin/products/bulk", {
        method: "POST",
        headers: { "content-type": "application/json", ...headers },
        body: JSON.stringify({ rows: toSend })
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Import failed.");
      setReport(result.results || []);
      setStatus(`Done: ${result.saved} saved${result.failed ? `, ${result.failed} failed (see below)` : ""}.`);
      onDone();
    } catch (error) {
      setStatus(error instanceof Error ? error.message : "Import failed.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="admin-panel admin-bulk">
      <h2>Bulk upload</h2>
      <ol className="admin-steps">
        <li>
          Fill the <a href="/admin/products-template.csv" download>product template</a> in Excel or Google Sheets
          (one row per piece; weight in grams; the <code>image</code> column is the photo file name). Save it as CSV.
        </li>
        <li>
          <label>Spreadsheet (.csv)
            <input type="file" accept=".csv,text/csv" onChange={(event) => event.target.files?.[0] && readCsv(event.target.files[0])} />
          </label>
        </li>
        <li>
          <label>Photos (select them all at once)
            <input type="file" accept="image/*" multiple onChange={(event) => pickPhotos(event.target.files)} />
          </label>
          {photos.size ? <small>{photos.size} photos selected</small> : null}
        </li>
      </ol>

      {rows.length ? (
        <>
          <p className="admin-summary">
            <b>{fileName}</b>: {rows.length} rows · {ready.length} ready · {invalid ? <span className="is-error">{invalid} need fixing</span> : "none need fixing"}
          </p>
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr><th>Row</th><th>Name</th><th>Category</th><th>Metal</th><th>Weight</th><th>Photo</th><th>Check</th></tr>
              </thead>
              <tbody>
                {checked.map((item, index) => (
                  <tr key={index} className={item.product ? "" : "is-error"}>
                    <td>{index + 2}</td>
                    <td>{item.row.name}</td>
                    <td>{item.row.category}</td>
                    <td>{item.row.material}</td>
                    <td>{item.row.weight}</td>
                    <td className={item.photoMissing ? "is-warn" : ""}>{item.photoNote}</td>
                    <td>{item.product ? "✓" : item.errors.join("; ")}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <button className="btn btn-solid" type="button" disabled={busy || !ready.length} onClick={runImport}>
            {busy ? "Importing…" : `Import ${ready.length} products`}
          </button>
        </>
      ) : null}
      {status ? <p className="form-status">{status}</p> : null}
      {report.some((r) => !r.ok) ? (
        <ul className="admin-report">
          {report.filter((r) => !r.ok).map((r) => <li key={r.row}>Row {r.row}{r.id ? ` (${r.id})` : ""}: {r.error}</li>)}
        </ul>
      ) : null}
    </section>
  );
}
