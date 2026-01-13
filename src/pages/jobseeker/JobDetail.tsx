import { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams, Link } from "react-router-dom";
import { api } from "../../lib/api";
import type { Application, Job } from "./types";
import { motion } from "framer-motion";

type JobSkill = {
  id: number;
  name: string;
  level: "Basic" | "Intermediate" | "Advanced" | null;
};

type JobDetailResponse = Job & {
  description: string;
  salary_min?: number | null;
  salary_max?: number | null;
  experience_level?: string | null;
  expires_at?: string | null;
  is_active?: boolean;
  job_skills?: JobSkill[];
};

function formatMoney(v?: number | null) {
  if (v == null) return null;
  return new Intl.NumberFormat("tr-TR").format(v);
}

function levelLabel(lvl: JobSkill["level"]) {
  if (!lvl) return null;
  if (lvl === "Basic") return "Temel";
  if (lvl === "Intermediate") return "Orta";
  return "İleri";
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

  const myApplication = useMemo(() => {
    return apps.find((a) => a.job_id === jobId);
  }, [apps, jobId]);

  const applied = !!myApplication && myApplication.status !== "Withdrawn";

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
    } catch {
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
  }, [id]);

  const handleApply = async () => {
    setActionLoading(true);
    setError("");
    try {
      await api.post(`/jobseeker/apply/${jobId}`);
      await fetchAll();
    } catch (e: any) {
      setError(e?.response?.data?.message || "Başvuru yapılamadı.");
    } finally {
      setActionLoading(false);
    }
  };

  const handleWithdraw = async () => {
    if (!myApplication) return;
    setActionLoading(true);
    setError("");
    try {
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
      <div className="max-w-4xl mx-auto px-4">
        <div className="h-8 w-56 bg-white/80 ring-1 ring-slate-200/70 rounded-2xl animate-pulse mb-4" />
        <div className="h-44 bg-white/80 ring-1 ring-slate-200/70 rounded-[1.5rem] animate-pulse mb-4" />
        <div className="h-80 bg-white/80 ring-1 ring-slate-200/70 rounded-[1.5rem] animate-pulse" />
      </div>
    );
  }

  if (!job) {
    return (
      <div className="max-w-4xl mx-auto px-4">
        <div className="rounded-[1.5rem] bg-white/85 ring-1 ring-slate-200/70 p-8 shadow-sm">
          <p className="text-slate-700">İlan bulunamadı veya yayından kaldırıldı.</p>
          <Link className="text-blue-600 font-semibold mt-3 inline-block" to="/app/jobs">
            ← İlanlara dön
          </Link>
        </div>
      </div>
    );
  }

  const salaryText =
    job.salary_min || job.salary_max
      ? `${formatMoney(job.salary_min) ?? "?"} - ${formatMoney(job.salary_max) ?? "?"} ₺`
      : null;

  const skills = Array.isArray(job.job_skills) ? job.job_skills : [];

  return (
    <div className="max-w-4xl mx-auto px-4">
      <div className="flex items-center justify-between mb-4">
        <Link to="/app/jobs" className="text-sm font-semibold text-slate-600 hover:text-blue-600 transition">
          ← İlanlara dön
        </Link>

        {myApplication && myApplication.status !== "Withdrawn" && (
          <span className={statusBadge(myApplication.status)}>
            Durum: {myApplication.status}
          </span>
        )}
      </div>

      {error && (
        <div className="rounded-[1.25rem] bg-rose-500/10 ring-1 ring-rose-500/15 text-rose-700 p-4 mb-4 font-semibold">
          {error}
        </div>
      )}

      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, ease: "easeOut" }}
        className="rounded-[1.75rem] bg-white/85 backdrop-blur ring-1 ring-slate-200/70 shadow-sm p-6"
      >
        <div className="flex items-start justify-between gap-5">
          <div className="min-w-0">
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900">
              {job.title}
            </h1>
            <p className="text-slate-600 mt-1">
              <span className="font-semibold text-slate-800">{job.company_name}</span> •{" "}
              {job.location ?? "Konum yok"}
            </p>

            <div className="mt-4 flex flex-wrap gap-2">
              {job.work_model && <Tag tone="slate">{job.work_model}</Tag>}
              {job.employment_type && <Tag tone="slate">{job.employment_type}</Tag>}
              {job.experience_level && <Tag tone="slate">Seviye: {job.experience_level}</Tag>}
              {typeof (job as any).match_score === "number" && (
                <Tag tone="blue">Match: {(job as any).match_score}</Tag>
              )}
              {salaryText && <Tag tone="green">{salaryText}</Tag>}
            </div>

            <div className="mt-6">
              <div className="text-sm font-extrabold text-slate-900 mb-2">
                Aranan Yetenekler
              </div>

              {skills.length === 0 ? (
                <div className="text-sm text-slate-500">
                  Bu ilan için yetenek belirtilmemiş.
                </div>
              ) : (
                <div className="flex flex-wrap gap-2">
                  {skills.map((s) => (
                    <span
                      key={s.id ?? s.name}
                      className="text-xs px-3 py-1 rounded-full bg-slate-50 ring-1 ring-slate-200/70 text-slate-700"
                    >
                      <span className="font-semibold">{s.name}</span>
                      {s.level ? (
                        <span className="text-slate-500"> • {levelLabel(s.level)}</span>
                      ) : null}
                    </span>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="shrink-0 w-[180px]">
            <div className="sticky top-20 flex flex-col gap-2">
              {!applied ? (
                <motion.button
                  whileHover={{ y: -1 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={handleApply}
                  disabled={actionLoading}
                  className="h-11 w-full rounded-2xl text-sm font-semibold text-white shadow-sm
                             bg-gradient-to-r from-blue-500 to-rose-500
                             hover:shadow-md disabled:opacity-60 disabled:cursor-not-allowed transition"
                >
                  {actionLoading ? "İşleniyor…" : "Başvur"}
                </motion.button>
              ) : (
                <motion.button
                  whileHover={{ y: -1 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={handleWithdraw}
                  disabled={actionLoading}
                  className="h-11 w-full rounded-2xl text-sm font-semibold
                             bg-white/80 ring-1 ring-slate-200/70 text-slate-800
                             hover:bg-white hover:ring-slate-300 disabled:opacity-60 transition"
                >
                  {actionLoading ? "İşleniyor…" : "Geri çek"}
                </motion.button>
              )}

              <button
                onClick={() => navigate(-1)}
                className="h-11 w-full rounded-2xl text-sm font-semibold
                           bg-white/80 ring-1 ring-slate-200/70 text-slate-700
                           hover:bg-white hover:ring-slate-300 transition"
              >
                Geri
              </button>
            </div>
          </div>
        </div>
      </motion.div>

      <div className="rounded-[1.75rem] bg-white/85 backdrop-blur ring-1 ring-slate-200/70 shadow-sm p-6 mt-4">
        <h2 className="text-lg font-extrabold text-slate-900">İlan Detayları</h2>

        <div className="mt-3 text-slate-700 whitespace-pre-wrap leading-relaxed">
          {job.description}
        </div>

        <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-3 text-sm">
          <InfoCard label="Konum" value={job.location ?? "-"} />
          <InfoCard label="Çalışma Modeli" value={job.work_model ?? "-"} />
          <InfoCard label="İstihdam Türü" value={job.employment_type ?? "-"} />
          <InfoCard label="Deneyim Seviyesi" value={job.experience_level ?? "-"} />
        </div>

        <div className="mt-6 rounded-[1.25rem] bg-slate-50/60 ring-1 ring-slate-200/70 p-4">
          <h3 className="font-extrabold text-slate-900">Başvuru Durumun</h3>

          {!myApplication || myApplication.status === "Withdrawn" ? (
            <p className="text-slate-600 mt-1">Bu ilana henüz başvurmadın.</p>
          ) : (
            <p className="text-slate-600 mt-1">
              Durum: <span className="font-semibold text-slate-900">{myApplication.status}</span>
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

function Tag({ children, tone }: { children: React.ReactNode; tone: "slate" | "blue" | "green" }) {
  const cls =
    tone === "blue"
      ? "bg-blue-500/10 text-blue-700 ring-blue-500/15"
      : tone === "green"
      ? "bg-green-500/10 text-green-700 ring-green-500/15"
      : "bg-slate-100/60 text-slate-700 ring-slate-200/70";

  return (
    <span className={`text-xs font-bold px-3 py-1 rounded-full ring-1 ${cls}`}>
      {children}
    </span>
  );
}

function InfoCard({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-[1.25rem] bg-white/70 ring-1 ring-slate-200/70 p-4">
      <div className="text-xs font-semibold text-slate-500">{label}</div>
      <div className="mt-1 font-extrabold text-slate-900">{value}</div>
    </div>
  );
}

function statusBadge(status: string) {
  if (status === "Accepted")
    return "text-xs px-3 py-1 rounded-full ring-1 bg-green-500/10 text-green-700 ring-green-500/15 font-bold";
  if (status === "Rejected")
    return "text-xs px-3 py-1 rounded-full ring-1 bg-rose-500/10 text-rose-700 ring-rose-500/15 font-bold";
  return "text-xs px-3 py-1 rounded-full ring-1 bg-blue-500/10 text-blue-700 ring-blue-500/15 font-bold";
}