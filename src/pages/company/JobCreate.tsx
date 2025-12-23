import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "../../lib/api";
import { ErrorBanner } from "@app/components/ui/State";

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

  const onSubmit = async () => {
    setSaving(true);
    setError("");

    try {
      await api.post("/company/jobs", {
        ...form,
        salary_min: form.salary_min ? Number(form.salary_min) : null,
        salary_max: form.salary_max ? Number(form.salary_max) : null,
        expires_at: form.expires_at || null,
      });

      navigate("/c/jobs"); // ilanlarım
    } catch (e: any) {
      setError(e?.response?.data?.message || "İlan oluşturulamadı.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto">
      <h1 className="text-2xl font-bold text-gray-900 mb-6">İlan Ver</h1>

      {error && (
        <div className="mb-4">
          <ErrorBanner message={error} />
        </div>
      )}

      <div className="bg-white border rounded-2xl p-6 space-y-4">
        {/* Title */}
        <input
          className="h-11 w-full rounded-xl border px-3"
          placeholder="Pozisyon başlığı"
          value={form.title}
          onChange={(e) => setForm((s) => ({ ...s, title: e.target.value }))}
        />

        {/* Location */}
        <input
          className="h-11 w-full rounded-xl border px-3"
          placeholder="Şehir"
          value={form.location}
          onChange={(e) => setForm((s) => ({ ...s, location: e.target.value }))}
        />

        {/* Description */}
        <textarea
          className="min-h-[140px] w-full rounded-xl border p-3"
          placeholder="İlan açıklaması"
          value={form.description}
          onChange={(e) =>
            setForm((s) => ({ ...s, description: e.target.value }))
          }
        />

        {/* Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Employment type */}
          <select
            className="h-11 rounded-xl border px-3"
            value={form.employment_type}
            onChange={(e) =>
              setForm((s) => ({ ...s, employment_type: e.target.value }))
            }
          >
            <option value="">İstihdam türü</option>
            <option value="FullTime">Full-time</option>
            <option value="PartTime">Part-time</option>
            <option value="Intern">Staj</option>
            <option value="Contract">Sözleşmeli</option>
          </select>

          {/* Work model */}
          <select
            className="h-11 rounded-xl border px-3"
            value={form.work_model}
            onChange={(e) =>
              setForm((s) => ({ ...s, work_model: e.target.value }))
            }
          >
            <option value="">Çalışma modeli</option>
            <option value="Remote">Remote</option>
            <option value="Hybrid">Hybrid</option>
            <option value="Onsite">Ofis</option>
          </select>

          {/* Experience */}
          <select
            className="h-11 rounded-xl border px-3"
            value={form.experience_level}
            onChange={(e) =>
              setForm((s) => ({ ...s, experience_level: e.target.value }))
            }
          >
            <option value="">Deneyim seviyesi</option>
            <option value="Junior">Junior</option>
            <option value="Mid">Mid</option>
            <option value="Senior">Senior</option>
          </select>

          {/* Expires */}
          <input
            type="date"
            className="h-11 rounded-xl border px-3"
            value={form.expires_at}
            onChange={(e) =>
              setForm((s) => ({ ...s, expires_at: e.target.value }))
            }
          />
        </div>

        {/* Salary */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <input
            type="number"
            className="h-11 rounded-xl border px-3"
            placeholder="Min maaş (opsiyonel)"
            value={form.salary_min}
            onChange={(e) =>
              setForm((s) => ({ ...s, salary_min: e.target.value }))
            }
          />
          <input
            type="number"
            className="h-11 rounded-xl border px-3"
            placeholder="Max maaş (opsiyonel)"
            value={form.salary_max}
            onChange={(e) =>
              setForm((s) => ({ ...s, salary_max: e.target.value }))
            }
          />
        </div>

        {/* Actions */}
        <div className="pt-4 flex justify-end gap-3">
          <button
            onClick={() => navigate("/c/jobs")}
            className="h-11 px-5 rounded-xl border bg-white"
          >
            Vazgeç
          </button>

          <button
            onClick={onSubmit}
            disabled={saving}
            className="h-11 px-6 rounded-xl bg-indigo-600 text-white font-medium disabled:opacity-60"
          >
            {saving ? "Yayınlanıyor…" : "Yayınla"}
          </button>
        </div>
      </div>
    </div>
  );
}
