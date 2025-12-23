import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../providers/AuthProvider";
import NotificationBell from "../components/NotificationBell";

export default function Navbar() {
  const { me, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate("/");
  };

  return (
    <header className="bg-white border-b">
      <div className="max-w-7xl mx-auto h-16 flex items-center justify-between px-4">
        {/* Logo */}
        <Link to="/" className="text-xl font-bold text-indigo-600">
          JobPlatform
        </Link>

        {/* Menü */}
        <nav className="flex items-center gap-6">
          {!me && (
            <>
              <Link to="/" className="text-gray-600 hover:text-indigo-600">
                Ana Sayfa
              </Link>
              <Link to="/login" className="font-medium">
                Giriş
              </Link>
              <Link
                to="/register"
                className="px-4 py-2 rounded-xl bg-indigo-600 text-white"
              >
                Kayıt Ol
              </Link>
            </>
          )}

          {me?.role === "JobSeeker" && (
            <>
              <Link to="/app/jobs">İlanlar</Link>
              <Link to="/app/my">Başvurularım / Tekliflerim</Link>
              <Link to="/app/profile">Profil</Link>
            </>
          )}

          {me?.role === "Company" && (
            <>
              <Link to="/c/jobs">İlanlarım</Link>
              <Link to="/c/jobs/new">İlan Ver</Link>
              <Link to="/c/offers/new">Teklif Gönder</Link>
              <Link to="/c/applications-offers">Başvurular / Teklifler</Link>
              <Link to="/c/profile">Profil</Link>
            </>
          )}
        </nav>

        {/* Sağ aksiyonlar */}
        <div className="flex items-center gap-3">
          {me && <NotificationBell />}

          {me && (
            <button
              onClick={handleLogout}
              className="text-sm text-red-500 hover:text-red-600"
            >
              Çıkış
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
