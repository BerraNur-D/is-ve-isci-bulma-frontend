import { useEffect, useState } from "react";
import { api } from "../../lib/api";
import { EmptyState, ErrorBanner, Pill } from "@app/components/ui/State";
import { CardSkeleton } from "@app/components/ui/Skeleton";

type JobSeeker = {
  user_id: number;
  name: string;
  surname: string;
  city?: string | null;
  about?: string | null;
  cv_url?: string | null;
  has_offer: boolean;
};

export default function OfferCreate() {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [jobseekers, setJobseekers] = useState<JobSeeker[]>([]);
  const [busyId, setBusyId] = useState<number | null>(null);

  useEffect(() => {
    loadJobseekers();
  }, []);

  const loadJobseekers = async () => {
    setLoading(true);
    setError("");
    try {
      const res = await api.get<JobSeeker[]>("/company/jobseekers");
      setJobseekers(res.data);
    } catch {
      setError("İş arayanlar yüklenemedi.");
    } finally {
      setLoading(false);
    }
  };

  const sendOffer = async (jobseekerId: number) => {
    setBusyId(jobseekerId);
    setError("");

    try {
      await api.post("/company/offers", {
        jobseeker_id: jobseekerId,
        description: "Pozisyonumuz için sizinle görüşmek isteriz.",
      });

      setJobseekers((prev) =>
        prev.map((js) =>
          js.user_id === jobseekerId ? { ...js, has_offer: true } : js
        )
      );
    } catch {
      setError("Teklif gönderilemedi.");
    } finally {
      setBusyId(null);
    }
  };

  const API_BASE = "http://localhost:3000";

  const downloadCV = (url?: string | null) => {
    if (!url) return;
    const href = url.startsWith("http") ? url : `${API_BASE}${url}`;
    window.open(href, "_blank");
  };

  return (
    <div className="max-w-6xl mx-auto">
      <div className="flex items-end justify-between gap-3 flex-wrap">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Teklif Gönder</h1>
          <p className="text-sm text-gray-600 mt-1">
            Uygun adaylara doğrudan teklif gönderebilirsin.
          </p>
        </div>

        <button
          onClick={loadJobseekers}
          className="h-10 px-4 rounded-xl border bg-white hover:bg-gray-50 text-sm"
        >
          Yenile
        </button>
      </div>

      {error && (
        <div className="mt-4">
          <ErrorBanner message={error} />
        </div>
      )}

      <div className="mt-6">
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {Array.from({ length: 6 }).map((_, i) => (
              <CardSkeleton key={i} />
            ))}
          </div>
        ) : jobseekers.length === 0 ? (
          <EmptyState
            title="Aday bulunamadı"
            description="Sistemde henüz iş arayan yok."
          />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {jobseekers.map((js) => (
              <div
                key={js.user_id}
                className="bg-white border rounded-2xl p-5 flex flex-col justify-between"
              >
                <div>
                  <div className="font-semibold text-gray-900">
                    {js.name} {js.surname}
                  </div>

                  <div className="text-sm text-gray-600 mt-1">
                    {js.city ?? "Şehir yok"}
                  </div>

                  {js.about && (
                    <p className="text-sm text-gray-700 mt-2 line-clamp-3">
                      {js.about}
                    </p>
                  )}

                  <div className="mt-3 flex gap-2 flex-wrap">
                    <Pill>{js.city ? "Aynı şehir" : "Farklı şehir"}</Pill>
                  </div>
                </div>

                <div className="mt-4 flex gap-2">
                  <button
                    onClick={() => downloadCV(js.cv_url)}
                    disabled={!js.cv_url}
                    className="h-10 px-4 rounded-xl border bg-white text-sm disabled:opacity-50"
                  >
                    CV
                  </button>

                  {js.has_offer ? (
                    <button
                      disabled
                      className="h-10 px-4 rounded-xl bg-gray-200 text-gray-500 text-sm"
                    >
                      Teklif Gönderildi
                    </button>
                  ) : (
                    <button
                      onClick={() => sendOffer(js.user_id)}
                      disabled={busyId === js.user_id}
                      className="h-10 px-4 rounded-xl bg-indigo-600 text-white text-sm disabled:opacity-60"
                    >
                      {busyId === js.user_id
                        ? "Gönderiliyor…"
                        : "Teklif Gönder"}
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
