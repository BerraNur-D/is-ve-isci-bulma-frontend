import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { api } from "../../lib/api";
import { motion } from "framer-motion";

type JobSeeker = {
  user_id: number;
  name: string;
  surname: string;
  city?: string | null;
  about?: string | null;
  cv_url?: string | null;
};

const EMPLOYMENT_TYPES = ["Full-time", "Part-time", "Contract", "Internship"] as const;
const WORK_MODELS = ["On-site", "Remote", "Hybrid"] as const;

export default function OfferCreateForm() {
  const { jobseekerId } = useParams();
  const nav = useNavigate();

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [msg, setMsg] = useState("");

  const [js, setJs] = useState<JobSeeker | null>(null);

  const [form, setForm] = useState({
    title: "",
    description: "",
    offered_salary: "" as string,
    employment_type: "Full-time",
    work_model: "On-site",
    expires_at: "",
  });

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      setError("");
      try {
        const res = await api.get<JobSeeker>(`/company/jobseekers/${jobseekerId}`);
        setJs(res.data);
      } catch (e: any) {
        setError(e?.response?.data?.message || "Aday bilgisi yüklenemedi.");
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [jobseekerId]);

  const canSubmit = useMemo(() => {
    return !!form.title.trim() && !!form.expires_at && !!form.employment_type && !!form.work_model;
  }, [form.title, form.expires_at, form.employment_type, form.work_model]);

  const submit = async () => {
    setSaving(true);
    setError("");
    setMsg("");
    try {
      await api.post("/company/offers", {
        jobseeker_id: Number(jobseekerId),
        title: form.title.trim(),
        description: form.description.trim() || null,
        offered_salary: form.offered_salary === "" ? null : Number(form.offered_salary),
        employment_type: form.employment_type,
        work_model: form.work_model,
        expires_at: form.expires_at,
      });

      setMsg("Teklif gönderildi.");
      setTimeout(() => nav("/c/offers/select"), 500);
    } catch (e: any) {
      setError(e?.response?.data?.message || "Teklif gönderilemedi.");
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div className="p-6">Yükleniyor…</div>;

  if (!js) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-6">
        <div className="rounded-2xl p-4 bg-rose-500/10 ring-1 ring-rose-500/15 text-rose-700 text-sm font-medium">
          {error || "Aday yok."}
        </div>
        <div className="mt-3">
          <Link to="/c/offers/select" className="underline text-blue-700 font-semibold">
            Geri dön
          </Link>
        </div>
      </div>
    );
  }

  const API_BASE = "http://localhost:3000";
  const cvHref = js.cv_url ? (js.cv_url.startsWith("http") ? js.cv_url : `${API_BASE}${js.cv_url}`) : "";

  return (
    <div className="max-w-3xl mx-auto px-4">
      <div className="flex items-end justify-between gap-3 flex-wrap">
        <div>
          <h1 className="mt-3 text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900">
            Teklif Oluştur
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            {js.name} {js.surname} • {js.city ?? "Şehir yok"}
          </p>
        </div>

        <div className="flex gap-2">
          <Link
            to="/c/offers/select"
            className="h-10 px-4 rounded-2xl bg-white/80 ring-1 ring-slate-200/70 hover:bg-white hover:ring-slate-300 transition text-sm font-semibold text-slate-700 flex items-center"
          >
            Geri
          </Link>
          <a
            href={cvHref}
            target="_blank"
            rel="noreferrer"
            className={`h-10 px-4 rounded-2xl bg-white/80 ring-1 ring-slate-200/70 hover:bg-white hover:ring-slate-300 transition text-sm font-semibold text-slate-700 flex items-center ${
              !js.cv_url ? "pointer-events-none opacity-50" : ""
            }`}
          >
            CV
          </a>
        </div>
      </div>

      {(error || msg) && (
        <div
          className={`mt-4 rounded-2xl p-4 ring-1 text-sm font-medium ${
            error ? "bg-rose-500/10 ring-rose-500/15 text-rose-700" : "bg-green-500/10 ring-green-500/15 text-green-700"
          }`}
        >
          {error || msg}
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
            placeholder="Örn: Frontend Developer"
            value={form.title}
            onChange={(e) => setForm((s) => ({ ...s, title: e.target.value }))}
          />
        </Field>

        <div className="mt-4">
          <label className="text-xs font-semibold text-slate-600">Açıklama (ops.)</label>
          <textarea
            className="mt-1 w-full min-h-[140px] rounded-2xl bg-white/80 ring-1 ring-slate-200/70 p-3 focus:outline-none focus:ring-2 focus:ring-blue-400/40"
            placeholder="Rol detayları, başlangıç tarihi, beklentiler..."
            value={form.description}
            onChange={(e) => setForm((s) => ({ ...s, description: e.target.value }))}
          />
        </div>

        <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-3">
          <Field label="Teklif edilen ücret (ops.)">
            <input
              type="number"
              className="h-11 w-full rounded-2xl bg-white/80 ring-1 ring-slate-200/70 px-3 focus:outline-none focus:ring-2 focus:ring-blue-400/40"
              placeholder="Örn: 45000"
              value={form.offered_salary}
              onChange={(e) => setForm((s) => ({ ...s, offered_salary: e.target.value }))}
            />
          </Field>

          <Field label="Son tarih">
            <input
              type="date"
              className="h-11 w-full rounded-2xl bg-white/80 ring-1 ring-slate-200/70 px-3 focus:outline-none focus:ring-2 focus:ring-blue-400/40"
              value={form.expires_at}
              onChange={(e) => setForm((s) => ({ ...s, expires_at: e.target.value }))}
            />
          </Field>

          <Field label="İstihdam türü">
            <select
              className="h-11 w-full rounded-2xl bg-white/80 ring-1 ring-slate-200/70 px-3 focus:outline-none focus:ring-2 focus:ring-blue-400/40"
              value={form.employment_type}
              onChange={(e) => setForm((s) => ({ ...s, employment_type: e.target.value }))}
            >
              {EMPLOYMENT_TYPES.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </Field>

          <Field label="Çalışma modeli">
            <select
              className="h-11 w-full rounded-2xl bg-white/80 ring-1 ring-slate-200/70 px-3 focus:outline-none focus:ring-2 focus:ring-blue-400/40"
              value={form.work_model}
              onChange={(e) => setForm((s) => ({ ...s, work_model: e.target.value }))}
            >
              {WORK_MODELS.map((m) => (
                <option key={m} value={m}>
                  {m}
                </option>
              ))}
            </select>
          </Field>
        </div>

        <div className="mt-6 flex justify-end">
          <motion.button
            whileHover={{ y: -1 }}
            whileTap={{ scale: 0.98 }}
            disabled={saving || !canSubmit}
            onClick={submit}
            className="h-11 px-6 rounded-2xl text-sm font-semibold text-white shadow-sm transition
                       bg-gradient-to-r from-blue-500 to-rose-500 hover:shadow-md
                       disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {saving ? "Gönderiliyor…" : "Teklifi Gönder"}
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