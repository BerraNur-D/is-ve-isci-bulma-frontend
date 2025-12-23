import { Link } from "react-router-dom";
import type { Job } from "../types";

function timeAgo(iso: string) {
  const d = new Date(iso);
  const diffMs = Date.now() - d.getTime();
  const mins = Math.floor(diffMs / 60000);
  if (mins < 60) return `${mins} dk önce`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs} saat önce`;
  const days = Math.floor(hrs / 24);
  return `${days} gün önce`;
}

export default function JobCard({
  job,
  applied,
}: {
  job: Job;
  applied?: boolean;
}) {
  return (
    <Link
      to={`/app/jobs/${job.id}`}
      className="block bg-white border rounded-2xl p-5 shadow-sm hover:shadow transition"
    >
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <h3 className="text-lg font-semibold text-gray-900 truncate">
            {job.title}
          </h3>
          <p className="text-sm text-gray-600 mt-1 truncate">
            {job.company_name} • {job.location ?? "Konum belirtilmemiş"}
          </p>

          <div className="mt-3 flex flex-wrap gap-2">
            <span className="text-xs px-2.5 py-1 rounded-full bg-gray-100 text-gray-700">
              {job.work_model ?? "Work model yok"}
            </span>
            <span className="text-xs px-2.5 py-1 rounded-full bg-gray-100 text-gray-700">
              {job.employment_type ?? "İstihdam türü yok"}
            </span>

            {typeof job.match_score === "number" && (
              <span className="text-xs px-2.5 py-1 rounded-full bg-indigo-50 text-indigo-700">
                Match: {job.match_score}
              </span>
            )}

            {applied && (
              <span className="text-xs px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700">
                Başvuruldu
              </span>
            )}
          </div>
        </div>

        <div className="text-xs text-gray-500 whitespace-nowrap">
          {timeAgo(job.created_at)}
        </div>
      </div>
    </Link>
  );
}
