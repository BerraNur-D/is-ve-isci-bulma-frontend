import { useEffect, useState } from "react";
import { api } from "../../lib/api";
import { Link } from "react-router-dom";

type Job = {
  id: number;
  title: string;
  created_at: string;
  is_active: boolean;
};

export default function DashboardJobs() {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchJobs = async () => {
      const res = await api.get("/company/jobs"); // bu endpoint varsa
      setJobs(res.data);
      setLoading(false);
    };
    fetchJobs();
  }, []);

  if (loading) return <div>Yükleniyor…</div>;

  return (
    <div className="max-w-7xl mx-auto">
      <h1 className="text-2xl font-bold mb-6">İlanlarım</h1>

      <div className="grid grid-cols-1 gap-4">
        {jobs.map((j) => (
          <Link
            key={j.id}
            to={`/c/jobs/${j.id}/applications`}
            className="bg-white border rounded-2xl p-5 hover:shadow"
          >
            <div className="font-semibold text-gray-900">{j.title}</div>
            <div className="text-sm text-gray-600 mt-1">
              Oluşturulma: {new Date(j.created_at).toLocaleDateString("tr-TR")}
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
