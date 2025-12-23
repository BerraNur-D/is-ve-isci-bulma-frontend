import { useEffect, useState } from "react";
import { api } from "../../lib/api";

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

export default function Offers() {
  const [offers, setOffers] = useState<Offer[]>([]);
  const [openId, setOpenId] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState("");

  const loadOffers = async () => {
    setLoading(true);
    try {
      const res = await api.get("/jobseeker/offers");
      // Withdrawn zaten backend'de yok ama garanti olsun
      setOffers(res.data.filter((o: Offer) => o.status !== "Withdrawn"));
    } catch {
      setMsg("Teklifler yüklenemedi.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadOffers();
  }, []);

  const respond = async (id: number, status: "Accepted" | "Rejected") => {
    setMsg("");
    try {
      await api.put(`/jobseeker/offer/${id}/status`, { status });
      setOffers((prev) =>
        prev.map((o) =>
          o.id === id ? { ...o, status } : o
        )
      );
    } catch {
      setMsg("İşlem başarısız.");
    }
  };

  if (loading) return <div>Yükleniyor…</div>;

  return (
    <div className="max-w-4xl mx-auto">
      <h1 className="text-2xl font-bold mb-6">Tekliflerim</h1>

      {msg && (
        <div className="mb-4 bg-gray-50 border rounded-2xl p-4 text-gray-700">
          {msg}
        </div>
      )}

      {offers.length === 0 && (
        <div className="text-gray-500 text-sm">
          Henüz bir teklif yok.
        </div>
      )}

      <div className="space-y-3">
        {offers.map((o) => (
          <div
            key={o.id}
            className="bg-white border rounded-2xl p-5"
          >
            <div className="flex justify-between items-start gap-4">
              <div>
                <div className="font-semibold text-gray-900">
                  {o.job_title}
                </div>
                <div className="text-sm text-gray-600">
                  {o.company_name}
                </div>
                <div className="text-xs text-gray-500 mt-1">
                  {new Date(o.created_at).toLocaleDateString("tr-TR")}
                </div>
              </div>

              <StatusBadge status={o.status} />
            </div>

            {/* ACTIONS */}
            <div className="mt-3 flex gap-3">
              {o.status === "Pending" ? (
                <>
                  <button
                    onClick={() => respond(o.id, "Accepted")}
                    className="h-10 px-4 rounded-xl bg-emerald-500 text-white"
                  >
                    Kabul Et
                  </button>
                  <button
                    onClick={() => respond(o.id, "Rejected")}
                    className="h-10 px-4 rounded-xl bg-red-500 text-white"
                  >
                    Reddet
                  </button>
                </>
              ) : (
                <span className="text-sm text-gray-500">
                  {o.status === "Accepted"
                    ? "Kabul edildi"
                    : "Reddedildi"}
                </span>
              )}

              <button
                onClick={() => setOpenId(openId === o.id ? null : o.id)}
                className="ml-auto text-sm text-indigo-600"
              >
                {openId === o.id ? "Detayı Gizle" : "Detayı Göster"}
              </button>
            </div>

            {/* DETAILS */}
            {openId === o.id && (
              <div className="mt-4 text-sm text-gray-700 border-t pt-3 space-y-2">
                {o.description && (
                  <div>
                    <strong>Açıklama:</strong> {o.description}
                  </div>
                )}
                {o.offered_salary && (
                  <div>
                    <strong>Teklif Ücreti:</strong>{" "}
                    {o.offered_salary.toLocaleString("tr-TR")} ₺
                  </div>
                )}
                {o.updated_at && (
                  <div className="text-xs text-gray-500">
                    Güncellendi:{" "}
                    {new Date(o.updated_at).toLocaleDateString("tr-TR")}
                  </div>
                )}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

/* ---------- UI helper ---------- */

function StatusBadge({ status }: { status: Offer["status"] }) {
  const map: Record<string, string> = {
    Pending: "bg-yellow-100 text-yellow-700",
    Accepted: "bg-emerald-100 text-emerald-700",
    Rejected: "bg-red-100 text-red-700",
  };

  return (
    <span
      className={`px-3 py-1 rounded-full text-xs font-medium ${map[status]}`}
    >
      {status === "Pending"
        ? "Beklemede"
        : status === "Accepted"
        ? "Kabul"
        : "Red"}
    </span>
  );
}
