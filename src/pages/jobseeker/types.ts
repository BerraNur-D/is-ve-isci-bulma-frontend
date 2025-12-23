export type Job = {
  id: number;
  title: string;
  work_model: string | null;
  employment_type: string | null;
  location: string | null;
  created_at: string;
  match_score?: number;
  company_name: string;
  logo_url?: string | null;
};

export type Application = {
  id: number;
  job_id: number;
  jobseeker_id: number;
  status: "Pending" | "Accepted" | "Rejected" | "Withdrawn";
  created_at: string;
  updated_at?: string | null;
  viewed_at?: string | null;
  rejection_reason?: string | null;

  // join'den gelenler
  title?: string;
  company_name?: string;
};

export type Offer = {
  id: number;
  job_id: number;
  jobseeker_id: number;
  description?: string | null;
  offered_salary?: number | null;
  status: "Pending" | "Accepted" | "Rejected" | "Withdrawn";
  created_at: string;
  updated_at?: string | null;
  expires_at?: string | null;

  // join'den gelenler (senin backend dönüyor)
  job_title?: string;
  company_name?: string;
};
