import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { api } from "../../lib/api";
import { motion } from "framer-motion";
import { EmptyState, ErrorBanner, Pill } from "@app/components/ui/State";
import { CardSkeleton } from "@app/components/ui/Skeleton";

type Application = {
  id: number;
  status: "Pending" | "Accepted" | "Rejected";
  created_at: string;
  viewed_at?: string | null;
  rejection_reason?: string | null;
  name: string;
  surname: string;
  city?: string;
};

export default function JobApplications() {
  const { jobId } = useParams();
  const [apps, setApps] = useState<Application[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchApps = async () => {
    setLoading(true);
    setError("");
    try {
      const res = await api.get(`/company/jobs/${jobId}/applications`);
      setApps(res.data);
    } catch {
      setError("Başvurular yüklenemedi.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchApps();
  }, [jobId]);

  const updateStatus = async (id: number, status: "Accepted" | "Rejected") => {
    setError("");
    try {
      await api.put(`/company/applications/${id}/status`, {
        status,
        rejection_reason: status === "Rejected" ? "Uygun bulunmadı." : null,
      });
      await fetchApps();
    } catch {
      setError("Durum güncellenemedi.");
    }
  };

  const downloadCV = async (appId: number) => {
    setError("");
    try {
      const res = await api.get(`/company/applications/${appId}/download-cv`);
      window.open(`http://localhost:3000${res.data.cv_url}`, "_blank");
      await fetchApps();
    } catch {
      setError("CV indirilemedi.");
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4">
      <div className="flex items-end justify-between gap-3 flex-wrap mb-6">
        <div>
          <div className="inline-flex items-center gap-2 rounded-full bg-white/70 px-3 py-1 text-xs font-semibold text-slate-700 ring-1 ring-slate-200/70">
            <span className="inline-block h-2 w-2 rounded-full bg-rose-500" />
            Başvuru Listesi
          </div>
          <h1 className="mt-3 text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900">
            Başvuranlar
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Başvuruları görüntüle, CV indir, kabul/red işlemleri yap.
          </p>
        </div>

        <motion.button
          whileHover={{ y: -1 }}
          whileTap={{ scale: 0.98 }}
          onClick={fetchApps}
          className="h-10 px-4 rounded-2xl bg-white/80 ring-1 ring-slate-200/70
                     hover:bg-white hover:ring-slate-300 transition text-sm font-semibold text-slate-700"
        >
          Yenile
        </motion.button>
      </div>

      {error && (
        <div className="mb-4">
          <ErrorBanner message={error} />
        </div>
      )}

      {loading ? (
        <div className="space-y-3">
          <CardSkeleton />
          <CardSkeleton />
          <CardSkeleton />
        </div>
      ) : apps.length === 0 ? (
        <EmptyState title="Başvuru yok" description="Bu ilana henüz başvuru gelmedi." />
      ) : (
        <div className="grid grid-cols-1 gap-4">
          {apps.map((a) => (
            <motion.div
              key={a.id}
              whileHover={{ y: -2 }}
              transition={{ duration: 0.15 }}
              className="rounded-[1.5rem] bg-white/85 backdrop-blur ring-1 ring-slate-200/70 shadow-sm p-5
                         hover:shadow-md hover:ring-slate-300 transition"
            >
              <div className="flex justify-between items-start gap-3 flex-wrap">
                <div className="min-w-0">
                  <div className="font-extrabold text-slate-900 truncate">
                    {a.name} {a.surname}
                  </div>
                  <div className="text-sm text-slate-600 mt-1">
                    {a.city ?? "-"} • Başvuru:{" "}
                    {new Date(a.created_at).toLocaleDateString("tr-TR")}
                  </div>

                  <div className="mt-2 flex flex-wrap gap-2">
                    <StatusBadge status={a.status} />
                    <Pill>{a.viewed_at ? "Görüntülendi" : "Görülmedi"}</Pill>
                    <Pill>{timeAgoTR(a.created_at)}</Pill>
                  </div>

                  {a.rejection_reason && (
                    <div className="mt-3 text-sm text-rose-700 bg-rose-500/10 ring-1 ring-rose-500/15 rounded-2xl p-3">
                      <strong>Red sebebi:</strong> {a.rejection_reason}
                    </div>
                  )}
                </div>

                <div className="flex gap-2">
                  <motion.button
                    whileTap={{ scale: 0.98 }}
                    onClick={() => downloadCV(a.id)}
                    className="h-10 px-4 rounded-2xl bg-white/80 ring-1 ring-slate-200/70
                               hover:bg-white hover:ring-slate-300 transition text-sm font-semibold text-slate-700"
                  >
                    CV indir
                  </motion.button>

                  {a.status === "Pending" ? (
                    <>
                      <motion.button
                        whileTap={{ scale: 0.98 }}
                        onClick={() => updateStatus(a.id, "Rejected")}
                        className="h-10 px-4 rounded-2xl bg-rose-600 hover:bg-rose-700 text-white text-sm font-semibold"
                      >
                        Reddet
                      </motion.button>
                      <motion.button
                        whileTap={{ scale: 0.98 }}
                        onClick={() => updateStatus(a.id, "Accepted")}
                        className="h-10 px-4 rounded-2xl bg-green-600 hover:bg-green-700 text-white text-sm font-semibold"
                      >
                        Kabul et
                      </motion.button>
                    </>
                  ) : (
                    <span className="text-sm font-semibold text-slate-500 self-center">
                      {a.status === "Accepted" ? "Kabul edildi" : "Reddedildi"}
                    </span>
                  )}
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      )}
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
  const diffMs = Date.now() - d.getTime();
  const mins = Math.floor(diffMs / 60000);
  if (mins < 1) return "az önce";
  if (mins < 60) return `${mins} dk önce`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs} saat önce`;
  const days = Math.floor(hrs / 24);
  return `${days} gün önce`;
}