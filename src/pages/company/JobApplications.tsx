import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { api } from "../../lib/api";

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

  const fetchApps = async () => {
    const res = await api.get(`/company/jobs/${jobId}/applications`);
    setApps(res.data);
    setLoading(false);
  };

  useEffect(() => {
    fetchApps();
  }, [jobId]);

  const updateStatus = async (id: number, status: "Accepted" | "Rejected") => {
    await api.put(`/company/applications/${id}/status`, {
      status,
      rejection_reason: status === "Rejected" ? "Uygun bulunmadı." : null,
    });
    fetchApps();
  };

  const downloadCV = async (appId: number) => {
    const res = await api.get(`/company/applications/${appId}/download-cv`);
    window.open(`http://localhost:3000${res.data.cv_url}`, "_blank");
    fetchApps();
  };

  if (loading) return <div>Yükleniyor…</div>;

  return (
    <div className="max-w-5xl mx-auto">
      <h1 className="text-2xl font-bold mb-6">Başvuranlar</h1>

      <div className="grid grid-cols-1 gap-4">
        {apps.map((a) => (
          <div key={a.id} className="bg-white border rounded-2xl p-5">
            <div className="flex justify-between items-start">
              <div>
                <div className="font-semibold text-gray-900">
                  {a.name} {a.surname}
                </div>
                <div className="text-sm text-gray-600">
                  {a.city ?? "-"} • Başvuru:{" "}
                  {new Date(a.created_at).toLocaleDateString("tr-TR")}
                </div>
                <div className="text-xs mt-1 text-gray-500">
                  Görüntülendi: {a.viewed_at ? "Evet" : "Hayır"}
                </div>
              </div>

              <div className="flex gap-2">
                <button
                  onClick={() => downloadCV(a.id)}
                  className="px-3 py-2 rounded-xl border"
                >
                  CV indir
                </button>

                {a.status === "Pending" ? (
                  <>
                    <button
                      onClick={() => updateStatus(a.id, "Rejected")}
                      className="px-3 py-2 rounded-xl border"
                    >
                      Reddet
                    </button>
                    <button
                      onClick={() => updateStatus(a.id, "Accepted")}
                      className="px-3 py-2 rounded-xl bg-emerald-500 text-white"
                    >
                      Kabul et
                    </button>
                  </>
                ) : (
                  <span className="text-sm font-medium">
                    {a.status === "Accepted" ? "Kabul edildi" : "Reddedildi"}
                  </span>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
