import { Link, NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../providers/AuthProvider";
import NotificationBell from "../components/NotificationBell";
import { motion } from "framer-motion";

const linkBase =
  "relative text-sm font-medium text-slate-600 hover:text-slate-900 transition-colors";
const activeLink =
  "text-slate-900 after:absolute after:left-0 after:-bottom-2 after:h-0.5 after:w-full after:rounded-full after:bg-blue-500";

export default function Navbar() {
  const { me, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate("/");
  };

  return (
    <motion.header
      initial={{ y: -12, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.35, ease: "easeOut" }}
      className="sticky top-0 z-50 border-b border-slate-200/70 bg-white/70 backdrop-blur supports-[backdrop-filter]:bg-white/60"
    >
      <div className="max-w-7xl mx-auto h-16 flex items-center justify-between px-4">
        <Link to="/" className="flex items-center gap-2 group">
          <span className="inline-flex h-9 w-9 items-center justify-center rounded-2xl bg-blue-500/10 text-blue-600 ring-1 ring-blue-500/20 group-hover:bg-blue-500/15 transition">
            <span className="text-base font-bold">İM</span>
          </span>
          <span className="text-lg font-extrabold tracking-tight text-slate-900">
            İş Meydanı
          </span>
        </Link>

        <nav className="hidden md:flex items-center gap-6">
          {!me && (
            <>
              <NavLink
                to="/"
                className={({ isActive }) =>
                  `${linkBase} ${isActive ? activeLink : ""}`
                }
              >
                Ana Sayfa
              </NavLink>

              <NavLink
                to="/login"
                className={({ isActive }) =>
                  `${linkBase} ${isActive ? activeLink : ""}`
                }
              >
                Giriş
              </NavLink>

              <Link
                to="/register"
                className="inline-flex items-center justify-center rounded-2xl px-4 py-2 text-sm font-semibold text-white shadow-sm
                           bg-gradient-to-r from-blue-500 to-rose-500
                           hover:shadow-md hover:-translate-y-0.5 active:translate-y-0
                           transition"
              >
                Kayıt Ol
              </Link>
            </>
          )}

          {me?.role === "JobSeeker" && (
            <>
              <NavLink to="/app/jobs" className={({ isActive }) => `${linkBase} ${isActive ? activeLink : ""}`}>
                İlanlar
              </NavLink>
              <NavLink to="/app/my" className={({ isActive }) => `${linkBase} ${isActive ? activeLink : ""}`}>
                Başvurularım / Tekliflerim
              </NavLink>
              <NavLink to="/app/profile" className={({ isActive }) => `${linkBase} ${isActive ? activeLink : ""}`}>
                Profil
              </NavLink>
            </>
          )}

          {me?.role === "Company" && (
            <>
              <NavLink to="/c/jobs" className={({ isActive }) => `${linkBase} ${isActive ? activeLink : ""}`}>
                İlanlarım/Tekliflerim
              </NavLink>

              <Link
                to="/c/jobs/new"
                className="inline-flex items-center justify-center rounded-2xl px-4 py-2 text-sm font-semibold text-white shadow-sm
                           bg-gradient-to-r from-rose-500 to-blue-500
                           hover:shadow-md hover:-translate-y-0.5 active:translate-y-0
                           transition"
              >
                İlan Ver
              </Link>

              <NavLink to="/c/offers/select" className={({ isActive }) => `${linkBase} ${isActive ? activeLink : ""}`}>
                Teklif Gönder
              </NavLink>
              <NavLink to="/c/applications-offers" className={({ isActive }) => `${linkBase} ${isActive ? activeLink : ""}`}>
                Başvuranlar
              </NavLink>
              <NavLink to="/c/profile" className={({ isActive }) => `${linkBase} ${isActive ? activeLink : ""}`}>
                Profil
              </NavLink>
            </>
          )}
        </nav>

        <div className="flex items-center gap-3">
          {me && (
            <motion.div whileHover={{ y: -1 }} transition={{ duration: 0.15 }}>
              <NotificationBell />
            </motion.div>
          )}

          {me && (
            <button
              onClick={handleLogout}
              className="inline-flex items-center gap-2 rounded-2xl px-3 py-2 text-sm font-semibold
                         text-slate-700 ring-1 ring-slate-200 hover:ring-slate-300
                         hover:bg-slate-50 transition"
            >
              Çıkış
            </button>
          )}

          {!me && (
            <div className="md:hidden">
              <Link
                to="/register"
                className="inline-flex items-center justify-center rounded-2xl px-3 py-2 text-sm font-semibold text-white
                           bg-gradient-to-r from-blue-500 to-rose-500 shadow-sm"
              >
                Kayıt
              </Link>
            </div>
          )}
        </div>
      </div>
    </motion.header>
  );
}