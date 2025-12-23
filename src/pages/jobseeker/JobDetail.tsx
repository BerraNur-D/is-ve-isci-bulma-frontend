import { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams, Link } from "react-router-dom";
import { api } from "../../lib/api";
import type { Application, Job } from "./types";

type JobDetailResponse = Job & {
  description: string;
  salary_min?: number | null;
  salary_max?: number | null;
  experience_level?: string | null;
  expires_at?: string | null;
  is_active?: boolean;
};

function formatMoney(v?: number | null) {
  if (v == null) return null;
  return new Intl.NumberFormat("tr-TR").format(v);
}

export default function JobDetail() {
  const { id } = useParams();
  const navigate = useNavigate();

  const jobId = Number(id);
  const [job, setJob] = useState<JobDetailResponse | null>(null);

  const [apps, setApps] = useState<Application[]>([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [error, setError] = useState("");

  // Bu ilana ait başvuru var mı?
  const myApplication = useMemo(() => {
    return apps.find((a) => a.job_id === jobId);
  }, [apps, jobId]);

  const applied =
    !!myApplication && myApplication.status !== "Withdrawn"; // withdraw ise "başvuru yokmuş gibi" davran

  const fetchAll = async () => {
    setLoading(true);
    setError("");

    try {
      const [jobRes, appsRes] = await Promise.all([
        api.get<JobDetailResponse>(`/jobs/${jobId}`),
        api.get<Application[]>(`/jobseeker/applications`),
      ]);

      setJob(jobRes.data);
      setApps(appsRes.data);
    } catch (e: any) {
      setError("İlan detayları yüklenemedi.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!id || Number.isNaN(jobId)) {
      navigate("/app/jobs");
      return;
    }
    fetchAll();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const handleApply = async () => {
    setActionLoading(true);
    setError("");
    try {
      await api.post(`/jobseeker/apply/${jobId}`);
      await fetchAll();
    } catch (e: any) {
      setError(
        e?.response?.data?.message ||
          "Başvuru yapılamadı. (Daha önce başvurduysan backend tarafında unique kontrolü gerekebilir.)"
      );
    } finally {
      setActionLoading(false);
    }
  };

  const handleWithdraw = async () => {
    if (!myApplication) return;
    setActionLoading(true);
    setError("");
    try {
      // DİKKAT: backend withdraw endpoint’i application id istiyor
      await api.put(`/jobseeker/application/withdraw/${myApplication.id}`);
      await fetchAll();
    } catch (e: any) {
      setError(e?.response?.data?.message || "Başvuru geri çekilemedi.");
    } finally {
      setActionLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto">
        <div className="h-8 w-56 bg-white border rounded-xl animate-pulse mb-4" />
        <div className="h-40 bg-white border rounded-2xl animate-pulse mb-4" />
        <div className="h-80 bg-white border rounded-2xl animate-pulse" />
      </div>
    );
  }

  if (!job) {
    return (
      <div className="max-w-4xl mx-auto bg-white border rounded-2xl p-8">
        <p className="text-gray-700">İlan bulunamadı veya yayından kaldırıldı.</p>
        <Link className="text-indigo-600 font-medium mt-3 inline-block" to="/app/jobs">
          ← İlanlara dön
        </Link>
      </div>
    );
  }

  const salaryText =
    job.salary_min || job.salary_max
      ? `${formatMoney(job.salary_min) ?? "?"} - ${formatMoney(job.salary_max) ?? "?"} ₺`
      : null;

  return (
    <div className="max-w-4xl mx-auto">
      {/* Üst bar */}
      <div className="flex items-center justify-between mb-4">
        <Link to="/app/jobs" className="text-sm text-gray-600 hover:text-indigo-600">
          ← İlanlara dön
        </Link>

        {/* Başvuru durumu mini badge */}
        {myApplication && myApplication.status !== "Withdrawn" && (
          <span
            className={`text-xs px-3 py-1 rounded-full border ${
              myApplication.status === "Accepted"
                ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                : myApplication.status === "Rejected"
                ? "bg-red-50 text-red-700 border-red-200"
                : "bg-indigo-50 text-indigo-700 border-indigo-200"
            }`}
          >
            Durum: {myApplication.status}
          </span>
        )}
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 rounded-2xl p-4 mb-4">
          {error}
        </div>
      )}

      {/* Başlık kartı */}
      <div className="bg-white border rounded-2xl p-6 shadow-sm">
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0">
            <h1 className="text-2xl font-bold text-gray-900">{job.title}</h1>
            <p className="text-gray-600 mt-1">
              {job.company_name} • {job.location ?? "Konum yok"}
            </p>

            <div className="mt-4 flex flex-wrap gap-2">
              {job.work_model && (
                <span className="text-xs px-2.5 py-1 rounded-full bg-gray-100 text-gray-700">
                  {job.work_model}
                </span>
              )}
              {job.employment_type && (
                <span className="text-xs px-2.5 py-1 rounded-full bg-gray-100 text-gray-700">
                  {job.employment_type}
                </span>
              )}
              {job.experience_level && (
                <span className="text-xs px-2.5 py-1 rounded-full bg-gray-100 text-gray-700">
                  Seviye: {job.experience_level}
                </span>
              )}
              {typeof job.match_score === "number" && (
                <span className="text-xs px-2.5 py-1 rounded-full bg-indigo-50 text-indigo-700">
                  Match: {job.match_score}
                </span>
              )}
              {salaryText && (
                <span className="text-xs px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700">
                  {salaryText}
                </span>
              )}
            </div>
          </div>

          {/* CTA alanı */}
          <div className="shrink-0 flex flex-col gap-2">
            {!applied ? (
              <button
                onClick={handleApply}
                disabled={actionLoading}
                className="h-11 px-5 rounded-xl bg-emerald-500 text-white font-medium disabled:opacity-60"
              >
                {actionLoading ? "İşleniyor…" : "Başvur"}
              </button>
            ) : (
              <button
                onClick={handleWithdraw}
                disabled={actionLoading}
                className="h-11 px-5 rounded-xl border bg-white text-gray-800 font-medium disabled:opacity-60"
              >
                {actionLoading ? "İşleniyor…" : "Geri çek"}
              </button>
            )}

            <button
              onClick={() => navigate(-1)}
              className="h-11 px-5 rounded-xl border bg-white text-gray-600"
            >
              Geri
            </button>
          </div>
        </div>
      </div>

      {/* Detaylar */}
      <div className="bg-white border rounded-2xl p-6 shadow-sm mt-4">
        <h2 className="text-lg font-semibold text-gray-900">İlan Detayları</h2>

        <div className="mt-3 text-gray-700 whitespace-pre-wrap leading-relaxed">
          {job.description}
        </div>

        <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-3 text-sm">
          <div className="rounded-xl border bg-gray-50 p-3">
            <div className="text-gray-500">Konum</div>
            <div className="font-medium text-gray-900">{job.location ?? "-"}</div>
          </div>
          <div className="rounded-xl border bg-gray-50 p-3">
            <div className="text-gray-500">Çalışma Modeli</div>
            <div className="font-medium text-gray-900">{job.work_model ?? "-"}</div>
          </div>
          <div className="rounded-xl border bg-gray-50 p-3">
            <div className="text-gray-500">İstihdam Türü</div>
            <div className="font-medium text-gray-900">{job.employment_type ?? "-"}</div>
          </div>
          <div className="rounded-xl border bg-gray-50 p-3">
            <div className="text-gray-500">Deneyim Seviyesi</div>
            <div className="font-medium text-gray-900">{job.experience_level ?? "-"}</div>
          </div>
        </div>

        {/* Başvuru durumu bölümü */}
        <div className="mt-6 rounded-2xl border p-4">
          <h3 className="font-semibold text-gray-900">Başvuru Durumun</h3>

          {!myApplication || myApplication.status === "Withdrawn" ? (
            <p className="text-gray-600 mt-1">
              Bu ilana henüz başvurmadın.
            </p>
          ) : (
            <p className="text-gray-600 mt-1">
              Durum: <span className="font-medium">{myApplication.status}</span>
              {myApplication.status === "Rejected" && (
                <span className="block text-xs text-gray-500 mt-1">
                  (Reddedilme sebebi / viewed_at gibi detayları “Başvurularım” ekranında göstereceğiz.)
                </span>
              )}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
