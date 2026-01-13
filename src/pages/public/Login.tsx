import { useMemo, useState } from "react";
import { useLocation, useNavigate, Link } from "react-router-dom";
import { motion } from "framer-motion";
import { useAuth } from "../../app/providers/AuthProvider";

type Role = "JobSeeker" | "Company";

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const redirectTo = useMemo(() => {
    return (location.state as any)?.redirectTo || "/";
  }, [location.state]);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<Role>("JobSeeker");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      await login(email, password, role);
      navigate(redirectTo, { replace: true });
    } catch {
      setError("Giriş bilgileri hatalı.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-slate-50">
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute -top-24 -left-24 h-72 w-72 rounded-full bg-blue-500/15 blur-3xl" />
        <div className="absolute top-24 -right-24 h-72 w-72 rounded-full bg-rose-500/15 blur-3xl" />
        <div className="absolute bottom-0 left-1/3 h-72 w-72 rounded-full bg-green-500/10 blur-3xl" />
      </div>

      <div className="relative max-w-7xl mx-auto px-4 py-14">
        <div className="mx-auto max-w-md">
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, ease: "easeOut" }}
            className="rounded-[2rem] bg-white/80 backdrop-blur ring-1 ring-slate-200/70 shadow-sm p-7 sm:p-8"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <h1 className="mt-3 text-2xl font-extrabold tracking-tight text-slate-900">
                  Giriş Yap
                </h1>
              </div>

              <Link
                to="/register"
                className="text-sm font-semibold text-blue-600 hover:text-blue-700 transition"
              >
                Kayıt Ol →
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
              <div className="text-xs font-semibold text-slate-500 mb-2">Rol</div>
              <div className="grid grid-cols-2 gap-2 rounded-2xl bg-slate-50 ring-1 ring-slate-200/70 p-1">
                <button
                  type="button"
                  onClick={() => setRole("JobSeeker")}
                  className={`h-11 rounded-2xl text-sm font-semibold transition ${
                    role === "JobSeeker"
                      ? "bg-white text-slate-900 shadow-sm ring-1 ring-slate-200/70"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  İş Arayan
                </button>
                <button
                  type="button"
                  onClick={() => setRole("Company")}
                  className={`h-11 rounded-2xl text-sm font-semibold transition ${
                    role === "Company"
                      ? "bg-white text-slate-900 shadow-sm ring-1 ring-slate-200/70"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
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
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  autoComplete="email"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-500">Şifre</label>
                <input
                  type="password"
                  className="mt-1 w-full h-11 rounded-2xl bg-white ring-1 ring-slate-200/70 px-4 text-sm
                             outline-none focus:ring-2 focus:ring-blue-500/40 transition"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoComplete="current-password"
                />
              </div>

              <motion.button
                whileHover={{ y: -1 }}
                whileTap={{ scale: 0.98 }}
                disabled={loading}
                className="w-full h-11 rounded-2xl text-sm font-semibold text-white shadow-sm
                           bg-gradient-to-r from-blue-500 to-rose-500
                           hover:shadow-md disabled:opacity-60 disabled:cursor-not-allowed transition"
              >
                {loading ? "Giriş yapılıyor..." : "Giriş Yap"}
              </motion.button>
            </form>
          </motion.div>
        </div>
      </div>
    </div>
  );
}