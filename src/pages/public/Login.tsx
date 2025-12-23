import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../app/providers/AuthProvider";

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<"JobSeeker" | "Company">("JobSeeker");
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await login(email, password, role);
      navigate("/", {replace: true });
    } catch {
      setError("Giriş bilgileri hatalı.");
    }
  };

  return (
    <div className="max-w-md mx-auto py-16">
      <h1 className="text-2xl font-bold mb-6">Giriş Yap</h1>

      <form onSubmit={handleSubmit} className="bg-white p-6 rounded-2xl shadow">
        {error && <div className="text-red-500 mb-4">{error}</div>}

        <input
          className="w-full h-11 border rounded-xl px-3 mb-3"
          placeholder="E-posta"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />

        <input
          type="password"
          className="w-full h-11 border rounded-xl px-3 mb-4"
          placeholder="Şifre"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />

        {/* Rol seçimi */}
        <div className="flex gap-2 mb-4">
          {["JobSeeker", "Company"].map((r) => (
            <button
              type="button"
              key={r}
              onClick={() => setRole(r as any)}
              className={`flex-1 h-11 rounded-xl border ${
                role === r
                  ? "bg-indigo-600 text-white"
                  : "bg-white"
              }`}
            >
              {r === "JobSeeker" ? "İş Arayan" : "İşveren"}
            </button>
          ))}
        </div>

        <button className="w-full h-11 bg-indigo-600 text-white rounded-xl">
          Giriş Yap
        </button>
      </form>
    </div>
  );
}
