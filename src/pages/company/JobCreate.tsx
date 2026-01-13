import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "../../lib/api";
import { ErrorBanner } from "@app/components/ui/State";
import { motion } from "framer-motion";

type SkillLevel = "" | "Basic" | "Intermediate" | "Advanced";
type JobSkillDraft = { name: string; level: SkillLevel };

export default function JobCreate() {
  const navigate = useNavigate();

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const [form, setForm] = useState({
    title: "",
    description: "",
    location: "",
    salary_min: "",
    salary_max: "",
    employment_type: "",
    work_model: "",
    experience_level: "",
    expires_at: "",
  });

  const [skillDraft, setSkillDraft] = useState<JobSkillDraft>({ name: "", level: "" });
  const [jobSkills, setJobSkills] = useState<JobSkillDraft[]>([]);

  const canSubmit = useMemo(() => {
    return !!form.title.trim() && !!form.location.trim() && !!form.description.trim();
  }, [form.title, form.location, form.description]);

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

  const onSubmit = async () => {
    setSaving(true);
    setError("");
    try {
      await api.post("/company/jobs", {
        ...form,
        salary_min: form.salary_min ? Number(form.salary_min) : null,
        salary_max: form.salary_max ? Number(form.salary_max) : null,
        expires_at: form.expires_at || null,
        job_skills: jobSkills.map((s) => ({ name: s.name, level: s.level || null })),
      });
      navigate("/c/jobs");
    } catch (e: any) {
      setError(e?.response?.data?.message || "İlan oluşturulamadı.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4">
      <div className="flex items-end justify-between gap-3 flex-wrap mb-6">
        <div>
          <h1 className="mt-3 text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900">
            İlan Ver
          </h1>
        </div>

        <motion.button
          whileTap={{ scale: 0.98 }}
          onClick={() => navigate("/c/jobs")}
          className="h-10 px-4 rounded-2xl bg-white/80 ring-1 ring-slate-200/70 hover:bg-white hover:ring-slate-300 transition text-sm font-semibold text-slate-700"
        >
          Vazgeç
        </motion.button>
      </div>

      {error && (
        <div className="mb-4">
          <ErrorBanner message={error} />
        </div>
      )}

      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="rounded-[1.5rem] bg-white/85 backdrop-blur ring-1 ring-slate-200/70 shadow-sm p-6"
      >
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <Field label="Pozisyon başlığı">
            <input
              className="h-11 w-full rounded-2xl bg-white/80 ring-1 ring-slate-200/70 px-3 focus:outline-none focus:ring-2 focus:ring-blue-400/40"
              placeholder="Örn: Frontend Developer"
              value={form.title}
              onChange={(e) => setForm((s) => ({ ...s, title: e.target.value }))}
            />
          </Field>

          <Field label="Şehir">
            <input
              className="h-11 w-full rounded-2xl bg-white/80 ring-1 ring-slate-200/70 px-3 focus:outline-none focus:ring-2 focus:ring-blue-400/40"
              placeholder="Örn: İstanbul"
              value={form.location}
              onChange={(e) => setForm((s) => ({ ...s, location: e.target.value }))}
            />
          </Field>
        </div>

        <div className="mt-4">
          <label className="text-xs font-semibold text-slate-600">İlan açıklaması</label>
          <textarea
            className="mt-1 min-h-[160px] w-full rounded-2xl bg-white/80 ring-1 ring-slate-200/70 p-3 focus:outline-none focus:ring-2 focus:ring-blue-400/40"
            placeholder="Rol, sorumluluklar, aranan kriterler..."
            value={form.description}
            onChange={(e) => setForm((s) => ({ ...s, description: e.target.value }))}
          />
        </div>

        <div className="mt-5 grid grid-cols-1 md:grid-cols-2 gap-3">
          <Field label="İstihdam türü">
            <select
              className="h-11 w-full rounded-2xl bg-white/80 ring-1 ring-slate-200/70 px-3 focus:outline-none focus:ring-2 focus:ring-blue-400/40"
              value={form.employment_type}
              onChange={(e) => setForm((s) => ({ ...s, employment_type: e.target.value }))}
            >
              <option value="">Seçiniz</option>
              <option value="Full-time">Tam zamanlı</option>
              <option value="Part-time">Yarı zamanlı</option>
              <option value="Internship">Staj</option>
              <option value="Contract">Sözleşmeli</option>
            </select>
          </Field>

          <Field label="Çalışma modeli">
            <select
              className="h-11 w-full rounded-2xl bg-white/80 ring-1 ring-slate-200/70 px-3 focus:outline-none focus:ring-2 focus:ring-blue-400/40"
              value={form.work_model}
              onChange={(e) => setForm((s) => ({ ...s, work_model: e.target.value }))}
            >
              <option value="">Seçiniz</option>
              <option value="Remote">Uzaktan</option>
              <option value="Hybrid">Hibrit</option>
              <option value="On-site">Ofis</option>
            </select>
          </Field>

          <Field label="Deneyim seviyesi">
            <select
              className="h-11 w-full rounded-2xl bg-white/80 ring-1 ring-slate-200/70 px-3 focus:outline-none focus:ring-2 focus:ring-blue-400/40"
              value={form.experience_level}
              onChange={(e) => setForm((s) => ({ ...s, experience_level: e.target.value }))}
            >
              <option value="">Seçiniz</option>
              <option value="Junior">Junior</option>
              <option value="Mid">Mid</option>
              <option value="Senior">Senior</option>
            </select>
          </Field>

          <Field label="Son başvuru tarihi">
            <input
              type="date"
              className="h-11 w-full rounded-2xl bg-white/80 ring-1 ring-slate-200/70 px-3 focus:outline-none focus:ring-2 focus:ring-blue-400/40"
              value={form.expires_at}
              onChange={(e) => setForm((s) => ({ ...s, expires_at: e.target.value }))}
            />
          </Field>
        </div>

        <div className="mt-5 grid grid-cols-1 md:grid-cols-2 gap-3">
          <Field label="Min maaş (ops.)">
            <input
              type="number"
              className="h-11 w-full rounded-2xl bg-white/80 ring-1 ring-slate-200/70 px-3 focus:outline-none focus:ring-2 focus:ring-blue-400/40"
              placeholder="Örn: 30000"
              value={form.salary_min}
              onChange={(e) => setForm((s) => ({ ...s, salary_min: e.target.value }))}
            />
          </Field>
          <Field label="Max maaş (ops.)">
            <input
              type="number"
              className="h-11 w-full rounded-2xl bg-white/80 ring-1 ring-slate-200/70 px-3 focus:outline-none focus:ring-2 focus:ring-blue-400/40"
              placeholder="Örn: 60000"
              value={form.salary_max}
              onChange={(e) => setForm((s) => ({ ...s, salary_max: e.target.value }))}
            />
          </Field>
        </div>

        <div className="mt-6 rounded-[1.25rem] bg-slate-50/70 ring-1 ring-slate-200/70 p-4">
          <div className="flex items-center justify-between gap-3 flex-wrap">
            <div>
              <div className="font-extrabold text-slate-900">Aranan Yetenekler</div>
            </div>
          </div>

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

        <div className="pt-6 flex justify-end gap-3">
          <motion.button
            whileTap={{ scale: 0.98 }}
            onClick={() => navigate("/c/jobs")}
            className="h-11 px-5 rounded-2xl bg-white/80 ring-1 ring-slate-200/70 hover:bg-white hover:ring-slate-300 transition font-semibold text-slate-700"
          >
            Vazgeç
          </motion.button>

          <motion.button
            whileHover={{ y: -1 }}
            whileTap={{ scale: 0.98 }}
            onClick={onSubmit}
            disabled={saving || !canSubmit}
            className="h-11 px-6 rounded-2xl text-sm font-semibold text-white shadow-sm transition
                       bg-gradient-to-r from-blue-500 to-rose-500 hover:shadow-md
                       disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {saving ? "Yayınlanıyor…" : "Yayınla"}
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

function trLevel(lvl: Exclude<SkillLevel, "">) {
  return lvl === "Basic" ? "Temel" : lvl === "Intermediate" ? "Orta" : "İleri";
}