import { useEffect, useState } from "react";
import { api } from "../../lib/api";
import { EmptyState, ErrorBanner, Pill } from "@app/components/ui/State";
import { CardSkeleton } from "@app/components/ui/Skeleton";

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
  const [error, setError] = useState("");

  useEffect(() => {
    loadJobs();
  }, []);

  const loadJobs = async () => {
    setLoading(true);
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
    try {
      const res = await api.get<Application[]>(
        `/company/jobs/${jobId}/applications`
      );
      setApplications(res.data);
    } catch {
      setError("Başvurular yüklenemedi.");
    }
  };

  const updateStatus = async (
    applicationId: number,
    status: "Accepted" | "Rejected"
  ) => {
    try {
      await api.put(`/company/applications/${applicationId}/status`, { status });
      setApplications((prev) =>
        prev.map((a) =>
          a.id === applicationId ? { ...a, status } : a
        )
      );
    } catch {
      setError("Durum güncellenemedi.");
    }
  };

  const downloadCV = async (applicationId: number) => {
    const res = await api.get(
      `/company/applications/${applicationId}/download-cv`
    );
    window.open(res.data.cv_url, "_blank");
  };

  return (
    <div className="max-w-6xl mx-auto">
      <h1 className="text-2xl font-bold text-gray-900">
        Başvurular / Teklifler
      </h1>

      {error && (
        <div className="mt-4">
          <ErrorBanner message={error} />
        </div>
      )}

      <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Jobs */}
        <div className="space-y-3">
          {loading ? (
            <CardSkeleton />
          ) : jobs.length === 0 ? (
            <EmptyState
              title="İlan yok"
              description="Henüz ilan oluşturmadın."
            />
          ) : (
            jobs.map((job) => (
              <button
                key={job.id}
                onClick={() => loadApplications(job.id)}
                className={`w-full text-left p-4 rounded-2xl border transition ${
                  selectedJobId === job.id
                    ? "border-indigo-600 bg-indigo-50"
                    : "bg-white hover:bg-gray-50"
                }`}
              >
                <div className="font-medium">{job.title}</div>
                <div className="text-sm text-gray-600">
                  {job.location ?? "—"} • {timeAgoTR(job.created_at)}
                </div>
              </button>
            ))
          )}
        </div>

        {/* Applications */}
        <div className="md:col-span-2 space-y-3">
          {selectedJobId && applications.length === 0 ? (
            <EmptyState
              title="Başvuru yok"
              description="Bu ilana henüz başvuru gelmedi."
            />
          ) : (
            applications.map((a) => (
              <div key={a.id} className="bg-white border rounded-2xl p-5">
                <div className="flex justify-between gap-3">
                  <div>
                    <div className="font-semibold">
                      {a.name} {a.surname}
                    </div>
                    <div className="text-sm text-gray-600">
                      {a.city ?? "Şehir yok"}
                    </div>
                    <div className="mt-2 flex gap-2">
                      <Pill>{a.viewed_at ? "Görüntülendi" : "Görülmedi"}</Pill>
                      <Pill>{timeAgoTR(a.created_at)}</Pill>
                    </div>
                  </div>

                  <div className="flex gap-2">
                    {a.status === "Pending" ? (
                      <>
                        <button
                          onClick={() => updateStatus(a.id, "Accepted")}
                          className="h-10 px-4 rounded-xl bg-emerald-500 text-white"
                        >
                          Kabul
                        </button>
                        <button
                          onClick={() => updateStatus(a.id, "Rejected")}
                          className="h-10 px-4 rounded-xl bg-red-500 text-white"
                        >
                          Red
                        </button>
                      </>
                    ) : (
                      <span className="text-sm text-gray-500">
                        {a.status === "Accepted"
                          ? "Kabul edildi"
                          : "Reddedildi"}
                      </span>
                    )}

                    <button
                      onClick={() => downloadCV(a.id)}
                      className="h-10 px-4 rounded-xl border bg-white"
                    >
                      CV
                    </button>
                  </div>
                </div>

                {a.rejection_reason && (
                  <div className="mt-3 text-sm text-red-600">
                    Red sebebi: {a.rejection_reason}
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

function timeAgoTR(iso: string) {
  const d = new Date(iso);
  const diff = Date.now() - d.getTime();
  const m = Math.floor(diff / 60000);
  if (m < 60) return `${m} dk önce`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h} saat önce`;
  return `${Math.floor(h / 24)} gün önce`;
}
