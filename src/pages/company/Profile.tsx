import { useEffect, useState } from "react";
import { api } from "../../lib/api";
import { ErrorBanner } from "@app/components/ui/State";
import { motion } from "framer-motion";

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
      const res = await api.get("/company/profile");
      setForm({
        name: res.data.name ?? "",
        city: res.data.city ?? "",
        sector_id: res.data.sector_id?.toString() ?? "",
        description: res.data.description ?? "",
        logo_url: res.data.logo_url ?? "",
      });
    } catch {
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
      <div className="max-w-3xl mx-auto px-4">
        <div className="rounded-[1.5rem] bg-white/85 ring-1 ring-slate-200/70 p-6 animate-pulse h-72" />
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto px-4">
      <div className="flex items-end justify-between gap-3 flex-wrap mb-6">
        <div>
          <h1 className="mt-3 text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900">
            Şirket Profili
          </h1>
        </div>

        <motion.button
          whileHover={{ y: -1 }}
          whileTap={{ scale: 0.98 }}
          onClick={loadProfile}
          className="h-10 px-4 rounded-2xl bg-white/80 ring-1 ring-slate-200/70
                     hover:bg-white hover:ring-slate-300 transition text-sm font-semibold text-slate-700"
        >
          Yenile
        </motion.button>
      </div>

      {error && (
        <div className="mb-4">
          <ErrorBanner message={error} />
        </div>
      )}

      {success && (
        <div className="mb-4 bg-green-500/10 ring-1 ring-green-500/15 text-green-700 rounded-2xl p-4 text-sm font-medium">
          {success}
        </div>
      )}

      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="rounded-[1.5rem] bg-white/85 backdrop-blur ring-1 ring-slate-200/70 shadow-sm p-6"
      >

        <div className="flex items-center gap-4">
          {form.logo_url ? (
            <img
              src={form.logo_url}
              alt="Logo"
              className="h-16 w-16 rounded-2xl object-cover ring-1 ring-slate-200/70"
            />
          ) : (
            <div className="h-16 w-16 rounded-2xl bg-slate-50 ring-1 ring-slate-200/70 flex items-center justify-center text-xs text-slate-400">
              Logo
            </div>
          )}

          <div className="flex-1">
            <label className="text-xs font-semibold text-slate-600">Logo URL</label>
            <input
              className="mt-1 h-11 w-full rounded-2xl bg-white/80 ring-1 ring-slate-200/70 px-3
                         focus:outline-none focus:ring-2 focus:ring-blue-400/40"
              placeholder="https://..."
              value={form.logo_url}
              onChange={(e) => setForm((s) => ({ ...s, logo_url: e.target.value }))}
            />
          </div>
        </div>

        <div className="mt-5 grid grid-cols-1 md:grid-cols-2 gap-3">
          <Field label="Şirket adı">
            <input
              className="h-11 w-full rounded-2xl bg-white/80 ring-1 ring-slate-200/70 px-3
                         focus:outline-none focus:ring-2 focus:ring-blue-400/40"
              placeholder="Örn: İşMeydanı A.Ş."
              value={form.name}
              onChange={(e) => setForm((s) => ({ ...s, name: e.target.value }))}
            />
          </Field>

          <Field label="Şehir">
            <input
              className="h-11 w-full rounded-2xl bg-white/80 ring-1 ring-slate-200/70 px-3
                         focus:outline-none focus:ring-2 focus:ring-blue-400/40"
              placeholder="Örn: İstanbul"
              value={form.city}
              onChange={(e) => setForm((s) => ({ ...s, city: e.target.value }))}
            />
          </Field>

          <Field label="Sektör">
            <select
              className="h-11 w-full rounded-2xl bg-white/80 ring-1 ring-slate-200/70 px-3
                         focus:outline-none focus:ring-2 focus:ring-blue-400/40"
              value={form.sector_id}
              onChange={(e) => setForm((s) => ({ ...s, sector_id: e.target.value }))}
            >
              <option value="">Seçiniz</option>
              <option value="1">Yazılım</option>
              <option value="2">Finans</option>
              <option value="3">E-ticaret</option>
              <option value="4">Sağlık</option>
              <option value="5">Eğitim</option>
            </select>
          </Field>
        </div>

        <div className="mt-4">
          <label className="text-xs font-semibold text-slate-600">Şirket hakkında</label>
          <textarea
            className="mt-1 min-h-[150px] w-full rounded-2xl bg-white/80 ring-1 ring-slate-200/70 p-3
                       focus:outline-none focus:ring-2 focus:ring-blue-400/40"
            placeholder="Kısa, net ve güven veren bir anlatım…"
            value={form.description}
            onChange={(e) => setForm((s) => ({ ...s, description: e.target.value }))}
          />
        </div>

        <div className="pt-5 flex justify-end">
          <motion.button
            whileHover={{ y: -1 }}
            whileTap={{ scale: 0.98 }}
            onClick={saveProfile}
            disabled={saving}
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