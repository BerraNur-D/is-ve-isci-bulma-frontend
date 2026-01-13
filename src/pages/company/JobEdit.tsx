import { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams, Link } from "react-router-dom";
import { api } from "../../lib/api";
import { motion } from "framer-motion";

type SkillLevel = "" | "Basic" | "Intermediate" | "Advanced";
type JobSkillDraft = { name: string; level: SkillLevel };

type Job = {
  id: number;
  title: string;
  description: string;
  location: string;
  salary_min?: number | null;
  salary_max?: number | null;
  employment_type?: string | null;
  work_model?: string | null;
  experience_level?: string | null;
  expires_at?: string | null;
  is_active: boolean;
  job_skills?: { id?: number; name: string; level: string | null }[];
};

const EMPLOYMENT_TYPES = ["Full-time", "Part-time", "Internship", "Contract"] as const;
const WORK_MODELS = ["On-site", "Remote", "Hybrid"] as const;
const EXPERIENCE_LEVELS = ["Junior", "Mid", "Senior", "Lead"] as const;

export default function JobEdit() {
  const { jobId } = useParams();
  const navigate = useNavigate();

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [msg, setMsg] = useState("");
  const [error, setError] = useState("");

  const [form, setForm] = useState<Job>({
    id: Number(jobId),
    title: "",
    description: "",
    location: "",
    salary_min: null,
    salary_max: null,
    employment_type: null,
    work_model: null,
    experience_level: null,
    expires_at: null,
    is_active: true,
    job_skills: [],
  });

  const [skillDraft, setSkillDraft] = useState<JobSkillDraft>({ name: "", level: "" });
  const [jobSkills, setJobSkills] = useState<JobSkillDraft[]>([]);

  const canSave = useMemo(() => !!form.title.trim() && !!form.location.trim(), [form.title, form.location]);

  const addJobSkill = () => {
    const name = skillDraft.name.trim();
    if (!name) return;

    setJobSkills((prev) => {
      const idx = prev.findIndex((x) => x.name.toLowerCase() === name.toLowerCase());
      if (idx >= 0) {
        const copy = [...prev];
        copy[idx] = { name, level: skillDraft.level };
        return copy;
      }
      return [...prev, { name, level: skillDraft.level }];
    });

    setSkillDraft({ name: "", level: "" });
  };

  const removeJobSkill = (name: string) => setJobSkills((prev) => prev.filter((x) => x.name !== name));

  const loadJob = async () => {
    setLoading(true);
    setError("");
    setMsg("");
    try {
      const res = await api.get(`/company/jobs/${jobId}`);
      const j = res.data;

      setForm({
        id: j.id,
        title: j.title ?? "",
        description: j.description ?? "",
        location: j.location ?? "",
        salary_min: j.salary_min ?? null,
        salary_max: j.salary_max ?? null,
        employment_type: j.employment_type ?? null,
        work_model: j.work_model ?? null,
        experience_level: j.experience_level ?? null,
        expires_at: j.expires_at ? String(j.expires_at).substring(0, 10) : null,
        is_active: !!j.is_active,
        job_skills: Array.isArray(j.job_skills) ? j.job_skills : [],
      });

      setJobSkills(
        Array.isArray(j.job_skills)
          ? j.job_skills.map((x: any) => ({ name: x.name, level: (x.level ?? "") as SkillLevel }))
          : []
      );
    } catch (e: any) {
      setError(e?.response?.data?.message || "İlan yüklenemedi.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadJob();
  }, [jobId]);

  const save = async () => {
    setSaving(true);
    setMsg("");
    setError("");
    try {
      await api.put(`/company/jobs/${jobId}`, {
        title: form.title,
        description: form.description,
        location: form.location,
        is_active: form.is_active,
        salary_min: form.salary_min,
        salary_max: form.salary_max,
        employment_type: form.employment_type,
        work_model: form.work_model,
        experience_level: form.experience_level,
        expires_at: form.expires_at,
        job_skills: jobSkills.map((s) => ({ name: s.name, level: s.level || null })),
      });
      setMsg("İlan güncellendi.");
    } catch (e: any) {
      setError(e?.response?.data?.message || "Güncelleme başarısız.");
    } finally {
      setSaving(false);
    }
  };

  const remove = async () => {
    if (!confirm("Bu ilanı silmek istediğine emin misin?")) return;
    setDeleting(true);
    setError("");
    try {
      await api.delete(`/company/jobs/${jobId}`);
      navigate("/c/jobs");
    } catch (e: any) {
      setError(e?.response?.data?.message || "Silme başarısız.");
    } finally {
      setDeleting(false);
    }
  };

  if (loading) return <div className="p-6">Yükleniyor…</div>;

  return (
    <div className="max-w-4xl mx-auto px-4">
      <div className="flex items-end justify-between gap-3 flex-wrap">
        <div>
          <h1 className="mt-3 text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900">
            İlan Detayı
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

      {(msg || error) && (
        <div
          className={`mt-4 rounded-2xl p-4 ring-1 text-sm font-medium ${
            error
              ? "bg-rose-500/10 ring-rose-500/15 text-rose-700"
              : "bg-green-500/10 ring-green-500/15 text-green-700"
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
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <Field label="Başlık">
            <input
              className="h-11 w-full rounded-2xl bg-white/80 ring-1 ring-slate-200/70 px-3 focus:outline-none focus:ring-2 focus:ring-blue-400/40"
              value={form.title}
              onChange={(e) => setForm((s) => ({ ...s, title: e.target.value }))}
              placeholder="Örn: Frontend Developer"
            />
          </Field>

          <Field label="Şehir / Lokasyon">
            <input
              className="h-11 w-full rounded-2xl bg-white/80 ring-1 ring-slate-200/70 px-3 focus:outline-none focus:ring-2 focus:ring-blue-400/40"
              value={form.location}
              onChange={(e) => setForm((s) => ({ ...s, location: e.target.value }))}
              placeholder="Örn: Ankara"
            />
          </Field>

          <Field label="Çalışma türü">
            <select
              className="h-11 w-full rounded-2xl bg-white/80 ring-1 ring-slate-200/70 px-3 focus:outline-none focus:ring-2 focus:ring-blue-400/40"
              value={form.employment_type ?? ""}
              onChange={(e) => setForm((s) => ({ ...s, employment_type: e.target.value || null }))}
            >
              <option value="">Seç</option>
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
              value={form.work_model ?? ""}
              onChange={(e) => setForm((s) => ({ ...s, work_model: e.target.value || null }))}
            >
              <option value="">Seç</option>
              {WORK_MODELS.map((m) => (
                <option key={m} value={m}>
                  {m}
                </option>
              ))}
            </select>
          </Field>

          <Field label="Deneyim seviyesi">
            <select
              className="h-11 w-full rounded-2xl bg-white/80 ring-1 ring-slate-200/70 px-3 focus:outline-none focus:ring-2 focus:ring-blue-400/40"
              value={form.experience_level ?? ""}
              onChange={(e) => setForm((s) => ({ ...s, experience_level: e.target.value || null }))}
            >
              <option value="">Seç</option>
              {EXPERIENCE_LEVELS.map((lvl) => (
                <option key={lvl} value={lvl}>
                  {lvl}
                </option>
              ))}
            </select>
          </Field>

          <Field label="Son başvuru tarihi">
            <input
              type="date"
              className="h-11 w-full rounded-2xl bg-white/80 ring-1 ring-slate-200/70 px-3 focus:outline-none focus:ring-2 focus:ring-blue-400/40"
              value={form.expires_at ?? ""}
              onChange={(e) => setForm((s) => ({ ...s, expires_at: e.target.value || null }))}
            />
          </Field>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mt-4">
          <Field label="Min Maaş">
            <input
              type="number"
              className="h-11 w-full rounded-2xl bg-white/80 ring-1 ring-slate-200/70 px-3 focus:outline-none focus:ring-2 focus:ring-blue-400/40"
              value={form.salary_min ?? ""}
              onChange={(e) =>
                setForm((s) => ({ ...s, salary_min: e.target.value === "" ? null : Number(e.target.value) }))
              }
            />
          </Field>

          <Field label="Max Maaş">
            <input
              type="number"
              className="h-11 w-full rounded-2xl bg-white/80 ring-1 ring-slate-200/70 px-3 focus:outline-none focus:ring-2 focus:ring-blue-400/40"
              value={form.salary_max ?? ""}
              onChange={(e) =>
                setForm((s) => ({ ...s, salary_max: e.target.value === "" ? null : Number(e.target.value) }))
              }
            />
          </Field>
        </div>

        <div className="mt-4">
          <label className="text-xs font-semibold text-slate-600">Açıklama</label>
          <textarea
            className="mt-1 w-full min-h-[180px] rounded-2xl bg-white/80 ring-1 ring-slate-200/70 p-3 focus:outline-none focus:ring-2 focus:ring-blue-400/40"
            value={form.description}
            onChange={(e) => setForm((s) => ({ ...s, description: e.target.value }))}
          />
        </div>

        <div className="mt-6 rounded-[1.25rem] bg-slate-50/70 ring-1 ring-slate-200/70 p-4">
          <div className="font-extrabold text-slate-900">Aranan Yetenekler</div>

          <div className="mt-3 grid grid-cols-1 md:grid-cols-3 gap-2">
            <input
              className="h-11 rounded-2xl bg-white/80 ring-1 ring-slate-200/70 px-3 focus:outline-none focus:ring-2 focus:ring-emerald-400/40"
              placeholder="Örn: React"
              value={skillDraft.name}
              onChange={(e) => setSkillDraft((s) => ({ ...s, name: e.target.value }))}
            />

            <select
              className="h-11 rounded-2xl bg-white/80 ring-1 ring-slate-200/70 px-3 focus:outline-none focus:ring-2 focus:ring-emerald-400/40"
              value={skillDraft.level}
              onChange={(e) => setSkillDraft((s) => ({ ...s, level: e.target.value as any }))}
            >
              <option value="">Seviye (ops.)</option>
              <option value="Basic">Temel</option>
              <option value="Intermediate">Orta</option>
              <option value="Advanced">İleri</option>
            </select>

            <motion.button
              whileTap={{ scale: 0.98 }}
              type="button"
              onClick={addJobSkill}
              className="h-11 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold"
            >
              Ekle
            </motion.button>
          </div>

          {jobSkills.length === 0 ? (
            <div className="text-sm text-slate-600 mt-3">Henüz yetenek eklenmedi.</div>
          ) : (
            <div className="flex flex-wrap gap-2 mt-3">
              {jobSkills.map((s) => (
                <span
                  key={s.name}
                  className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/80 ring-1 ring-slate-200/70 text-sm"
                >
                  <span className="font-semibold text-slate-900">{s.name}</span>
                  {s.level ? <span className="text-slate-500">• {trLevel(s.level)}</span> : null}
                  <button
                    type="button"
                    onClick={() => removeJobSkill(s.name)}
                    className="text-slate-400 hover:text-rose-600 font-bold"
                    title="Sil"
                  >
                    ✕
                  </button>
                </span>
              ))}
            </div>
          )}
        </div>

        <div className="mt-6 flex items-center justify-between gap-3 flex-wrap">
          <div className="flex items-center gap-2">
            <span className="text-sm font-semibold text-slate-700">İlan durumu</span>
            <Toggle
              checked={form.is_active}
              onChange={(v) => setForm((s) => ({ ...s, is_active: v }))}
            />
            <span className="text-sm text-slate-600">{form.is_active ? "Aktif" : "Pasif"}</span>
          </div>

          <div className="flex gap-2">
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
              {saving ? "Kaydediliyor…" : "Güncelle"}
            </motion.button>
          </div>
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

function Toggle({ checked, onChange }: { checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <button
      type="button"
      onClick={() => onChange(!checked)}
      className={`relative inline-flex h-7 w-12 items-center rounded-full transition ring-1 ${
        checked ? "bg-green-600 ring-green-600/30" : "bg-slate-300 ring-slate-300/40"
      }`}
      aria-pressed={checked}
    >
      <span
        className={`inline-block h-5 w-5 transform rounded-full bg-white shadow transition ${
          checked ? "translate-x-6" : "translate-x-1"
        }`}
      />
    </button>
  );
}

function trLevel(lvl: Exclude<SkillLevel, "">) {
  return lvl === "Basic" ? "Temel" : lvl === "Intermediate" ? "Orta" : "İleri";
}