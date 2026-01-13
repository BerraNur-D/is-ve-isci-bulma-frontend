import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../../lib/api";
import { CardSkeleton } from "@app/components/ui/Skeleton";
import { EmptyState, ErrorBanner, Pill } from "@app/components/ui/State";
import { motion } from "framer-motion";

type Job = {
  id: number;
  title: string;
  location: string | null;
  work_model: string | null;
  employment_type: string | null;
  created_at: string;
  company_name: string;
  match_score_percent?: number | null;
};

type SearchResponse =
  | Job[]
  | { jobs: Job[]; total?: number; page?: number; pageSize?: number };

export default function Jobs() {
  const [q, setQ] = useState("");
  const [city, setCity] = useState("");
  const [workModel, setWorkModel] = useState("");
  const [employmentType, setEmploymentType] = useState("");

  const [loading, setLoading] = useState(true);
  const [jobs, setJobs] = useState<Job[]>([]);
  const [error, setError] = useState("");

  const [page, setPage] = useState(1);
  const pageSize = 6;

  const canPrev = page > 1;
  const canNext = jobs.length === pageSize;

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
      const list: Job[] = Array.isArray(data) ? data : data.jobs ?? [];
      setJobs(list);
    } catch {
      setError("İlanlar yüklenemedi. Bağlantını ve sunucuyu kontrol et.");
      setJobs([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchJobs();
  }, [page]);

  useEffect(() => {
    setPage(1);
    fetchJobs();
  }, [q, city, workModel, employmentType]);

  const onClear = () => {
    setQ("");
    setCity("");
    setWorkModel("");
    setEmploymentType("");
    setPage(1);
  };

  return (
    <div className="max-w-7xl mx-auto px-4">
      <div className="flex items-end justify-between gap-3 flex-wrap">
        <div>
          <h1 className="mt-3 text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900">
            İlanlar
          </h1>
        </div>

        <motion.button
          whileHover={{ y: -1 }}
          whileTap={{ scale: 0.98 }}
          onClick={onClear}
          className="h-10 px-4 rounded-2xl bg-white/80 ring-1 ring-slate-200/70
                     hover:bg-white hover:ring-slate-300 transition text-sm font-semibold text-slate-700"
        >
          Filtreleri temizle
        </motion.button>
      </div>

      <div className="mt-5 rounded-[1.5rem] bg-white/80 backdrop-blur ring-1 ring-slate-200/70 shadow-sm p-4">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
          <div className="md:col-span-5">
            <label className="text-xs font-semibold text-slate-500">Pozisyon / anahtar kelime</label>
            <input
              className="mt-1 w-full h-11 rounded-2xl bg-white ring-1 ring-slate-200/70 px-4 text-sm
                         outline-none focus:ring-2 focus:ring-blue-500/40 transition"
              placeholder="Örn: Frontend, Garson, Depo..."
              value={q}
              onChange={(e) => setQ(e.target.value)}
            />
          </div>

          <div className="md:col-span-3">
            <label className="text-xs font-semibold text-slate-500">Şehir</label>
            <input
              className="mt-1 w-full h-11 rounded-2xl bg-white ring-1 ring-slate-200/70 px-4 text-sm
                         outline-none focus:ring-2 focus:ring-blue-500/40 transition"
              placeholder="Örn: İstanbul"
              value={city}
              onChange={(e) => setCity(e.target.value)}
            />
          </div>

          <div className="md:col-span-2">
            <label className="text-xs font-semibold text-slate-500">Çalışma modeli</label>
            <select
              className="mt-1 w-full h-11 rounded-2xl bg-white ring-1 ring-slate-200/70 px-4 text-sm
                         outline-none focus:ring-2 focus:ring-blue-500/40 transition"
              value={workModel}
              onChange={(e) => setWorkModel(e.target.value)}
            >
              <option value="">Hepsi</option>
              <option value="Remote">Uzaktan</option>
              <option value="Hybrid">Hibrit</option>
              <option value="On-site">Ofis</option>
            </select>
          </div>

          <div className="md:col-span-2">
            <label className="text-xs font-semibold text-slate-500">İstihdam türü</label>
            <select
              className="mt-1 w-full h-11 rounded-2xl bg-white ring-1 ring-slate-200/70 px-4 text-sm
                         outline-none focus:ring-2 focus:ring-blue-500/40 transition"
              value={employmentType}
              onChange={(e) => setEmploymentType(e.target.value)}
            >
              <option value="">Hepsi</option>
              <option value="Full-time">Tam zamanlı</option>
              <option value="Part-time">Yarı zamanlı</option>
              <option value="Internship">Staj</option>
              <option value="Contract">Sözleşmeli</option>
            </select>
          </div>
        </div>
      </div>

      {error && (
        <div className="mt-4">
          <ErrorBanner message={error} actionText="Tekrar dene" onAction={fetchJobs} />
        </div>
      )}

      <div className="mt-5">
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
                className="h-11 px-5 rounded-2xl text-sm font-semibold text-white
                           bg-gradient-to-r from-blue-500 to-rose-500 shadow-sm hover:shadow-md transition"
              >
                Filtreleri temizle
              </button>
            }
          />
        ) : (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {jobs.map((j) => (
                <motion.div
                  key={j.id}
                  whileHover={{ y: -3 }}
                  transition={{ duration: 0.15 }}
                >
                  <Link
                    to={`/app/jobs/${j.id}`}
                    className="block rounded-[1.5rem] bg-white/85 backdrop-blur
                               ring-1 ring-slate-200/70 shadow-sm p-5
                               hover:shadow-md hover:ring-slate-300 transition"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <div className="font-extrabold text-slate-900 truncate">
                          {j.title}
                        </div>
                        <div className="text-sm text-slate-600 mt-1 truncate">
                          {j.company_name} • {j.location ?? "Şehir yok"}
                        </div>
                      </div>

                      {typeof j.match_score_percent === "number" && (
                        <span className="shrink-0 text-xs font-bold px-2.5 py-1 rounded-full
                                         bg-blue-500/10 text-blue-700 ring-1 ring-blue-500/15">
                          Match %{j.match_score_percent}
                        </span>
                      )}
                    </div>

                    <div className="mt-3 flex flex-wrap gap-2">
                      <Pill>{j.work_model ?? "Model yok"}</Pill>
                      <Pill>{j.employment_type ?? "Tür yok"}</Pill>
                      <Pill>{timeAgoTR(j.created_at)}</Pill>
                    </div>
                  </Link>
                </motion.div>
              ))}
            </div>

            <div className="mt-7 flex items-center justify-between">
              <motion.button
                whileHover={{ y: canPrev ? -1 : 0 }}
                whileTap={{ scale: canPrev ? 0.98 : 1 }}
                disabled={!canPrev}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="h-10 px-4 rounded-2xl bg-white/80 ring-1 ring-slate-200/70
                           disabled:opacity-50 disabled:cursor-not-allowed
                           hover:bg-white hover:ring-slate-300 transition text-sm font-semibold text-slate-700"
              >
                ← Önceki
              </motion.button>

              <div className="text-sm text-slate-600">
                Sayfa <span className="font-bold text-slate-900">{page}</span>
              </div>

              <motion.button
                whileHover={{ y: canNext ? -1 : 0 }}
                whileTap={{ scale: canNext ? 0.98 : 1 }}
                disabled={!canNext}
                onClick={() => setPage((p) => p + 1)}
                className="h-10 px-4 rounded-2xl bg-white/80 ring-1 ring-slate-200/70
                           disabled:opacity-50 disabled:cursor-not-allowed
                           hover:bg-white hover:ring-slate-300 transition text-sm font-semibold text-slate-700"
              >
                Sonraki →
              </motion.button>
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