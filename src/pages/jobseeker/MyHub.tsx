import { useEffect, useMemo, useState } from "react";
import { api } from "../../lib/api";
import { EmptyState, ErrorBanner, Pill } from "@app/components/ui/State"
import { CardSkeleton } from "@app/components/ui/Skeleton";

type Application = {
  id: number;
  job_id: number;
  status: "Pending" | "Accepted" | "Rejected" | "Withdrawn";
  created_at: string;
  updated_at?: string | null;
  viewed_at?: string | null;
  rejection_reason?: string | null;

  title: string; // job title (backend join)
  company_name: string; // backend join
};

type Offer = {
  id: number;
  status: "Pending" | "Accepted" | "Rejected" | "Withdrawn";
  description?: string | null;
  offered_salary?: number | null;
  created_at: string;
  updated_at?: string | null;

  job_title: string;
  company_name: string;
};

type Tab = "applications" | "offers";

export default function My() {
  const [tab, setTab] = useState<Tab>("applications");

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [applications, setApplications] = useState<Application[]>([]);
  const [offers, setOffers] = useState<Offer[]>([]);

  const [openId, setOpenId] = useState<number | null>(null);
  const [busyId, setBusyId] = useState<number | null>(null);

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
      // UX: listeden kaybolsun
      setApplications((prev) => prev.filter((a) => a.id !== applicationId));
      if (openId === applicationId) setOpenId(null);
    } catch {
      setError("Başvuru geri çekilemedi.");
    } finally {
      setBusyId(null);
    }
  };

  const respondOffer = async (offerId: number, status: "Accepted" | "Rejected") => {
    setBusyId(offerId);
    setError("");
    try {
      await api.put(`/jobseeker/offer/${offerId}/status`, { status });
      setOffers((prev) => prev.map((o) => (o.id === offerId ? { ...o, status } : o)));
    } catch {
      setError("Teklif yanıtlanamadı.");
    } finally {
      setBusyId(null);
    }
  };

  const activeListEmpty =
    tab === "applications" ? applications.length === 0 : offers.length === 0;

  return (
    <div className="max-w-5xl mx-auto">
      <div className="flex items-end justify-between gap-3 flex-wrap">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Başvurularım / Tekliflerim</h1>
          <p className="text-sm text-gray-600 mt-1">
            Durumları buradan takip edebilirsin.
          </p>
        </div>

        <button
          onClick={loadAll}
          className="h-10 px-4 rounded-xl border bg-white hover:bg-gray-50 text-sm"
        >
          Yenile
        </button>
      </div>

      {/* Tabs */}
      <div className="mt-5 bg-white border rounded-2xl p-2 inline-flex">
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
            <span className="ml-2 text-xs px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-700">
              {unreadOfferCount}
            </span>
          )}
        </TabButton>
      </div>

      {error && (
        <div className="mt-4">
          <ErrorBanner message={error} actionText="Tekrar dene" onAction={loadAll} />
        </div>
      )}

      {/* Content */}
      <div className="mt-4">
        {loading ? (
          <div className="space-y-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <CardSkeleton key={i} />
            ))}
          </div>
        ) : activeListEmpty ? (
          <EmptyState
            title={tab === "applications" ? "Henüz başvuru yok" : "Henüz teklif yok"}
            description="Yeni hareket oldukça burada görünecek."
          />
        ) : tab === "applications" ? (
          <div className="space-y-3">
            {applications.map((a) => (
              <div key={a.id} className="bg-white border rounded-2xl p-5">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="font-semibold text-gray-900">{a.title}</div>
                    <div className="text-sm text-gray-600 mt-1">
                      {a.company_name}
                    </div>
                    <div className="mt-2 flex flex-wrap gap-2">
                      <StatusBadge status={a.status} />
                      <Pill>{timeAgoTR(a.created_at)}</Pill>
                      <Pill>{a.viewed_at ? "Görüntülendi" : "Görüntülenmedi"}</Pill>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    {a.status === "Pending" && (
                      <button
                        disabled={busyId === a.id}
                        onClick={() => withdrawApplication(a.id)}
                        className="h-10 px-4 rounded-xl border bg-white text-sm hover:bg-gray-50 disabled:opacity-60"
                      >
                        {busyId === a.id ? "Geri çekiliyor…" : "Geri Çek"}
                      </button>
                    )}

                    <button
                      onClick={() => setOpenId(openId === a.id ? null : a.id)}
                      className="h-10 px-4 rounded-xl bg-indigo-600 text-white text-sm"
                    >
                      {openId === a.id ? "Detayı Gizle" : "Detayı Göster"}
                    </button>
                  </div>
                </div>

                {openId === a.id && (
                  <div className="mt-4 border-t pt-3 text-sm text-gray-700 space-y-2">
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

                    <div className="text-xs text-gray-500">
                      Oluşturulma: {new Date(a.created_at).toLocaleString("tr-TR")}
                      {a.updated_at ? (
                        <> • Güncelleme: {new Date(a.updated_at).toLocaleString("tr-TR")}</>
                      ) : null}
                      {a.viewed_at ? (
                        <> • Görüntülenme: {new Date(a.viewed_at).toLocaleString("tr-TR")}</>
                      ) : null}
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        ) : (
          <div className="space-y-3">
            {offers.map((o) => (
              <div key={o.id} className="bg-white border rounded-2xl p-5">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="font-semibold text-gray-900">{o.job_title}</div>
                    <div className="text-sm text-gray-600 mt-1">
                      {o.company_name}
                    </div>
                    <div className="mt-2 flex flex-wrap gap-2">
                      <StatusBadge status={o.status} />
                      <Pill>{timeAgoTR(o.created_at)}</Pill>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    {o.status === "Pending" ? (
                      <>
                        <button
                          disabled={busyId === o.id}
                          onClick={() => respondOffer(o.id, "Accepted")}
                          className="h-10 px-4 rounded-xl bg-emerald-500 text-white text-sm disabled:opacity-60"
                        >
                          {busyId === o.id ? "…" : "Kabul Et"}
                        </button>
                        <button
                          disabled={busyId === o.id}
                          onClick={() => respondOffer(o.id, "Rejected")}
                          className="h-10 px-4 rounded-xl bg-red-500 text-white text-sm disabled:opacity-60"
                        >
                          {busyId === o.id ? "…" : "Reddet"}
                        </button>
                      </>
                    ) : (
                      <span className="text-sm text-gray-500">
                        {o.status === "Accepted" ? "Kabul edildi" : "Reddedildi"}
                      </span>
                    )}

                    <button
                      onClick={() => setOpenId(openId === o.id ? null : o.id)}
                      className="h-10 px-4 rounded-xl border bg-white text-sm hover:bg-gray-50"
                    >
                      {openId === o.id ? "Detayı Gizle" : "Detayı Göster"}
                    </button>
                  </div>
                </div>

                {openId === o.id && (
                  <div className="mt-4 border-t pt-3 text-sm text-gray-700 space-y-2">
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
                    {o.updated_at && (
                      <div className="text-xs text-gray-500">
                        Güncellendi: {new Date(o.updated_at).toLocaleString("tr-TR")}
                      </div>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

/* --------- Small UI --------- */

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
    <button
      onClick={onClick}
      className={`h-10 px-4 rounded-xl text-sm font-medium transition ${
        active ? "bg-indigo-600 text-white" : "text-gray-700 hover:bg-gray-50"
      }`}
    >
      {children}
    </button>
  );
}

function StatusBadge({
  status,
}: {
  status: "Pending" | "Accepted" | "Rejected" | "Withdrawn";
}) {
  const map: Record<string, string> = {
    Pending: "bg-yellow-100 text-yellow-700",
    Accepted: "bg-emerald-100 text-emerald-700",
    Rejected: "bg-red-100 text-red-700",
    Withdrawn: "bg-gray-100 text-gray-600",
  };

  const label =
    status === "Pending" ? "Beklemede" : status === "Accepted" ? "Kabul" : status === "Rejected" ? "Red" : "Geri çekildi";

  return (
    <span className={`text-xs font-medium px-2.5 py-1 rounded-full ${map[status]}`}>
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
