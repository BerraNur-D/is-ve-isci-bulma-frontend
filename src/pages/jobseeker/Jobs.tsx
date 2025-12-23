import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../../lib/api";
import { CardSkeleton } from "@app/components/ui/Skeleton";
import { EmptyState, ErrorBanner, Pill } from "@app/components/ui/State";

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

type SearchResponse =
  | Job[]
  | { jobs: Job[]; total?: number; page?: number; pageSize?: number };

export default function JobsList() {
  const [q, setQ] = useState("");
  const [city, setCity] = useState("");
  const [workModel, setWorkModel] = useState("");
  const [employmentType, setEmploymentType] = useState("");

  const [loading, setLoading] = useState(true);
  const [jobs, setJobs] = useState<Job[]>([]);
  const [error, setError] = useState("");

  const [page, setPage] = useState(1);
  const pageSize = 10;

  const canPrev = page > 1;
  const canNext = jobs.length === pageSize; // backend total yoksa bu heuristik yeter

  const params = useMemo(() => {
    return {
      search_term: q || undefined,
      city: city || undefined,
      work_model: workModel || undefined,
      employment_type: employmentType || undefined,
      page,
      pageSize,
    };
  }, [q, city, workModel, employmentType, page]);

  const fetchJobs = async () => {
    setLoading(true);
    setError("");
    try {
      const res = await api.get<SearchResponse>("/jobs/search", { params });

      const data = res.data as any;
      const list: Job[] = Array.isArray(data) ? data : (data.jobs ?? []);

      setJobs(list);
    } catch (e) {
      setError("İlanlar yüklenemedi. Bağlantını ve sunucuyu kontrol et.");
      setJobs([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchJobs();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page]);

  // filtre değişince page 1’e dön + fetch
  useEffect(() => {
    setPage(1);
    fetchJobs();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [q, city, workModel, employmentType]);

  const onClear = () => {
    setQ("");
    setCity("");
    setWorkModel("");
    setEmploymentType("");
    setPage(1);
  };

  return (
    <div className="max-w-7xl mx-auto">
      <div className="flex items-end justify-between gap-3 flex-wrap">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">İlanlar</h1>
          <p className="text-sm text-gray-600 mt-1">
            Match score’a göre sıralı (varsa). Filtrelerle daralt.
          </p>
        </div>

        <button
          onClick={onClear}
          className="h-10 px-4 rounded-xl border bg-white hover:bg-gray-50 text-sm"
        >
          Filtreleri temizle
        </button>
      </div>

      {/* Filters */}
      <div className="mt-4 bg-white border rounded-2xl p-4">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
          <input
            className="md:col-span-5 h-11 rounded-xl border px-3"
            placeholder="Pozisyon / anahtar kelime"
            value={q}
            onChange={(e) => setQ(e.target.value)}
          />
          <input
            className="md:col-span-3 h-11 rounded-xl border px-3"
            placeholder="Şehir"
            value={city}
            onChange={(e) => setCity(e.target.value)}
          />
          <select
            className="md:col-span-2 h-11 rounded-xl border px-3"
            value={workModel}
            onChange={(e) => setWorkModel(e.target.value)}
          >
            <option value="">Çalışma modeli</option>
            <option value="Remote">Remote</option>
            <option value="Hybrid">Hybrid</option>
            <option value="Onsite">Onsite</option>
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
        </div>

        <div className="mt-3 text-xs text-gray-500">
          İpucu: Şehir + çalışma modeli ile hızlı daralt, sonra keyword.
        </div>
      </div>

      {/* Error */}
      {error && (
        <div className="mt-4">
          <ErrorBanner message={error} actionText="Tekrar dene" onAction={fetchJobs} />
        </div>
      )}

      {/* Content */}
      <div className="mt-4">
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {Array.from({ length: 8 }).map((_, i) => (
              <CardSkeleton key={i} />
            ))}
          </div>
        ) : jobs.length === 0 ? (
          <EmptyState
            title="Sonuç bulunamadı"
            description="Filtreleri gevşetmeyi veya arama terimini değiştirmeyi dene."
            action={
              <button
                onClick={onClear}
                className="h-11 px-5 rounded-2xl bg-indigo-600 text-white font-medium"
              >
                Filtreleri temizle
              </button>
            }
          />
        ) : (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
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
                    <Pill>{j.work_model ?? "Model yok"}</Pill>
                    <Pill>{j.employment_type ?? "Tür yok"}</Pill>
                    <Pill>{timeAgoTR(j.created_at)}</Pill>
                  </div>
                </Link>
              ))}
            </div>

            {/* Pagination */}
            <div className="mt-6 flex items-center justify-between">
              <button
                disabled={!canPrev}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="h-10 px-4 rounded-xl border bg-white disabled:opacity-50"
              >
                ← Önceki
              </button>

              <div className="text-sm text-gray-600">
                Sayfa <span className="font-medium text-gray-900">{page}</span>
              </div>

              <button
                disabled={!canNext}
                onClick={() => setPage((p) => p + 1)}
                className="h-10 px-4 rounded-xl border bg-white disabled:opacity-50"
              >
                Sonraki →
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

function timeAgoTR(iso: string) {
  const d = new Date(iso);
  const diffMs = Date.now() - d.getTime();
  const mins = Math.floor(diffMs / 60000);
  if (mins < 1) return "az önce";
  if (mins < 60) return `${mins} dk önce`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs} saat önce`;
  const days = Math.floor(hrs / 24);
  return `${days} gün önce`;
}
