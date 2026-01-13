import { useEffect, useMemo, useState } from "react";
import { api } from "../../lib/api";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { EmptyState } from "@app/components/ui/State";
import { CardSkeleton } from "@app/components/ui/Skeleton";

type Job = {
  id: number;
  title: string;
  created_at: string;
  is_active: boolean;
};

type Offer = {
  id: number;
  title: string;
  status: string;
  offered_salary?: string | number | null;
  created_at: string;
  jobseeker_id: number;
  name: string;
  surname: string;
};

export default function DashboardJobs() {
  const [tab, setTab] = useState<"jobs" | "offers">("jobs");

  const [jobs, setJobs] = useState<Job[]>([]);
  const [offers, setOffers] = useState<Offer[]>([]);

  const [loadingJobs, setLoadingJobs] = useState(true);
  const [loadingOffers, setLoadingOffers] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        setLoadingJobs(true);
        const res = await api.get("/company/jobs");
        setJobs(res.data);
      } finally {
        setLoadingJobs(false);
      }
    })();
  }, []);

  useEffect(() => {
    if (tab !== "offers") return;

    (async () => {
      try {
        setLoadingOffers(true);
        const res = await api.get("/company/offers");
        setOffers(res.data);
      } finally {
        setLoadingOffers(false);
      }
    })();
  }, [tab]);

  const loading = useMemo(() => (tab === "jobs" ? loadingJobs : loadingOffers), [
    tab,
    loadingJobs,
    loadingOffers,
  ]);

  return (
    <div className="max-w-7xl mx-auto px-4">
      <div className="flex items-end justify-between gap-3 flex-wrap mb-6">
        <div>
          <h1 className="mt-3 text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900">
            {tab === "jobs" ? "İlanlarım" : "Tekliflerim"}
          </h1>
        </div>

        <div className="inline-flex rounded-2xl bg-white/80 ring-1 ring-slate-200/70 p-1">
          <TabButton active={tab === "jobs"} onClick={() => setTab("jobs")}>
            İlanlarım
          </TabButton>
          <TabButton active={tab === "offers"} onClick={() => setTab("offers")}>
            Tekliflerim
          </TabButton>
        </div>
      </div>

      {loading ? (
        <div className="space-y-3">
          <CardSkeleton />
          <CardSkeleton />
          <CardSkeleton />
        </div>
      ) : tab === "jobs" ? (
        jobs.length === 0 ? (
          <EmptyState title="İlan yok" description="Henüz ilan oluşturmadın." />
        ) : (
          <div className="grid grid-cols-1 gap-4">
            {jobs.map((j) => (
              <motion.div key={j.id} whileHover={{ y: -2 }} transition={{ duration: 0.15 }}>
                <Link
                  to={`/c/jobs/${j.id}`}
                  className="block rounded-[1.5rem] bg-white/85 ring-1 ring-slate-200/70 shadow-sm p-5
                             hover:shadow-md hover:ring-slate-300 transition"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <div className="font-extrabold text-slate-900 truncate">{j.title}</div>
                      <div className="text-sm text-slate-600 mt-1">
                        Oluşturulma: {new Date(j.created_at).toLocaleDateString("tr-TR")}
                      </div>
                    </div>
                    <span
                      className={`text-xs font-bold px-3 py-1 rounded-full ring-1 ${
                        j.is_active
                          ? "bg-green-500/10 text-green-700 ring-green-500/15"
                          : "bg-slate-500/10 text-slate-700 ring-slate-500/15"
                      }`}
                    >
                      {j.is_active ? "Aktif" : "Pasif"}
                    </span>
                  </div>
                </Link>
              </motion.div>
            ))}
          </div>
        )
      ) : offers.length === 0 ? (
        <EmptyState title="Teklif yok" description="Henüz teklif oluşturmadın." />
      ) : (
        <div className="grid grid-cols-1 gap-4">
          {offers.map((o) => (
            <motion.div key={o.id} whileHover={{ y: -2 }} transition={{ duration: 0.15 }}>
              <Link
                to={`/c/offers/${o.id}`}
                className="block rounded-[1.5rem] bg-white/85 ring-1 ring-slate-200/70 shadow-sm p-5
                           hover:shadow-md hover:ring-slate-300 transition"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="font-extrabold text-slate-900 truncate">{o.title}</div>
                    <div className="text-sm text-slate-600 mt-1 truncate">
                      Aday: {o.name} {o.surname} • Durum:{" "}
                      <span className="font-semibold text-slate-800">{o.status}</span>
                    </div>
                    {o.offered_salary != null && (
                      <div className="text-sm text-slate-600 mt-1">
                        Ücret: {o.offered_salary}
                      </div>
                    )}
                  </div>

                  <span className="text-xs font-bold px-3 py-1 rounded-full ring-1 bg-blue-500/10 text-blue-700 ring-blue-500/15">
                    {timeAgoTR(o.created_at)}
                  </span>
                </div>
              </Link>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}

function TabButton({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <motion.button
      whileTap={{ scale: 0.98 }}
      onClick={onClick}
      className={`h-10 px-4 rounded-2xl text-sm font-semibold transition
        ${active ? "text-white bg-gradient-to-r from-blue-500 to-rose-500 shadow-sm" : "text-slate-700 hover:bg-slate-50"}`}
    >
      {children}
    </motion.button>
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