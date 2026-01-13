import { useMemo, useState } from "react";
import { useAuth } from "../../app/providers/AuthProvider";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";

type Role = "JobSeeker" | "Company";

type RegisterForm = {
  email?: string;
  password?: string;
  name?: string;
  surname?: string;
  company_name?: string;
};

export default function Register() {
  const { register, login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const redirectTo = useMemo(() => {
    return (location.state as any)?.redirectTo || "/";
  }, [location.state]);

  const [type, setType] = useState<Role>("JobSeeker");
  const [form, setForm] = useState<RegisterForm>({});
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const update = (key: keyof RegisterForm, value: string) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const validate = () => {
    if (!form.email?.trim()) return "E-posta zorunlu.";
    if (!form.password || form.password.length < 6) return "Şifre en az 6 karakter olmalı.";
    if (type === "JobSeeker") {
      if (!form.name?.trim()) return "Ad zorunlu.";
      if (!form.surname?.trim()) return "Soyad zorunlu.";
    } else {
      if (!form.company_name?.trim()) return "Şirket adı zorunlu.";
    }
    return "";
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    const v = validate();
    if (v) {
      setError(v);
      return;
    }

    setLoading(true);
    try {
      await register({ ...form, role: type });
      await login(form.email!, form.password!, type);
      navigate(redirectTo, { replace: true });
    } catch {
      setError("Kayıt başarısız. Tekrar deneyin.");
    } finally {
      setLoading(false);
    }
  };

  const tabBase =
    "h-12 rounded-2xl text-sm font-semibold transition flex items-center justify-center";
  const tabActive =
    "bg-white text-slate-900 shadow-sm ring-1 ring-slate-200/70";
  const tabInactive = "text-slate-600 hover:text-slate-900";

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-slate-50">
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute -top-24 -left-24 h-72 w-72 rounded-full bg-blue-500/15 blur-3xl" />
        <div className="absolute top-24 -right-24 h-72 w-72 rounded-full bg-rose-500/15 blur-3xl" />
        <div className="absolute bottom-0 left-1/3 h-72 w-72 rounded-full bg-green-500/10 blur-3xl" />
      </div>

      <div className="relative max-w-7xl mx-auto px-4 py-14">
        <div className="mx-auto max-w-lg">
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, ease: "easeOut" }}
            className="rounded-[2rem] bg-white/80 backdrop-blur ring-1 ring-slate-200/70 shadow-sm p-7 sm:p-8"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <h1 className="mt-3 text-2xl font-extrabold tracking-tight text-slate-900">
                  Kayıt Ol
                </h1>
              </div>

              <Link
                to="/login"
                className="text-sm font-semibold text-blue-600 hover:text-blue-700 transition"
              >
                Giriş Yap →
              </Link>
            </div>

            {error && (
              <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                className="mt-5 rounded-2xl bg-rose-500/10 ring-1 ring-rose-500/15 px-4 py-3 text-sm font-semibold text-rose-700"
              >
                {error}
              </motion.div>
            )}

            <div className="mt-6">
              <div className="text-xs font-semibold text-slate-500 mb-2">
                Kayıt türü
              </div>
              <div className="grid grid-cols-2 gap-2 rounded-2xl bg-slate-50 ring-1 ring-slate-200/70 p-1">
                <button
                  type="button"
                  onClick={() => setType("JobSeeker")}
                  className={`${tabBase} ${type === "JobSeeker" ? tabActive : tabInactive}`}
                >
                  İş Arayan
                </button>
                <button
                  type="button"
                  onClick={() => setType("Company")}
                  className={`${tabBase} ${type === "Company" ? tabActive : tabInactive}`}
                >
                  İşveren
                </button>
              </div>
            </div>

            <form onSubmit={handleSubmit} className="mt-6 space-y-3">
              <div>
                <label className="text-xs font-semibold text-slate-500">E-posta</label>
                <input
                  className="mt-1 w-full h-11 rounded-2xl bg-white ring-1 ring-slate-200/70 px-4 text-sm
                             outline-none focus:ring-2 focus:ring-blue-500/40 transition"
                  placeholder="ornek@mail.com"
                  value={form.email ?? ""}
                  onChange={(e) => update("email", e.target.value)}
                  autoComplete="email"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-500">Şifre</label>
                <input
                  type="password"
                  className="mt-1 w-full h-11 rounded-2xl bg-white ring-1 ring-slate-200/70 px-4 text-sm
                             outline-none focus:ring-2 focus:ring-blue-500/40 transition"
                  placeholder="en az 6 karakter"
                  value={form.password ?? ""}
                  onChange={(e) => update("password", e.target.value)}
                  autoComplete="new-password"
                />
              </div>

              {type === "JobSeeker" ? (
                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <label className="text-xs font-semibold text-slate-500">Ad</label>
                    <input
                      className="mt-1 w-full h-11 rounded-2xl bg-white ring-1 ring-slate-200/70 px-4 text-sm
                                 outline-none focus:ring-2 focus:ring-blue-500/40 transition"
                      placeholder="Ad"
                      value={form.name ?? ""}
                      onChange={(e) => update("name", e.target.value)}
                    />
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-slate-500">Soyad</label>
                    <input
                      className="mt-1 w-full h-11 rounded-2xl bg-white ring-1 ring-slate-200/70 px-4 text-sm
                                 outline-none focus:ring-2 focus:ring-blue-500/40 transition"
                      placeholder="Soyad"
                      value={form.surname ?? ""}
                      onChange={(e) => update("surname", e.target.value)}
                    />
                  </div>
                </div>
              ) : (
                <div>
                  <label className="text-xs font-semibold text-slate-500">Şirket Adı</label>
                  <input
                    className="mt-1 w-full h-11 rounded-2xl bg-white ring-1 ring-slate-200/70 px-4 text-sm
                               outline-none focus:ring-2 focus:ring-blue-500/40 transition"
                    placeholder="Örn: NovaTech A.Ş."
                    value={form.company_name ?? ""}
                    onChange={(e) => update("company_name", e.target.value)}
                  />
                </div>
              )}

              <motion.button
                whileHover={{ y: -1 }}
                whileTap={{ scale: 0.98 }}
                disabled={loading}
                className="w-full h-11 rounded-2xl text-sm font-semibold text-white shadow-sm
                           bg-gradient-to-r from-blue-500 to-rose-500
                           hover:shadow-md disabled:opacity-60 disabled:cursor-not-allowed transition"
              >
                {loading ? "Kayıt oluşturuluyor..." : "Kayıt Ol"}
              </motion.button>
            </form>
          </motion.div>
        </div>
      </div>
    </div>
  );
}