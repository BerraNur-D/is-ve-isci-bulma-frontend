import { useEffect, useMemo, useState } from "react";
import { api } from "../../lib/api";
import { EmptyState, ErrorBanner, Pill } from "@app/components/ui/State";
import { CardSkeleton } from "@app/components/ui/Skeleton";
import { motion, AnimatePresence } from "framer-motion";

type Job = {
  id: number;
  title: string;
  location?: string | null;
  created_at: string;
  is_active: boolean;
};

type Application = {
  id: number;
  status: "Pending" | "Accepted" | "Rejected";
  created_at: string;
  viewed_at?: string | null;
  rejection_reason?: string | null;

  name: string;
  surname: string;
  city?: string | null;
  about?: string | null;
  cv_url?: string | null;
};

export default function ApplicationsOffers() {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [selectedJobId, setSelectedJobId] = useState<number | null>(null);

  const [applications, setApplications] = useState<Application[]>([]);
  const [loading, setLoading] = useState(true);
  const [appsLoading, setAppsLoading] = useState(false);
  const [error, setError] = useState("");

  const [rejectingId, setRejectingId] = useState<number | null>(null);
  const [rejectReason, setRejectReason] = useState("");

  useEffect(() => {
    loadJobs();
  }, []);

  const loadJobs = async () => {
    setLoading(true);
    setError("");
    try {
      const res = await api.get<Job[]>("/company/jobs");
      setJobs(res.data);
    } catch {
      setError("İlanlar yüklenemedi.");
    } finally {
      setLoading(false);
    }
  };

  const loadApplications = async (jobId: number) => {
    setSelectedJobId(jobId);
    setApplications([]);
    setError("");
    setAppsLoading(true);
    try {
      const res = await api.get<Application[]>(`/company/jobs/${jobId}/applications`);
      setApplications(res.data);
    } catch {
      setError("Başvurular yüklenemedi.");
    } finally {
      setAppsLoading(false);
    }
  };

  const updateStatus = async (applicationId: number, status: "Accepted" | "Rejected") => {
    setError("");
    try {
      await api.put(`/company/applications/${applicationId}/status`, { status });
      setApplications((prev) =>
        prev.map((a) => (a.id === applicationId ? { ...a, status } : a))
      );
    } catch {
      setError("Durum güncellenemedi.");
    }
  };

  const API_BASE = "http://localhost:3000";
  const downloadCV = async (applicationId: number) => {
    try {
      const res = await api.get(`/company/applications/${applicationId}/download-cv`);
      const url = res.data.cv_url;
      const href = url.startsWith("http") ? url : `${API_BASE}${url}`;
      window.open(href, "_blank");
    } catch {
      setError("CV indirilemedi.");
    }
  };

  const selectedJob = useMemo(
    () => jobs.find((j) => j.id === selectedJobId) ?? null,
    [jobs, selectedJobId]
  );

  return (
    <div className="max-w-6xl mx-auto px-4">
      <div className="flex items-end justify-between gap-3 flex-wrap">
        <div>
          <h1 className="mt-3 text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900">
            Başvuranlar
          </h1>
        </div>

        <motion.button
          whileHover={{ y: -1 }}
          whileTap={{ scale: 0.98 }}
          onClick={loadJobs}
          className="h-10 px-4 rounded-2xl bg-white/80 ring-1 ring-slate-200/70
                     hover:bg-white hover:ring-slate-300 transition text-sm font-semibold text-slate-700"
        >
          İlanları Yenile
        </motion.button>
      </div>

      {error && (
        <div className="mt-4">
          <ErrorBanner message={error} />
        </div>
      )}

      <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="space-y-3">
          {loading ? (
            <CardSkeleton />
          ) : jobs.length === 0 ? (
            <EmptyState title="İlan yok" description="Henüz ilan oluşturmadın." />
          ) : (
            jobs.map((job) => (
              <motion.button
                key={job.id}
                whileHover={{ y: -2 }}
                whileTap={{ scale: 0.99 }}
                onClick={() => loadApplications(job.id)}
                className={`w-full text-left rounded-[1.25rem] p-4 ring-1 transition shadow-sm
                  ${
                    selectedJobId === job.id
                      ? "bg-white ring-blue-300/60"
                      : "bg-white/85 ring-slate-200/70 hover:ring-slate-300"
                  }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="font-extrabold text-slate-900 truncate">{job.title}</div>
                    <div className="text-sm text-slate-600 mt-1 truncate">
                      {job.location ?? "—"} • {timeAgoTR(job.created_at)}
                    </div>
                  </div>
                  <span
                    className={`text-xs font-bold px-3 py-1 rounded-full ring-1 ${
                      job.is_active
                        ? "bg-green-500/10 text-green-700 ring-green-500/15"
                        : "bg-slate-500/10 text-slate-700 ring-slate-500/15"
                    }`}
                  >
                    {job.is_active ? "Aktif" : "Pasif"}
                  </span>
                </div>
              </motion.button>
            ))
          )}
        </div>

        <div className="md:col-span-2 space-y-3">
          {!selectedJobId ? (
            <EmptyState title="İlan seç" description="Başvuruları görmek için soldan bir ilan seç." />
          ) : appsLoading ? (
            <div className="space-y-3">
              <CardSkeleton />
              <CardSkeleton />
              <CardSkeleton />
            </div>
          ) : applications.length === 0 ? (
            <EmptyState title="Başvuru yok" description="Bu ilana henüz başvuru gelmedi." />
          ) : (
            <>
              {selectedJob && (
                <div className="rounded-[1.25rem] bg-white/85 ring-1 ring-slate-200/70 p-4">
                  <div className="text-xs font-semibold text-slate-600">Seçili ilan</div>
                  <div className="font-extrabold text-slate-900">{selectedJob.title}</div>
                </div>
              )}

              {applications.map((a) => (
                <motion.div
                  key={a.id}
                  whileHover={{ y: -2 }}
                  className="rounded-[1.5rem] bg-white/85 backdrop-blur ring-1 ring-slate-200/70 shadow-sm p-5"
                >
                  <div className="flex justify-between gap-3 flex-wrap">
                    <div className="min-w-0">
                      <div className="font-extrabold text-slate-900 truncate">
                        {a.name} {a.surname}
                      </div>
                      <div className="text-sm text-slate-600 mt-1 truncate">
                        {a.city ?? "Şehir yok"}
                      </div>
                      <div className="mt-2 flex flex-wrap gap-2">
                        <StatusBadge status={a.status} />
                        <Pill>{a.viewed_at ? "Görüntülendi" : "Görülmedi"}</Pill>
                        <Pill>{timeAgoTR(a.created_at)}</Pill>
                      </div>
                    </div>

                    <div className="flex gap-2 items-center">
                      {a.status === "Pending" ? (
                        <>
                          <motion.button
                            whileTap={{ scale: 0.98 }}
                            onClick={() => updateStatus(a.id, "Accepted")}
                            className="h-10 px-4 rounded-2xl bg-green-600 hover:bg-green-700 text-white text-sm font-semibold"
                          >
                            Kabul
                          </motion.button>

                          <motion.button
                            whileTap={{ scale: 0.98 }}
                            onClick={() => {
                              setRejectingId(a.id);
                              setRejectReason("");
                            }}
                            className="h-10 px-4 rounded-2xl bg-rose-600 hover:bg-rose-700 text-white text-sm font-semibold"
                          >
                            Red
                          </motion.button>
                        </>
                      ) : (
                        <span className="text-sm font-semibold text-slate-500">
                          {a.status === "Accepted" ? "Kabul edildi" : "Reddedildi"}
                        </span>
                      )}

                      <motion.button
                        whileTap={{ scale: 0.98 }}
                        onClick={() => downloadCV(a.id)}
                        className="h-10 px-4 rounded-2xl bg-white/80 ring-1 ring-slate-200/70
                                   hover:bg-white hover:ring-slate-300 transition text-sm font-semibold text-slate-700"
                      >
                        CV
                      </motion.button>
                    </div>
                  </div>

                  {a.rejection_reason && (
                    <div className="mt-3 text-sm text-rose-700 bg-rose-500/10 ring-1 ring-rose-500/15 rounded-2xl p-3">
                      <strong>Red sebebi:</strong> {a.rejection_reason}
                    </div>
                  )}
                </motion.div>
              ))}
            </>
          )}
        </div>
      </div>

      <AnimatePresence>
        {rejectingId && (
          <motion.div
            className="fixed inset-0 z-50 flex items-center justify-center px-4"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <div
              className="absolute inset-0 bg-black/40"
              onClick={() => setRejectingId(null)}
            />
            <motion.div
              initial={{ opacity: 0, y: 12, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 12, scale: 0.98 }}
              className="relative w-full max-w-md rounded-[1.5rem] bg-white ring-1 ring-slate-200/70 shadow-xl p-6"
            >
              <h3 className="text-lg font-extrabold text-slate-900">Reddetme Sebebi</h3>

              <textarea
                className="mt-4 w-full min-h-[110px] rounded-2xl bg-white/80 ring-1 ring-slate-200/70 p-3
                           focus:outline-none focus:ring-2 focus:ring-rose-400/40"
                placeholder="Örn: Pozisyon için deneyim seviyesi uygun bulunmadı."
                value={rejectReason}
                onChange={(e) => setRejectReason(e.target.value)}
              />

              <div className="mt-4 flex justify-end gap-2">
                <motion.button
                  whileTap={{ scale: 0.98 }}
                  onClick={() => setRejectingId(null)}
                  className="h-10 px-4 rounded-2xl bg-white/80 ring-1 ring-slate-200/70
                             hover:bg-white hover:ring-slate-300 transition text-sm font-semibold text-slate-700"
                >
                  Vazgeç
                </motion.button>

                <motion.button
                  whileTap={{ scale: 0.98 }}
                  disabled={!rejectReason.trim()}
                  onClick={async () => {
                    try {
                      await api.put(`/company/applications/${rejectingId}/status`, {
                        status: "Rejected",
                        rejection_reason: rejectReason,
                      });

                      setApplications((prev) =>
                        prev.map((a) =>
                          a.id === rejectingId
                            ? { ...a, status: "Rejected", rejection_reason: rejectReason }
                            : a
                        )
                      );
                      setRejectingId(null);
                    } catch {
                      setError("Reddetme işlemi başarısız.");
                    }
                  }}
                  className="h-10 px-4 rounded-2xl text-sm font-semibold text-white transition
                             bg-rose-600 hover:bg-rose-700 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Reddet
                </motion.button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function StatusBadge({ status }: { status: "Pending" | "Accepted" | "Rejected" }) {
  const map: Record<string, string> = {
    Pending: "bg-amber-500/10 text-amber-700 ring-amber-500/15",
    Accepted: "bg-green-500/10 text-green-700 ring-green-500/15",
    Rejected: "bg-rose-500/10 text-rose-700 ring-rose-500/15",
  };

  const label = status === "Pending" ? "Beklemede" : status === "Accepted" ? "Kabul" : "Red";

  return (
    <span className={`text-xs font-bold px-3 py-1 rounded-full ring-1 ${map[status]}`}>
      {label}
    </span>
  );
}

function timeAgoTR(iso: string) {
  const d = new Date(iso);
  const diff = Date.now() - d.getTime();
  const m = Math.floor(diff / 60000);
  if (m < 1) return "az önce";
  if (m < 60) return `${m} dk önce`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h} saat önce`;
  return `${Math.floor(h / 24)} gün önce`;
}