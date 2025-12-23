import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { api } from "../../lib/api";
import { useAuth } from "@app/providers/AuthProvider";

type Job = {
  id: number;
  title: string;
  location: string | null;
  work_model: string | null;
  employment_type: string | null;
  created_at: string;
  company_name: string;
  match_score?: number | null;
};

export default function Home() {
  const nav = useNavigate();
  const { me } = useAuth();

  const [q, setQ] = useState("");
  const [city, setCity] = useState("");
  const [workModel, setWorkModel] = useState("");
  const [employmentType, setEmploymentType] = useState("");
  const [loading, setLoading] = useState(true);
  const [jobs, setJobs] = useState<Job[]>([]);
  const [error, setError] = useState("");

  const quickCities = useMemo(
    () => ["İstanbul", "Ankara", "İzmir", "Bursa"],
    []
  );

  const fetchJobs = async () => {
    setLoading(true);
    setError("");
    try {
      const res = await api.get("/jobs/search", {
        params: {
          page: 1,
          pageSize: 10,
          search_term: q || undefined,
          city: city || undefined,
          work_model: workModel || undefined,
          employment_type: employmentType || undefined,
        },
      });
      setJobs(res.data.jobs ?? res.data); // geriye uyumluluk
    } catch {
      setError("İlanlar yüklenemedi.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchJobs();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const onSearch = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    fetchJobs();
  };

  const goToJobs = () => {
    // Eğer sen job list sayfanı jobseeker tarafında açıyorsan:
    nav("/app/jobs");
  };

  return (
    <div className="max-w-7xl mx-auto">
      {/* HERO */}
      <div className="relative overflow-hidden bg-white border rounded-3xl p-8 shadow-sm">
        {/* küçük gradient dekor */}
        <div className="absolute -top-24 -right-24 w-80 h-80 rounded-full bg-indigo-100 blur-3xl opacity-60" />
        <div className="absolute -bottom-28 -left-20 w-96 h-96 rounded-full bg-emerald-100 blur-3xl opacity-40" />

        <div className="relative">
          <h1 className="text-3xl md:text-4xl font-bold text-gray-900 leading-tight">
            İşini bul, ekibini kur.
          </h1>
          <p className="text-gray-600 mt-3 max-w-2xl">
            İlanları filtrele, uygun olanlara başvur. İşverenler adaylara teklif
            gönderebilir.
          </p>

          {/* SEARCH BAR */}
          <form onSubmit={onSearch} className="mt-6">
            <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
              <input
                className="md:col-span-5 h-12 rounded-2xl border px-4 bg-white"
                placeholder="Pozisyon / anahtar kelime (örn. frontend, react, sql)"
                value={q}
                onChange={(e) => setQ(e.target.value)}
              />

              <input
                className="md:col-span-3 h-12 rounded-2xl border px-4 bg-white"
                placeholder="Şehir"
                value={city}
                onChange={(e) => setCity(e.target.value)}
              />

              <select
                className="md:col-span-2 h-12 rounded-2xl border px-4 bg-white"
                value={workModel}
                onChange={(e) => setWorkModel(e.target.value)}
              >
                <option value="">Çalışma modeli</option>
                <option value="Remote">Remote</option>
                <option value="Hybrid">Hybrid</option>
                <option value="On-site">On-site</option>
              </select>

              <select
                className="md:col-span-2 h-11 rounded-xl border px-3"
                value={employmentType}
                onChange={(e) => setEmploymentType(e.target.value)}
              >
                <option value="">İstihdam türü</option>
                <option value="FullTime">Full-time</option>
                <option value="PartTime">Part-time</option>
                <option value="Intern">Staj</option>
                <option value="Contract">Sözleşmeli</option>
              </select>

              <button
                type="submit"
                className="md:col-span-2 h-12 rounded-2xl bg-indigo-600 text-white font-medium"
              >
                Ara
              </button>
            </div>

            {/* Quick filters */}
            <div className="mt-3 flex flex-wrap items-center gap-2 text-sm">
              <span className="text-gray-500">Hızlı:</span>
              {quickCities.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => {
                    setCity(c);
                    setTimeout(fetchJobs, 0);
                  }}
                  className="px-3 py-1 rounded-full bg-gray-100 hover:bg-gray-200"
                >
                  {c}
                </button>
              ))}
              <button
                type="button"
                onClick={() => {
                  setCity("");
                  setWorkModel("");
                  setQ("");
                  setTimeout(fetchJobs, 0);
                }}
                className="px-3 py-1 rounded-full bg-gray-100 hover:bg-gray-200"
              >
                Temizle
              </button>
            </div>
          </form>

          {/* CTA Row */}
          <div className="mt-6 flex flex-wrap gap-3">
            <button
              onClick={goToJobs}
              className="h-11 px-5 rounded-2xl bg-emerald-500 text-white font-medium"
            >
              İlanları Gör
            </button>

            <Link
              to="/login"
              className="h-11 px-5 rounded-2xl border bg-white font-medium flex items-center"
            >
              Giriş Yap
            </Link>

            <Link
              to="/register"
              className="h-11 px-5 rounded-2xl border bg-white font-medium flex items-center"
            >
              Kayıt Ol
            </Link>
          </div>

          {/* Mini stats */}
          <div className="mt-8 grid grid-cols-1 sm:grid-cols-3 gap-3">
            <StatCard
              title="Hızlı Başvuru"
              desc="Tek tıkla başvur / geri çek."
            />
            <StatCard
              title="Akıllı Sıralama"
              desc="Match score ile en uygunu üstte."
            />
            <StatCard
              title="Teklif Sistemi"
              desc="İşveren adaylara teklif gönderir."
            />
          </div>
        </div>
      </div>

      {/* JOBS PREVIEW */}
      <div className="mt-10 flex items-end justify-between">
        <div>
          <h2 className="text-xl font-semibold text-gray-900">
            Öne çıkan ilanlar
          </h2>
          <p className="text-sm text-gray-600 mt-1">
            Aramaya göre güncellenir. (Yeni + match score öncelikli)
          </p>
        </div>

        <button onClick={goToJobs} className="text-sm text-indigo-600">
          Tüm ilanlar →
        </button>
      </div>

      {error && (
        <div className="mt-4 bg-red-50 border border-red-200 text-red-700 rounded-2xl p-4">
          {error}
        </div>
      )}

      {loading ? (
        <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <div
              key={i}
              className="h-28 bg-white border rounded-2xl animate-pulse"
            />
          ))}
        </div>
      ) : (
        <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-4">
          {jobs.map((j) => (
            <Link
              key={j.id}
              to={`/app/jobs/${j.id}`}
              className="bg-white border rounded-2xl p-5 hover:shadow transition"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="font-semibold text-gray-900">{j.title}</div>
                  <div className="text-sm text-gray-600 mt-1">
                    {j.company_name} • {j.location ?? "Şehir yok"}
                  </div>
                </div>

                {typeof j.match_score === "number" && (
                  <span className="text-xs font-medium px-2.5 py-1 rounded-full bg-indigo-50 text-indigo-700">
                    Match {j.match_score}
                  </span>
                )}
              </div>

              <div className="mt-3 flex flex-wrap gap-2">
                <span className="text-xs px-2.5 py-1 rounded-full bg-gray-100 text-gray-700">
                  {j.work_model ?? "Model yok"}
                </span>
                <span className="text-xs px-2.5 py-1 rounded-full bg-gray-100 text-gray-700">
                  {j.employment_type ?? "Tür yok"}
                </span>
                <span className="text-xs px-2.5 py-1 rounded-full bg-gray-100 text-gray-700">
                  {timeAgoTR(j.created_at)}
                </span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}

function StatCard({ title, desc }: { title: string; desc: string }) {
  return (
    <div className="bg-white border rounded-2xl p-4">
      <div className="font-semibold text-gray-900">{title}</div>
      <div className="text-sm text-gray-600 mt-1">{desc}</div>
    </div>
  );
}

// “2 gün önce” gibi küçük bir helper
function timeAgoTR(iso: string) {
  const d = new Date(iso);
  const diffMs = Date.now() - d.getTime();
  const mins = Math.floor(diffMs / 60000);
  if (mins < 60) return `${mins} dk önce`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs} saat önce`;
  const days = Math.floor(hrs / 24);
  return `${days} gün önce`;
}
