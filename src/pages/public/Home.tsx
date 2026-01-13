import { Link, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { useEffect, useState } from "react";
import { api } from "../../lib/api";
import { useAuth } from "@app/providers/AuthProvider";

type Sector = { id: number; name: string };

type Job = {
  id: number;
  title: string;
  company_name: string;
  location: string | null;
  work_model: string | null;
  employment_type: string | null;
  created_at: string;
  match_score?: number | null;
};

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

function percentText(v?: number | null) {
  if (typeof v !== "number") return null;
  const clamped = Math.max(0, Math.min(100, Math.round(v)));
  return `%${clamped}`;
}

export default function Home() {
  const navigate = useNavigate();
  const { me } = useAuth();

  const [q, setQ] = useState("");
  const [city, setCity] = useState("");

  const [sectors, setSectors] = useState<Sector[]>([]);
  const [featuredJobs, setFeaturedJobs] = useState<Job[]>([]);
  const [loadingFeatured, setLoadingFeatured] = useState(true);

  const [authGateOpen, setAuthGateOpen] = useState(false);

  const fetchSectors = async () => {
    try {
      const res = await api.get<Sector[]>("/sectors");
      setSectors(res.data ?? []);
    } catch {
      setSectors([]);
    }
  };

  const fetchFeatured = async (over?: { search_term?: string; city?: string }) => {
  setLoadingFeatured(true);
  try {
    const res = await api.get("/jobs/search", {
      params: {
        page: 1,
        pageSize: 6,
        search_term: over?.search_term,
        city: over?.city,
      },
    });

    const data = res.data as any;
    const list: Job[] = Array.isArray(data) ? data : (data.jobs ?? []);
    setFeaturedJobs(list);
  } catch {
    setFeaturedJobs([]);
  } finally {
    setLoadingFeatured(false);
  }
};

  useEffect(() => {
    fetchSectors();
    fetchFeatured();
  }, []);

const onSearch = async (e: React.FormEvent) => {
  e.preventDefault();

  await fetchFeatured({
    search_term: q.trim() || undefined,
    city: city.trim() || undefined,
  });
};


  const onClickJobs = (e: React.MouseEvent) => {
    if (!me) {
      e.preventDefault();
      setAuthGateOpen(true);
      return;
    }
    navigate("/app/jobs");
  };

  const onClickPostJob = (e: React.MouseEvent) => {
    if (!me) {
      e.preventDefault();
      setAuthGateOpen(true);
      return;
    }
    navigate("/c/jobs/new");
  };

  return (
    <div className="bg-slate-50">
      <AnimatePresence>
        {authGateOpen && (
          <motion.div
            className="fixed inset-0 z-50 flex items-center justify-center px-4"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <div
              className="absolute inset-0 bg-black/40"
              onClick={() => setAuthGateOpen(false)}
            />

            <motion.div
              initial={{ opacity: 0, y: 14, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 14, scale: 0.98 }}
              className="relative w-full max-w-md rounded-[1.5rem] bg-white ring-1 ring-slate-200/70 shadow-xl p-6"
            >
              <div className="text-lg font-extrabold text-slate-900">
                Devam etmek için giriş yapmalısın
              </div>
              <p className="mt-2 text-sm text-slate-600">
                İlanları görmek / ilan vermek için giriş yap veya kayıt ol.
              </p>

              <div className="mt-5 flex gap-2 justify-end">
                <button
                  onClick={() => setAuthGateOpen(false)}
                  className="h-10 px-4 rounded-2xl bg-white ring-1 ring-slate-200/70
                             hover:bg-slate-50 text-sm font-semibold text-slate-700"
                >
                  Kapat
                </button>

                <Link
                  to="/login"
                  className="h-10 px-4 inline-flex items-center justify-center rounded-2xl
                             bg-slate-900 text-white text-sm font-semibold"
                >
                  Giriş Yap
                </Link>

                <Link
                  to="/register"
                  className="h-10 px-4 inline-flex items-center justify-center rounded-2xl
                             bg-indigo-600 text-white text-sm font-semibold"
                >
                  Kayıt Ol
                </Link>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <section className="relative overflow-hidden">
        <div className="absolute inset-0">
          <div className="absolute -top-24 -left-24 h-72 w-72 rounded-full bg-blue-500/15 blur-3xl" />
          <div className="absolute top-24 -right-24 h-72 w-72 rounded-full bg-rose-500/15 blur-3xl" />
          <div className="absolute bottom-0 left-1/3 h-72 w-72 rounded-full bg-green-500/10 blur-3xl" />
        </div>

        <div className="relative max-w-7xl mx-auto px-4 pt-14 pb-10">
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: "easeOut" }}
            className="grid gap-10 lg:grid-cols-2 lg:items-center"
          >

            <div>
              <h1 className="mt-4 text-4xl sm:text-5xl font-extrabold tracking-tight text-slate-900">
                Doğru işi, doğru insanla{" "}
                <span className="bg-gradient-to-r from-blue-600 to-rose-500 bg-clip-text text-transparent">
                  hızla buluştur
                </span>
                .
              </h1>

              <p className="mt-4 text-base sm:text-lg text-slate-600 leading-relaxed">
                İş Meydanı; ilan aramayı, başvurmayı ve teklif süreçlerini sadeleştirir.
              </p>

              <form onSubmit={onSearch} className="mt-6">
                <div className="rounded-3xl bg-white/80 backdrop-blur ring-1 ring-slate-200/70 shadow-sm p-2">
                  <div className="grid gap-2 sm:grid-cols-[1.5fr_1fr_auto] sm:items-center">
                    <div className="px-2">
                      <label className="text-xs font-semibold text-slate-500">Pozisyon / Anahtar kelime</label>
                      <input
                        value={q}
                        onChange={(e) => setQ(e.target.value)}
                        placeholder="Örn: Frontend, Garson, Depo..."
                        className="mt-1 w-full bg-transparent outline-none text-sm text-slate-900 placeholder:text-slate-400"
                      />
                    </div>

                    <div className="px-2">
                      <label className="text-xs font-semibold text-slate-500">Şehir</label>
                      <input
                        value={city}
                        onChange={(e) => setCity(e.target.value)}
                        placeholder="Örn: İstanbul"
                        className="mt-1 w-full bg-transparent outline-none text-sm text-slate-900 placeholder:text-slate-400"
                      />
                    </div>

                    <motion.button
                      whileHover={{ y: -1 }}
                      whileTap={{ scale: 0.98 }}
                      className="rounded-2xl px-5 py-3 text-sm font-semibold text-white shadow-sm
                                 bg-gradient-to-r from-blue-500 to-rose-500
                                 hover:shadow-md transition"
                      type="submit"
                    >
                      İlan Ara
                    </motion.button>
                  </div>
                </div>
              </form>

              <div className="mt-6 flex flex-wrap items-center gap-3">
                <button
                  onClick={onClickJobs}
                  className="inline-flex items-center justify-center rounded-2xl px-5 py-3 text-sm font-semibold
                             text-slate-900 bg-white/80 ring-1 ring-slate-200/70
                             hover:bg-white hover:shadow-sm transition"
                >
                  İlanları Gör
                </button>

                <button
                  onClick={onClickPostJob}
                  className="inline-flex items-center justify-center rounded-2xl px-5 py-3 text-sm font-semibold text-white
                             bg-gradient-to-r from-rose-500 to-blue-500 shadow-sm
                             hover:shadow-md hover:-translate-y-0.5 transition"
                >
                  İlan Ver
                </button>
              </div>
            </div>

            <div className="relative">
              <div className="grid gap-4">
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.15, duration: 0.4 }}
                  className="rounded-3xl bg-white/80 ring-1 ring-slate-200/70 p-5 shadow-sm"
                >
                  <div className="flex items-center justify-between">
                    <div className="text-sm font-bold text-slate-900">Öne çıkanlar</div>
                    <span className="rounded-full bg-green-500/10 px-3 py-1 text-xs font-semibold text-green-600 ring-1 ring-green-500/15">
                      aktif
                    </span>
                  </div>

                  <div className="mt-4 grid gap-3">
                    {loadingFeatured ? (
                      <>
                        <div className="h-16 rounded-2xl bg-white ring-1 ring-slate-200/70 animate-pulse" />
                        <div className="h-16 rounded-2xl bg-white ring-1 ring-slate-200/70 animate-pulse" />
                        <div className="h-16 rounded-2xl bg-white ring-1 ring-slate-200/70 animate-pulse" />
                      </>
                    ) : featuredJobs.length === 0 ? (
                      <div className="text-sm text-slate-600">Şu an öne çıkan ilan bulunamadı.</div>
                    ) : (
                      featuredJobs.slice(0, 3).map((j) => {
                        const p = percentText(j.match_score);
                        return (
                          <Link
                            key={j.id}
                            to={`/app/jobs/${j.id}`}
                            className="group rounded-2xl bg-white ring-1 ring-slate-200/70 p-4
                                       hover:shadow-sm hover:-translate-y-0.5 transition"
                          >
                            <div className="flex items-start justify-between gap-3">
                              <div className="min-w-0">
                                <div className="font-semibold text-slate-900 group-hover:text-blue-600 transition truncate">
                                  {j.title}
                                </div>
                                <div className="text-xs text-slate-500 mt-1 truncate">
                                  {j.company_name} • {j.location ?? "Şehir yok"} • {timeAgoTR(j.created_at)}
                                </div>

                                <div className="mt-2 flex flex-wrap gap-2">
                                  {j.work_model && (
                                    <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-600">
                                      {j.work_model}
                                    </span>
                                  )}
                                  {j.employment_type && (
                                    <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-600">
                                      {j.employment_type}
                                    </span>
                                  )}
                                </div>
                              </div>

                              {p && (
                                <span className="shrink-0 rounded-full bg-indigo-50 px-3 py-1 text-xs font-extrabold text-indigo-700 ring-1 ring-indigo-200">
                                  Match {p}
                                </span>
                              )}
                            </div>
                          </Link>
                        );
                      })
                    )}
                  </div>
                </motion.div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 py-10">
        <div>
          <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900">Kategoriler</h2>
          <p className="mt-1 text-sm text-slate-600">Sektörlere göre ilanlara göz at.</p>
        </div>

        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {sectors.length === 0 ? (
            <>
              <div className="h-28 rounded-3xl bg-white ring-1 ring-slate-200/70 animate-pulse" />
              <div className="h-28 rounded-3xl bg-white ring-1 ring-slate-200/70 animate-pulse" />
              <div className="h-28 rounded-3xl bg-white ring-1 ring-slate-200/70 animate-pulse" />
            </>
          ) : (
            sectors.slice(0, 6).map((s) => (
              <motion.div
                key={s.id}
                whileHover={{ y: -3 }}
                transition={{ duration: 0.15 }}
                className="rounded-3xl bg-white ring-1 ring-slate-200/70 p-5 shadow-sm"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="text-base font-bold text-slate-900">{s.name}</div>
                    <div className="mt-1 text-sm text-slate-600">Bu sektördeki ilanları keşfet.</div>
                  </div>
                  <span className="rounded-full bg-blue-500/10 px-3 py-1 text-xs font-semibold text-blue-600 ring-1 ring-blue-500/15">
                    Sektör
                  </span>
                </div>

                <div className="mt-4">
                  <Link
                    to={`/app/jobs?sector_id=${s.id}`}
                    className="inline-flex items-center justify-center rounded-2xl px-4 py-2 text-sm font-semibold
                               text-slate-900 bg-slate-50 ring-1 ring-slate-200/70
                               hover:bg-white hover:shadow-sm transition"
                  >
                    İlanları Gör
                  </Link>
                </div>
              </motion.div>
            ))
          )}
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 pb-14">
        <div className="rounded-[2rem] bg-white/80 ring-1 ring-slate-200/70 shadow-sm p-8 sm:p-10">
          <h3 className="text-xl sm:text-2xl font-extrabold text-slate-900">Nasıl çalışır?</h3>
          <p className="mt-2 text-sm text-slate-600">3 adımda sade süreç.</p>

          <div className="mt-8 grid gap-4 sm:grid-cols-3">
            <Step no="01" title="Profilini tamamla" desc="Deneyim, yetenek ve tercihlerini ekle." tone="blue" />
            <Step no="02" title="Eşleş ve başvur" desc="Net filtrelerle doğru ilanlara ulaş." tone="rose" />
            <Step no="03" title="Teklif/başvuru takibi" desc="Bildirimlerle süreci kaçırma." tone="green" />
          </div>
        </div>
      </section>
    </div>
  );
}

function Step({
  no,
  title,
  desc,
  tone,
}: {
  no: string;
  title: string;
  desc: string;
  tone: "blue" | "rose" | "green";
}) {
  const toneClasses =
    tone === "blue"
      ? "bg-blue-500/10 text-blue-600 ring-blue-500/15"
      : tone === "rose"
      ? "bg-rose-500/10 text-rose-600 ring-rose-500/15"
      : "bg-green-500/10 text-green-600 ring-green-500/15";

  return (
    <motion.div whileHover={{ y: -3 }} transition={{ duration: 0.15 }} className="rounded-3xl bg-white ring-1 ring-slate-200/70 p-5">
      <span className={`inline-flex rounded-full px-3 py-1 text-xs font-extrabold ring-1 ${toneClasses}`}>{no}</span>
      <div className="mt-3 text-base font-bold text-slate-900">{title}</div>
      <div className="mt-1 text-sm text-slate-600">{desc}</div>
    </motion.div>
  );
}