import { useEffect, useState } from "react";
import { api } from "../../lib/api";
import { ErrorBanner } from "@app/components/ui/State";

export default function CompanyProfile() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [form, setForm] = useState({
    name: "",
    city: "",
    sector_id: "",
    description: "",
    logo_url: "",
  });

  useEffect(() => {
    loadProfile();
  }, []);

  const loadProfile = async () => {
    setLoading(true);
    try {
      // Eğer GET endpoint’in yoksa bu kısmı boş bırakabilirsin
      const res = await api.get("/company/profile");
      setForm({
        name: res.data.name ?? "",
        city: res.data.city ?? "",
        sector_id: res.data.sector_id?.toString() ?? "",
        description: res.data.description ?? "",
        logo_url: res.data.logo_url ?? "",
      });
    } catch {
      // GET yoksa sessiz geç
    } finally {
      setLoading(false);
    }
  };

  const saveProfile = async () => {
    setSaving(true);
    setError("");
    setSuccess("");

    try {
      await api.put("/company/profile", {
        name: form.name,
        city: form.city,
        sector_id: form.sector_id ? Number(form.sector_id) : null,
        description: form.description,
        logo_url: form.logo_url || null,
      });

      setSuccess("Şirket profili güncellendi.");
    } catch (e: any) {
      setError(e?.response?.data?.message || "Profil güncellenemedi.");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-3xl mx-auto">
        <div className="bg-white border rounded-2xl p-6 animate-pulse h-64" />
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto">
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Şirket Profili</h1>

      {error && (
        <div className="mb-4">
          <ErrorBanner message={error} />
        </div>
      )}

      {success && (
        <div className="mb-4 bg-emerald-50 border border-emerald-200 text-emerald-700 rounded-2xl p-4 text-sm">
          {success}
        </div>
      )}

      <div className="bg-white border rounded-2xl p-6 space-y-4">
        {/* Logo */}
        <div className="flex items-center gap-4">
          {form.logo_url ? (
            <img
              src={form.logo_url}
              alt="Logo"
              className="h-16 w-16 rounded-xl object-cover border"
            />
          ) : (
            <div className="h-16 w-16 rounded-xl border bg-gray-50 flex items-center justify-center text-xs text-gray-400">
              Logo
            </div>
          )}

          <input
            className="h-11 flex-1 rounded-xl border px-3"
            placeholder="Logo URL"
            value={form.logo_url}
            onChange={(e) =>
              setForm((s) => ({ ...s, logo_url: e.target.value }))
            }
          />
        </div>

        {/* Company name */}
        <input
          className="h-11 w-full rounded-xl border px-3"
          placeholder="Şirket adı"
          value={form.name}
          onChange={(e) => setForm((s) => ({ ...s, name: e.target.value }))}
        />

        {/* City */}
        <input
          className="h-11 w-full rounded-xl border px-3"
          placeholder="Şehir"
          value={form.city}
          onChange={(e) => setForm((s) => ({ ...s, city: e.target.value }))}
        />

        {/* Sector */}
        <select
          className="h-11 w-full rounded-xl border px-3"
          value={form.sector_id}
          onChange={(e) =>
            setForm((s) => ({ ...s, sector_id: e.target.value }))
          }
        >
          <option value="">Sektör</option>
          <option value="1">Yazılım</option>
          <option value="2">Finans</option>
          <option value="3">E-ticaret</option>
          <option value="4">Sağlık</option>
          <option value="5">Eğitim</option>
        </select>

        {/* Description */}
        <textarea
          className="min-h-[140px] w-full rounded-xl border p-3"
          placeholder="Şirket hakkında"
          value={form.description}
          onChange={(e) =>
            setForm((s) => ({ ...s, description: e.target.value }))
          }
        />

        {/* Actions */}
        <div className="pt-4 flex justify-end">
          <button
            onClick={saveProfile}
            disabled={saving}
            className="h-11 px-6 rounded-xl bg-indigo-600 text-white font-medium disabled:opacity-60"
          >
            {saving ? "Kaydediliyor…" : "Kaydet"}
          </button>
        </div>
      </div>
    </div>
  );
}
