import { useState } from "react";
import { useAuth } from "../../app/providers/AuthProvider";
import { useNavigate } from "react-router-dom";

export default function Register() {
  const { register, login } = useAuth();
  const navigate = useNavigate();

  const [type, setType] = useState<"JobSeeker" | "Company">("JobSeeker");
  const [form, setForm] = useState<any>({});
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    
    try{
      await register({ ...form, role: type});
      await login(form.email, form.password, type);
      navigate("/", {replace: true});
    } catch {
      setError("Kayıt başarısız. Tekrar deneyin.");
    }
  };

  return (
    <div className="max-w-3xl mx-auto py-16">
      {error && <div className="text-red-500 mb-4">{error}</div>}
      <div className="grid grid-cols-2 gap-6">
        {/* JobSeeker */}
        <button
          onClick={() => setType("JobSeeker")}
          className={`p-6 rounded-2xl border ${
            type === "JobSeeker" ? "border-indigo-600" : ""
          }`}
        >
          İş Arayan Kaydı
        </button>

        {/* Company */}
        <button
          onClick={() => setType("Company")}
          className={`p-6 rounded-2xl border ${
            type === "Company" ? "border-indigo-600" : ""
          }`}
        >
          İşveren Kaydı
        </button>
      </div>

      <form
        onSubmit={handleSubmit}
        className="bg-white p-6 rounded-2xl shadow mt-6"
      >
        <input
          className="w-full h-11 border rounded-xl px-3 mb-3"
          placeholder="E-posta"
          onChange={(e) => setForm({ ...form, email: e.target.value })}
        />
        <input
          type="password"
          className="w-full h-11 border rounded-xl px-3 mb-3"
          placeholder="Şifre"
          onChange={(e) => setForm({ ...form, password: e.target.value })}
        />

        {type === "JobSeeker" ? (
          <>
            <input
              className="w-full h-11 border rounded-xl px-3 mb-3"
              placeholder="Ad"
              onChange={(e) => setForm({ ...form, name: e.target.value })}
            />
            <input
              className="w-full h-11 border rounded-xl px-3 mb-3"
              placeholder="Soyad"
              onChange={(e) => setForm({ ...form, surname: e.target.value })}
            />
          </>
        ) : (
          <input
            className="w-full h-11 border rounded-xl px-3 mb-3"
            placeholder="Şirket Adı"
            onChange={(e) =>
              setForm({ ...form, company_name: e.target.value })
            }
          />
        )}

        <button className="w-full h-11 bg-indigo-600 text-white rounded-xl">
          Kayıt Ol
        </button>
      </form>
    </div>
  );
}
