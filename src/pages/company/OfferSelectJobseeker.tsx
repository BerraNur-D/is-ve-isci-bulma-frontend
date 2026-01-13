import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "../../lib/api";
import { EmptyState, ErrorBanner, Pill } from "@app/components/ui/State";
import { CardSkeleton } from "@app/components/ui/Skeleton";
import { motion } from "framer-motion";

type JobSeeker = {
  user_id: number;
  name: string;
  surname: string;
  city?: string | null;
  about?: string | null;
  cv_url?: string | null;
  has_offer: boolean;
};

export default function OfferSelectJobseeker() {
  const nav = useNavigate();

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [jobseekers, setJobseekers] = useState<JobSeeker[]>([]);
  const [q, setQ] = useState("");

  const loadJobseekers = async () => {
    setLoading(true);
    setError("");
    try {
      const res = await api.get<JobSeeker[]>("/company/jobseekers", {
        params: q.trim() ? { search: q.trim() } : undefined,
      });
      setJobseekers(res.data);
    } catch (e: any) {
      setError(e?.response?.data?.message || "İş arayanlar yüklenemedi.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadJobseekers();
  }, []);

  const filteredCount = useMemo(() => jobseekers.length, [jobseekers]);

  const hasQuery = q.trim().length > 0;

  return (
    <div className="max-w-6xl mx-auto px-4">
      <div className="flex items-end justify-between gap-3 flex-wrap">
        <div>
          <h1 className="mt-3 text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900">
            Aday Seç
          </h1>
        </div>

        <motion.button
          whileTap={{ scale: 0.98 }}
          onClick={loadJobseekers}
          className="h-10 px-4 rounded-2xl bg-white/80 ring-1 ring-slate-200/70 hover:bg-white hover:ring-slate-300 transition text-sm font-semibold text-slate-700"
        >
          Yenile
        </motion.button>
      </div>

      <div className="mt-5 rounded-[1.25rem] bg-white/70 backdrop-blur ring-1 ring-slate-200/70 p-3">
        <div className="flex gap-2 flex-col sm:flex-row">
          <div className="relative flex-1">
            <input
              className="h-11 w-full rounded-2xl bg-white/80 ring-1 ring-slate-200/70 px-4 pr-10
                         focus:outline-none focus:ring-2 focus:ring-blue-400/40"
              placeholder="Aday ara (örn: Ayşe / Ayşe Yılmaz)"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") loadJobseekers();
              }}
            />
            <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-slate-400">
              ⌕
            </span>
          </div>

          <div className="flex gap-2">
            <motion.button
              whileTap={{ scale: 0.98 }}
              onClick={loadJobseekers}
              className="h-11 px-5 rounded-2xl text-sm font-semibold text-white shadow-sm transition
                         bg-gradient-to-r from-blue-500 to-rose-500 hover:shadow-md"
            >
              Ara
            </motion.button>

            <motion.button
              whileTap={{ scale: 0.98 }}
              onClick={() => {
                setQ("");
                setTimeout(() => loadJobseekers(), 0);
              }}
              disabled={!hasQuery}
              className="h-11 px-4 rounded-2xl bg-white/80 ring-1 ring-slate-200/70
                         hover:bg-white hover:ring-slate-300 transition text-sm font-semibold text-slate-700
                         disabled:opacity-60 disabled:cursor-not-allowed"
            >
              Temizle
            </motion.button>
          </div>
        </div>

        <div className="mt-3 flex items-center justify-between gap-3 flex-wrap">
          <span className="inline-flex items-center gap-2 rounded-full bg-slate-50/70 ring-1 ring-slate-200/70 px-3 py-1 text-xs font-semibold text-slate-700">
            {filteredCount} aday
          </span>
        </div>
      </div>

      {error && (
        <div className="mt-4">
          <ErrorBanner message={error} />
        </div>
      )}

      <div className="mt-5">
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {Array.from({ length: 6 }).map((_, i) => (
              <CardSkeleton key={i} />
            ))}
          </div>
        ) : jobseekers.length === 0 ? (
          <EmptyState
            title="Aday bulunamadı"
            description="Arama kriterine uygun iş arayan yok."
          />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {jobseekers.map((js) => (
              <motion.div
                key={js.user_id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                whileHover={{ y: -2 }}
                className="rounded-[1.25rem] bg-white/85 backdrop-blur ring-1 ring-slate-200/70 shadow-sm p-5 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="font-extrabold text-slate-900">
                        {js.name} {js.surname}
                      </div>
                      <div className="text-sm text-slate-600 mt-1">
                        {js.city ?? "Şehir yok"}
                      </div>
                    </div>

                    {js.has_offer ? (
                      <span className="shrink-0 inline-flex items-center rounded-full bg-amber-500/15 text-amber-700 ring-1 ring-amber-500/20 px-3 py-1 text-xs font-bold">
                        Aktif teklif var
                      </span>
                    ) : (
                      <span className="shrink-0 inline-flex items-center rounded-full bg-emerald-500/10 text-emerald-700 ring-1 ring-emerald-500/15 px-3 py-1 text-xs font-bold">
                        Uygun
                      </span>
                    )}
                  </div>

                  {js.about && (
                    <p className="text-sm text-slate-700 mt-3 line-clamp-3">
                      {js.about}
                    </p>
                  )}

                  <div className="mt-3 flex gap-2 flex-wrap">
                    <Pill>{js.city ? "Şehir var" : "Şehir yok"}</Pill>
                    <Pill>{js.cv_url ? "CV var" : "CV yok"}</Pill>
                  </div>
                </div>

                <div className="mt-5 flex gap-2">
                  <motion.button
                    whileTap={{ scale: 0.98 }}
                    onClick={() => nav(`/c/offers/create/${js.user_id}`)}
                    className="h-10 px-4 rounded-2xl text-sm font-semibold text-white shadow-sm transition
                               bg-gradient-to-r from-blue-500 to-rose-500 hover:shadow-md"
                  >
                    Teklif Oluştur
                  </motion.button>

                  <motion.button
                    whileTap={{ scale: 0.98 }}
                    disabled={!js.cv_url}
                    onClick={() => {
                      if (!js.cv_url) return;
                      const API_BASE = "http://localhost:3000";
                      const href = js.cv_url.startsWith("http")
                        ? js.cv_url
                        : `${API_BASE}${js.cv_url}`;
                      window.open(href, "_blank");
                    }}
                    className="h-10 px-4 rounded-2xl bg-white/80 ring-1 ring-slate-200/70
                               hover:bg-white hover:ring-slate-300 transition text-sm font-semibold text-slate-700
                               disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    CV
                  </motion.button>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}