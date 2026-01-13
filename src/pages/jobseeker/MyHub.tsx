import { useEffect, useMemo, useState } from "react";
import { api } from "../../lib/api";
import { EmptyState, ErrorBanner, Pill } from "@app/components/ui/State";
import { CardSkeleton } from "@app/components/ui/Skeleton";
import { motion, AnimatePresence } from "framer-motion";

type Application = {
  id: number;
  job_id: number;
  status: "Pending" | "Accepted" | "Rejected" | "Withdrawn";
  created_at: string;
  updated_at?: string | null;
  viewed_at?: string | null;
  rejection_reason?: string | null;

  title: string;
  company_name: string;
};

type Offer = {
  id: number;
  status: "Pending" | "Accepted" | "Rejected" | "Withdrawn";
  title: string;
  description?: string | null;
  offered_salary?: number | null;
  employment_type?: string | null;
  work_model?: string | null;
  expires_at?: string | null;
  created_at: string;
  updated_at?: string | null;
  company_name: string;
  logo_url?: string | null;
  rejection_reason?: string | null;
};

type Tab = "applications" | "offers";

export default function MyHub() {
  const [tab, setTab] = useState<Tab>("applications");

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [applications, setApplications] = useState<Application[]>([]);
  const [offers, setOffers] = useState<Offer[]>([]);

  const [openId, setOpenId] = useState<number | null>(null);
  const [busyId, setBusyId] = useState<number | null>(null);

  const [rejectingId, setRejectingId] = useState<number | null>(null);
  const [rejectReason, setRejectReason] = useState("");

  const unreadOfferCount = useMemo(
    () => offers.filter((o) => o.status === "Pending").length,
    [offers]
  );

  const loadAll = async () => {
    setLoading(true);
    setError("");
    try {
      const [aRes, oRes] = await Promise.all([
        api.get<Application[]>("/jobseeker/applications"),
        api.get<Offer[]>("/jobseeker/offers"),
      ]);

      setApplications(aRes.data.filter((a) => a.status !== "Withdrawn"));
      setOffers(oRes.data.filter((o) => o.status !== "Withdrawn"));
    } catch {
      setError("Veriler yüklenemedi.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  const withdrawApplication = async (applicationId: number) => {
    setBusyId(applicationId);
    setError("");
    try {
      await api.put(`/jobseeker/application/withdraw/${applicationId}`);
      setApplications((prev) => prev.filter((a) => a.id !== applicationId));
      if (openId === applicationId) setOpenId(null);
    } catch {
      setError("Başvuru geri çekilemedi.");
    } finally {
      setBusyId(null);
    }
  };

  const respondOffer = async (
    offerId: number,
    status: "Accepted" | "Rejected",
    rejection_reason?: string
  ) => {
    setBusyId(offerId);
    setError("");
    try {
      await api.put(`/jobseeker/offer/${offerId}/status`, {
        status,
        rejection_reason: status === "Rejected" ? rejection_reason : undefined,
      });

      setOffers((prev) =>
        prev.map((o) =>
          o.id === offerId
            ? {
                ...o,
                status,
                rejection_reason:
                  status === "Rejected"
                    ? (rejection_reason ?? "").trim()
                    : null,
              }
            : o
        )
      );
    } catch (e: any) {
      setError(e?.response?.data?.message || "Teklif yanıtlanamadı.");
    } finally {
      setBusyId(null);
    }
  };

  const activeListEmpty =
    tab === "applications" ? applications.length === 0 : offers.length === 0;

  return (
    <div className="max-w-5xl mx-auto px-4">
      {/* Header */}
      <div className="flex items-end justify-between gap-3 flex-wrap">
        <div>
          <h1 className="mt-3 text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900">
            Başvurularım / Tekliflerim
          </h1>
        </div>

        <motion.button
          whileHover={{ y: -1 }}
          whileTap={{ scale: 0.98 }}
          onClick={loadAll}
          className="h-10 px-4 rounded-2xl bg-white/80 ring-1 ring-slate-200/70
                     hover:bg-white hover:ring-slate-300 transition text-sm font-semibold text-slate-700"
        >
          Yenile
        </motion.button>
      </div>

      <div className="mt-5 inline-flex rounded-2xl bg-white/80 backdrop-blur ring-1 ring-slate-200/70 p-1">
        <TabButton
          active={tab === "applications"}
          onClick={() => {
            setTab("applications");
            setOpenId(null);
          }}
        >
          Başvurularım
        </TabButton>

        <TabButton
          active={tab === "offers"}
          onClick={() => {
            setTab("offers");
            setOpenId(null);
          }}
        >
          Tekliflerim
          {unreadOfferCount > 0 && (
            <span className="ml-2 text-xs font-bold px-2 py-0.5 rounded-full bg-green-500/10 text-green-700 ring-1 ring-green-500/15">
              {unreadOfferCount}
            </span>
          )}
        </TabButton>
      </div>

      {error && (
        <div className="mt-4">
          <ErrorBanner
            message={error}
            actionText="Tekrar dene"
            onAction={loadAll}
          />
        </div>
      )}

      <div className="mt-4">
        {loading ? (
          <div className="space-y-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <CardSkeleton key={i} />
            ))}
          </div>
        ) : activeListEmpty ? (
          <EmptyState
            title={
              tab === "applications" ? "Henüz başvuru yok" : "Henüz teklif yok"
            }
            description="Yeni hareket oldukça burada görünecek."
          />
        ) : tab === "applications" ? (
          <div className="space-y-3">
            {applications.map((a) => (
              <ItemShell key={a.id}>
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="font-extrabold text-slate-900 truncate">
                      {a.title}
                    </div>
                    <div className="text-sm text-slate-600 mt-1 truncate">
                      {a.company_name}
                    </div>

                    <div className="mt-2 flex flex-wrap gap-2">
                      <StatusBadge status={a.status} />
                      <Pill>{timeAgoTR(a.created_at)}</Pill>
                      <Pill>
                        {a.viewed_at ? "Görüntülendi" : "Görüntülenmedi"}
                      </Pill>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    {a.status === "Pending" && (
                      <motion.button
                        whileHover={{ y: -1 }}
                        whileTap={{ scale: 0.98 }}
                        disabled={busyId === a.id}
                        onClick={() => withdrawApplication(a.id)}
                        className="h-10 px-4 rounded-2xl bg-white/80 ring-1 ring-slate-200/70
                                   hover:bg-white hover:ring-slate-300 transition text-sm font-semibold text-slate-700
                                   disabled:opacity-60 disabled:cursor-not-allowed"
                      >
                        {busyId === a.id ? "Geri çekiliyor…" : "Geri Çek"}
                      </motion.button>
                    )}

                    <motion.button
                      whileHover={{ y: -1 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={() => setOpenId(openId === a.id ? null : a.id)}
                      className={`h-10 px-4 rounded-2xl text-sm font-semibold text-white shadow-sm transition
                        ${
                          openId === a.id
                            ? "bg-slate-800 hover:bg-slate-900"
                            : "bg-gradient-to-r from-blue-500 to-rose-500 hover:shadow-md"
                        }`}
                    >
                      {openId === a.id ? "Detayı Gizle" : "Detayı Göster"}
                    </motion.button>
                  </div>
                </div>

                <AnimatePresence initial={false}>
                  {openId === a.id && (
                    <motion.div
                      initial={{ opacity: 0, height: 0, y: -6 }}
                      animate={{ opacity: 1, height: "auto", y: 0 }}
                      exit={{ opacity: 0, height: 0, y: -6 }}
                      transition={{ duration: 0.18 }}
                      className="overflow-hidden"
                    >
                      <div className="mt-4 border-t border-slate-200/70 pt-3 text-sm text-slate-700 space-y-2">
                        <div>
                          <strong>Durum:</strong>{" "}
                          {a.status === "Pending"
                            ? "Beklemede"
                            : a.status === "Accepted"
                            ? "Kabul"
                            : "Red"}
                        </div>

                        {a.rejection_reason && (
                          <div>
                            <strong>Red sebebi:</strong> {a.rejection_reason}
                          </div>
                        )}

                        <div className="text-xs text-slate-500">
                          Oluşturulma:{" "}
                          {new Date(a.created_at).toLocaleString("tr-TR")}
                          {a.updated_at ? (
                            <>
                              {" "}
                              • Güncelleme:{" "}
                              {new Date(a.updated_at).toLocaleString("tr-TR")}
                            </>
                          ) : null}
                          {a.viewed_at ? (
                            <>
                              {" "}
                              • Görüntülenme:{" "}
                              {new Date(a.viewed_at).toLocaleString("tr-TR")}
                            </>
                          ) : null}
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </ItemShell>
            ))}
          </div>
        ) : (
          <div className="space-y-3">
            {offers.map((o) => (
              <ItemShell key={o.id}>
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="font-extrabold text-slate-900 truncate">
                      {o.title}
                    </div>
                    <div className="text-sm text-slate-600 mt-1 truncate">
                      {o.company_name}
                    </div>

                    <div className="mt-2 flex flex-wrap gap-2">
                      <StatusBadge status={o.status} />
                      <Pill>{timeAgoTR(o.created_at)}</Pill>
                      {typeof o.offered_salary === "number" && (
                        <Pill>
                          {o.offered_salary.toLocaleString("tr-TR")} ₺
                        </Pill>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    {o.status === "Pending" ? (
                      <>
                        <motion.button
                          whileHover={{ y: -1 }}
                          whileTap={{ scale: 0.98 }}
                          disabled={busyId === o.id}
                          onClick={() => respondOffer(o.id, "Accepted")}
                          className="h-10 px-4 rounded-2xl text-sm font-semibold text-white shadow-sm transition
                                     bg-green-600 hover:bg-green-700 disabled:opacity-60 disabled:cursor-not-allowed"
                        >
                          {busyId === o.id ? "…" : "Kabul Et"}
                        </motion.button>
                        <motion.button
                          whileHover={{ y: -1 }}
                          whileTap={{ scale: 0.98 }}
                          disabled={busyId === o.id}
                          onClick={() => {
                            setRejectingId(o.id);
                            setRejectReason("");
                          }}
                          className="h-10 px-4 rounded-2xl text-sm font-semibold text-white shadow-sm transition
                                     bg-rose-600 hover:bg-rose-700 disabled:opacity-60 disabled:cursor-not-allowed"
                        >
                          {busyId === o.id ? "…" : "Reddet"}
                        </motion.button>
                      </>
                    ) : (
                      <span className="text-sm font-semibold text-slate-500">
                        {o.status === "Accepted"
                          ? "Kabul edildi"
                          : "Reddedildi"}
                      </span>
                    )}

                    <motion.button
                      whileHover={{ y: -1 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={() => setOpenId(openId === o.id ? null : o.id)}
                      className="h-10 px-4 rounded-2xl bg-white/80 ring-1 ring-slate-200/70
                                 hover:bg-white hover:ring-slate-300 transition text-sm font-semibold text-slate-700"
                    >
                      {openId === o.id ? "Detayı Gizle" : "Detayı Göster"}
                    </motion.button>
                  </div>
                </div>

                <AnimatePresence initial={false}>
                  {openId === o.id && (
                    <motion.div
                      initial={{ opacity: 0, height: 0, y: -6 }}
                      animate={{ opacity: 1, height: "auto", y: 0 }}
                      exit={{ opacity: 0, height: 0, y: -6 }}
                      transition={{ duration: 0.18 }}
                      className="overflow-hidden"
                    >
                      <div className="mt-4 border-t border-slate-200/70 pt-3 text-sm text-slate-700 space-y-2">
                        {o.description && (
                          <div>
                            <strong>Açıklama:</strong> {o.description}
                          </div>
                        )}
                        {typeof o.offered_salary === "number" && (
                          <div>
                            <strong>Ücret:</strong>{" "}
                            {o.offered_salary.toLocaleString("tr-TR")} ₺
                          </div>
                        )}
                        {o.employment_type && (
                          <div>
                            <strong>İstihdam:</strong> {o.employment_type}
                          </div>
                        )}
                        {o.work_model && (
                          <div>
                            <strong>Çalışma:</strong> {o.work_model}
                          </div>
                        )}
                        {o.expires_at && (
                          <div>
                            <strong>Son tarih:</strong>{" "}
                            {new Date(o.expires_at).toLocaleDateString("tr-TR")}
                          </div>
                        )}
                        {o.updated_at && (
                          <div className="text-xs text-slate-500">
                            Güncellendi:{" "}
                            {new Date(o.updated_at).toLocaleString("tr-TR")}
                          </div>
                        )}
                        {o.rejection_reason && (
                          <div>
                            <strong>Reddetme sebebin:</strong>{" "}
                            {o.rejection_reason}
                          </div>
                        )}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </ItemShell>
            ))}
          </div>
        )}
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
              <h3 className="text-lg font-extrabold text-slate-900">
                Reddetme Sebebi
              </h3>

              <textarea
                className="mt-4 w-full min-h-[110px] rounded-2xl bg-white/80 ring-1 ring-slate-200/70 p-3
                     focus:outline-none focus:ring-2 focus:ring-rose-400/40"
                placeholder="Örn: Ücret beklentim bu pozisyon için uygun değil."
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
                    const id = rejectingId;
                    if (!id) return;

                    try {
                      await respondOffer(id, "Rejected", rejectReason);
                      setRejectingId(null);
                    } catch {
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


function ItemShell({ children }: { children: React.ReactNode }) {
  return (
    <motion.div
      whileHover={{ y: -2 }}
      transition={{ duration: 0.15 }}
      className="rounded-[1.5rem] bg-white/85 backdrop-blur ring-1 ring-slate-200/70 shadow-sm p-5
                 hover:shadow-md hover:ring-slate-300 transition"
    >
      {children}
    </motion.div>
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
      className={`h-10 px-4 rounded-2xl text-sm font-semibold transition flex items-center
        ${
          active
            ? "text-white bg-gradient-to-r from-blue-500 to-rose-500 shadow-sm"
            : "text-slate-700 hover:bg-slate-50"
        }`}
    >
      {children}
    </motion.button>
  );
}

function StatusBadge({
  status,
}: {
  status: "Pending" | "Accepted" | "Rejected" | "Withdrawn";
}) {
  const map: Record<string, string> = {
    Pending: "bg-amber-500/10 text-amber-700 ring-amber-500/15",
    Accepted: "bg-green-500/10 text-green-700 ring-green-500/15",
    Rejected: "bg-rose-500/10 text-rose-700 ring-rose-500/15",
    Withdrawn: "bg-slate-500/10 text-slate-700 ring-slate-500/15",
  };

  const label =
    status === "Pending"
      ? "Beklemede"
      : status === "Accepted"
      ? "Kabul"
      : status === "Rejected"
      ? "Red"
      : "Geri çekildi";

  return (
    <span
      className={`text-xs font-bold px-3 py-1 rounded-full ring-1 ${map[status]}`}
    >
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