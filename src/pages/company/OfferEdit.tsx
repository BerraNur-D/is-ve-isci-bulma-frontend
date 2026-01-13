import { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams, Link } from "react-router-dom";
import { api } from "../../lib/api";
import { motion } from "framer-motion";

type Offer = {
  id: number;
  title: string;
  description?: string | null;
  offered_salary?: number | null;
  employment_type?: "Full-time" | "Part-time" | "Contract" | "Internship" | null;
  work_model?: "On-site" | "Remote" | "Hybrid" | null;
  status?: string;
  expires_at?: string | null;
  name: string;
  surname: string;
};

export default function OfferEdit() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");

  const [form, setForm] = useState({
    title: "",
    description: "",
    offered_salary: "",
    employment_type: "" as any,
    work_model: "" as any,
    expires_at: "",
  });

  useEffect(() => {
    (async () => {
      try {
        setLoading(true);
        const res = await api.get<Offer>(`/company/offers/${id}`);
        const o = res.data;

        setForm({
          title: o.title ?? "",
          description: o.description ?? "",
          offered_salary: o.offered_salary != null ? String(o.offered_salary) : "",
          employment_type: o.employment_type ?? "",
          work_model: o.work_model ?? "",
          expires_at: o.expires_at ? o.expires_at.substring(0, 10) : "",
        });
      } catch (e: any) {
        setErr(e?.response?.data?.message || "Teklif yüklenemedi.");
      } finally {
        setLoading(false);
      }
    })();
  }, [id]);

  const canSave = useMemo(() => !!form.title.trim(), [form.title]);

  const save = async () => {
    setSaving(true);
    setErr("");
    setMsg("");
    try {
      await api.put(`/company/offers/${id}`, {
        title: form.title.trim(),
        description: form.description?.trim() ? form.description.trim() : null,
        offered_salary: form.offered_salary ? Number(form.offered_salary) : null,
        employment_type: form.employment_type || null,
        work_model: form.work_model || null,
        expires_at: form.expires_at || null,
      });
      setMsg("Teklif güncellendi.");
    } catch (e: any) {
      setErr(e?.response?.data?.message || "Teklif güncellenemedi.");
    } finally {
      setSaving(false);
    }
  };

  const remove = async () => {
    if (!confirm("Teklifi silmek istediğine emin misin?")) return;
    setDeleting(true);
    setErr("");
    try {
      await api.delete(`/company/offers/${id}`);
      navigate("/c/jobs");
    } catch (e: any) {
      setErr(e?.response?.data?.message || "Teklif silinemedi.");
    } finally {
      setDeleting(false);
    }
  };

  if (loading) return <div className="p-6">Yükleniyor…</div>;
  if (err && !msg) {
  }

  return (
    <div className="max-w-3xl mx-auto px-4">
      <div className="flex items-end justify-between gap-3 flex-wrap">
        <div>
          <h1 className="mt-3 text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900">
            Teklif Güncelle
          </h1>
        </div>

        <div className="flex gap-2">
          <Link
            to="/c/jobs"
            className="h-10 px-4 rounded-2xl bg-white/80 ring-1 ring-slate-200/70 hover:bg-white hover:ring-slate-300 transition text-sm font-semibold text-slate-700 flex items-center"
          >
            Geri
          </Link>
        </div>
      </div>

      {(msg || err) && (
        <div
          className={`mt-4 rounded-2xl p-4 ring-1 text-sm font-medium ${
            err ? "bg-rose-500/10 ring-rose-500/15 text-rose-700" : "bg-green-500/10 ring-green-500/15 text-green-700"
          }`}
        >
          {err || msg}
        </div>
      )}

      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="mt-6 rounded-[1.5rem] bg-white/85 backdrop-blur ring-1 ring-slate-200/70 shadow-sm p-6"
      >
        <Field label="Başlık">
          <input
            className="h-11 w-full rounded-2xl bg-white/80 ring-1 ring-slate-200/70 px-3 focus:outline-none focus:ring-2 focus:ring-blue-400/40"
            value={form.title}
            onChange={(e) => setForm((s) => ({ ...s, title: e.target.value }))}
          />
        </Field>

        <div className="mt-4">
          <label className="text-xs font-semibold text-slate-600">Açıklama</label>
          <textarea
            className="mt-1 w-full min-h-[140px] rounded-2xl bg-white/80 ring-1 ring-slate-200/70 p-3 focus:outline-none focus:ring-2 focus:ring-blue-400/40"
            value={form.description}
            onChange={(e) => setForm((s) => ({ ...s, description: e.target.value }))}
          />
        </div>

        <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-3">
          <Field label="Teklif Edilen Ücret">
            <input
              className="h-11 w-full rounded-2xl bg-white/80 ring-1 ring-slate-200/70 px-3 focus:outline-none focus:ring-2 focus:ring-blue-400/40"
              value={form.offered_salary}
              onChange={(e) => setForm((s) => ({ ...s, offered_salary: e.target.value }))}
              placeholder="Örn: 45000"
            />
          </Field>

          <Field label="Son Tarih">
            <input
              type="date"
              className="h-11 w-full rounded-2xl bg-white/80 ring-1 ring-slate-200/70 px-3 focus:outline-none focus:ring-2 focus:ring-blue-400/40"
              value={form.expires_at}
              onChange={(e) => setForm((s) => ({ ...s, expires_at: e.target.value }))}
            />
          </Field>

          <Field label="İstihdam Türü">
            <select
              className="h-11 w-full rounded-2xl bg-white/80 ring-1 ring-slate-200/70 px-3 focus:outline-none focus:ring-2 focus:ring-blue-400/40"
              value={form.employment_type}
              onChange={(e) => setForm((s) => ({ ...s, employment_type: e.target.value }))}
            >
              <option value="">Seç</option>
              <option value="Full-time">Full-time</option>
              <option value="Part-time">Part-time</option>
              <option value="Contract">Contract</option>
              <option value="Internship">Internship</option>
            </select>
          </Field>

          <Field label="Çalışma Modeli">
            <select
              className="h-11 w-full rounded-2xl bg-white/80 ring-1 ring-slate-200/70 px-3 focus:outline-none focus:ring-2 focus:ring-blue-400/40"
              value={form.work_model}
              onChange={(e) => setForm((s) => ({ ...s, work_model: e.target.value }))}
            >
              <option value="">Seç</option>
              <option value="On-site">On-site</option>
              <option value="Remote">Remote</option>
              <option value="Hybrid">Hybrid</option>
            </select>
          </Field>
        </div>

        <div className="mt-6 flex justify-end gap-2">
          <motion.button
            whileTap={{ scale: 0.98 }}
            onClick={remove}
            disabled={deleting}
            className="h-11 px-5 rounded-2xl bg-white/80 ring-1 ring-rose-500/25 text-rose-700 hover:bg-white transition font-semibold disabled:opacity-60"
          >
            {deleting ? "Siliniyor…" : "Sil"}
          </motion.button>

          <motion.button
            whileHover={{ y: -1 }}
            whileTap={{ scale: 0.98 }}
            onClick={save}
            disabled={saving || !canSave}
            className="h-11 px-6 rounded-2xl text-sm font-semibold text-white shadow-sm transition
                       bg-gradient-to-r from-blue-500 to-rose-500 hover:shadow-md
                       disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {saving ? "Kaydediliyor…" : "Kaydet"}
          </motion.button>
        </div>
      </motion.div>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <div className="text-xs font-semibold text-slate-600">{label}</div>
      <div className="mt-1">{children}</div>
    </div>
  );
}