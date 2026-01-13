import React, { useEffect, useMemo, useState } from "react";
import { api } from "../../lib/api";
import { motion } from "framer-motion";

type Education = {
  id: number;
  school: string;
  degree: string;
  department: string;
  gpa?: string | null;
  start_date?: string | null;
  end_date?: string | null;
};

type Experience = {
  id: number;
  company: string;
  position: string;
  description?: string | null;
  work_model?: string | null;
  start_date?: string | null;
  end_date?: string | null;
};

type SkillLevel = "Basic" | "Intermediate" | "Advanced";
type Skill = {
  id: number;
  name: string;
  level?: SkillLevel | null;
  certificate?: string | null; 
};

type ProfileRes = {
  name?: string | null;
  surname?: string | null;
  phone?: string | null;
  city?: string | null;
  bdate?: string | null;
  about?: string | null;
  cv_url?: string | null;
  photo_url?: string | null;
};

type Flash = { type: "success" | "error" | "info"; text: string } | null;

export default function JobseekerProfile() {
  const [saving, setSaving] = useState(false);
  const [flash, setFlash] = useState<Flash>(null);
  const [loading, setLoading] = useState(true);

  const [form, setForm] = useState({
    name: "",
    surname: "",
    phone: "",
    city: "",
    bdate: "",
    about: "",
    photo_url: "",
  });

  const [cvUrl, setCvUrl] = useState<string>("");

  const API_BASE = "http://localhost:3000";
  const makeHref = (p?: string | null) =>
    p ? (p.startsWith("http") ? p : `${API_BASE}${p}`) : "";
  const cvHref = makeHref(cvUrl);

  const [educations, setEducations] = useState<Education[]>([]);
  const [experiences, setExperiences] = useState<Experience[]>([]);
  const [skills, setSkills] = useState<Skill[]>([]);

  const [skillName, setSkillName] = useState("");
  const [skillLevel, setSkillLevel] = useState<SkillLevel | "">("");

  const emptyEdu = useMemo(
    () => ({
      school: "",
      degree: "",
      department: "",
      gpa: "",
      start_date: "",
      end_date: "",
    }),
    []
  );
  const [eduDraft, setEduDraft] = useState<any>(emptyEdu);
  const [editingEduId, setEditingEduId] = useState<number | null>(null);

  const emptyExp = useMemo(
    () => ({
      company: "",
      position: "",
      description: "",
      work_model: "",
      start_date: "",
      end_date: "",
    }),
    []
  );
  const [expDraft, setExpDraft] = useState<any>(emptyExp);
  const [editingExpId, setEditingExpId] = useState<number | null>(null);

  const loadProfileOnly = async () => {
    const pRes = await api.get<ProfileRes>("/jobseeker/profile");
    const p = pRes.data;

    setForm({
      name: p.name ?? "",
      surname: p.surname ?? "",
      phone: p.phone ?? "",
      city: p.city ?? "",
      bdate: p.bdate ? p.bdate.substring(0, 10) : "",
      about: p.about ?? "",
      photo_url: p.photo_url ?? "",
    });

    setCvUrl(p.cv_url ?? "");
  };

  const loadEducation = async () => {
    const res = await api.get("/jobseeker/education");
    setEducations(res.data);
  };

  const loadExperience = async () => {
    const res = await api.get("/jobseeker/experience");
    setExperiences(res.data);
  };

  const loadSkills = async () => {
    const res = await api.get("/jobseeker/skills");
    setSkills(res.data);
  };

  useEffect(() => {
    const loadAll = async () => {
      setLoading(true);
      setFlash(null);
      try {
        await Promise.all([loadProfileOnly(), loadEducation(), loadExperience(), loadSkills()]);
      } catch (err) {
        console.error("Profil yüklenemedi", err);
        setFlash({ type: "error", text: "Profil verileri yüklenemedi." });
      } finally {
        setLoading(false);
      }
    };
    loadAll();
  }, []);

  const saveProfile = async () => {
    setSaving(true);
    setFlash(null);
    try {
      await api.put("/jobseeker/profile", {
        ...form,
        bdate: form.bdate?.trim() ? form.bdate : null,
        photo_url: form.photo_url?.trim() ? form.photo_url : null,
      });

      setFlash({ type: "success", text: "Profil güncellendi." });
      await loadProfileOnly();
    } catch (e: any) {
      setFlash({
        type: "error",
        text:
          e?.response?.data?.message ||
          e?.response?.data?.error ||
          "Profil güncellenemedi.",
      });
    } finally {
      setSaving(false);
    }
  };

  const uploadCv = async (file: File) => {
    const fd = new FormData();
    fd.append("cv", file);

    setFlash(null);
    try {
      const res = await api.post("/jobseeker/upload-cv", fd, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      if (res?.data?.url) setCvUrl(res.data.url);
      setFlash({ type: "success", text: "CV yüklendi." });
    } catch (e: any) {
      setFlash({
        type: "error",
        text:
          e?.response?.data?.message ||
          e?.response?.data?.error ||
          "CV yüklenemedi.",
      });
    }
  };

  const addSkill = async () => {
    if (!skillName.trim()) {
      setFlash({ type: "info", text: "Yetenek adı boş olamaz." });
      return;
    }
    setFlash(null);
    try {
      await api.post("/jobseeker/skills", {
        skill_name: skillName.trim(),
        level: skillLevel || null,
      });
      setSkillName("");
      setSkillLevel("");
      await loadSkills();
      setFlash({ type: "success", text: "Yetenek eklendi." });
    } catch (e: any) {
      setFlash({
        type: "error",
        text:
          e?.response?.data?.message ||
          e?.response?.data?.error ||
          "Yetenek eklenemedi.",
      });
    }
  };

  const removeSkill = async (skillId: number) => {
    setFlash(null);
    try {
      await api.delete(`/jobseeker/skills/${skillId}`);
      setSkills((prev) => prev.filter((s) => s.id !== skillId));
      setFlash({ type: "success", text: "Yetenek silindi." });
    } catch (e: any) {
      setFlash({
        type: "error",
        text:
          e?.response?.data?.message ||
          e?.response?.data?.error ||
          "Yetenek silinemedi.",
      });
    }
  };

  const uploadCertificate = async (skillId: number, file: File) => {
    const fd = new FormData();
    fd.append("certificate", file);

    setFlash(null);
    try {
      await api.post(`/jobseeker/skills/${skillId}/upload-certificate`, fd, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      await loadSkills();
      setFlash({ type: "success", text: "Sertifika yüklendi." });
    } catch (e: any) {
      setFlash({
        type: "error",
        text:
          e?.response?.data?.message ||
          e?.response?.data?.error ||
          "Sertifika yüklenemedi.",
      });
    }
  };

  const saveEducation = async () => {
    setFlash(null);
    try {
      if (editingEduId) {
        await api.put(`/jobseeker/education/${editingEduId}`, eduDraft);
        setFlash({ type: "success", text: "Eğitim güncellendi." });
      } else {
        await api.post("/jobseeker/education", eduDraft);
        setFlash({ type: "success", text: "Eğitim eklendi." });
      }
      setEduDraft(emptyEdu);
      setEditingEduId(null);
      await loadEducation();
    } catch (e: any) {
      setFlash({
        type: "error",
        text:
          e?.response?.data?.message ||
          e?.response?.data?.error ||
          "Eğitim kaydedilemedi.",
      });
    }
  };

  const editEducation = (e: Education) => {
    setEditingEduId(e.id);
    setEduDraft({
      school: e.school ?? "",
      degree: e.degree ?? "",
      department: e.department ?? "",
      gpa: e.gpa ?? "",
      start_date: e.start_date ? e.start_date.substring(0, 10) : "",
      end_date: e.end_date ? e.end_date.substring(0, 10) : "",
    });
  };

  const cancelEditEducation = () => {
    setEditingEduId(null);
    setEduDraft(emptyEdu);
  };

  const deleteEducation = async (id: number) => {
    setFlash(null);
    try {
      await api.delete(`/jobseeker/education/${id}`);
      setEducations((prev) => prev.filter((x) => x.id !== id));
      setFlash({ type: "success", text: "Eğitim silindi." });
    } catch (e: any) {
      setFlash({
        type: "error",
        text:
          e?.response?.data?.message ||
          e?.response?.data?.error ||
          "Eğitim silinemedi.",
      });
    }
  };

  const saveExperience = async () => {
    setFlash(null);
    try {
      if (editingExpId) {
        await api.put(`/jobseeker/experience/${editingExpId}`, expDraft);
        setFlash({ type: "success", text: "Deneyim güncellendi." });
      } else {
        await api.post("/jobseeker/experience", expDraft);
        setFlash({ type: "success", text: "Deneyim eklendi." });
      }
      setExpDraft(emptyExp);
      setEditingExpId(null);
      await loadExperience();
    } catch (e: any) {
      setFlash({
        type: "error",
        text:
          e?.response?.data?.message ||
          e?.response?.data?.error ||
          "Deneyim kaydedilemedi.",
      });
    }
  };

  const editExperience = (x: Experience) => {
    setEditingExpId(x.id);
    setExpDraft({
      company: x.company ?? "",
      position: x.position ?? "",
      description: x.description ?? "",
      work_model: x.work_model ?? "",
      start_date: x.start_date ? x.start_date.substring(0, 10) : "",
      end_date: x.end_date ? x.end_date.substring(0, 10) : "",
    });
  };

  const cancelEditExperience = () => {
    setEditingExpId(null);
    setExpDraft(emptyExp);
  };

  const deleteExperience = async (id: number) => {
    setFlash(null);
    try {
      await api.delete(`/jobseeker/experience/${id}`);
      setExperiences((prev) => prev.filter((x) => x.id !== id));
      setFlash({ type: "success", text: "Deneyim silindi." });
    } catch (e: any) {
      setFlash({
        type: "error",
        text:
          e?.response?.data?.message ||
          e?.response?.data?.error ||
          "Deneyim silinemedi.",
      });
    }
  };

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto px-4">
        <div className="h-8 w-44 bg-white/80 ring-1 ring-slate-200/70 rounded-2xl animate-pulse mt-6" />
        <div className="h-36 bg-white/80 ring-1 ring-slate-200/70 rounded-[1.75rem] animate-pulse mt-4" />
        <div className="h-52 bg-white/80 ring-1 ring-slate-200/70 rounded-[1.75rem] animate-pulse mt-4" />
      </div>
    );
  }

  const fullName = `${form.name} ${form.surname}`.trim() || "Profil";

  return (
    <div className="max-w-4xl mx-auto px-4 pb-10">
      <div className="pt-6">
        <h1 className="mt-3 text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900">
          Profilim
        </h1>
      </div>

      {flash && (
        <div className="mt-4">
          <FlashBanner flash={flash} />
        </div>
      )}

      <div className="mt-5 rounded-[1.75rem] bg-white/85 backdrop-blur ring-1 ring-slate-200/70 shadow-sm p-6">
        <div className="flex flex-col sm:flex-row sm:items-center gap-4 justify-between">
          <div className="flex items-center gap-4">
            {form.photo_url ? (
              <img
                src={makeHref(form.photo_url)}
                alt="Profil"
                className="h-16 w-16 rounded-2xl object-cover ring-1 ring-slate-200/70"
              />
            ) : (
              <div className="h-16 w-16 rounded-2xl bg-slate-100/70 ring-1 ring-slate-200/70 flex items-center justify-center text-xs font-bold text-slate-500">
                FOTO
              </div>
            )}

            <div className="min-w-0">
              <div className="text-lg font-extrabold text-slate-900 truncate">
                {fullName}
              </div>
              <div className="text-sm text-slate-600">
                {form.city || "Şehir yok"} • {form.phone || "Telefon yok"}
              </div>
              {cvUrl ? (
                <a
                  href={cvHref}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 text-sm font-semibold text-blue-600 hover:text-blue-700 transition mt-2"
                >
                  CV’yi görüntüle →
                </a>
              ) : (
                <div className="text-xs text-slate-500 mt-2">CV yüklenmemiş</div>
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <label className="inline-flex items-center gap-2 h-10 px-4 rounded-2xl bg-white/80 ring-1 ring-slate-200/70 hover:bg-white transition cursor-pointer">
              <span className="text-sm font-semibold text-slate-700">CV Yükle</span>
              <input
                type="file"
                className="hidden"
                accept="application/pdf"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) uploadCv(f);
                }}
              />
            </label>

            <motion.button
              whileHover={{ y: -1 }}
              whileTap={{ scale: 0.98 }}
              onClick={saveProfile}
              disabled={saving}
              className="h-10 px-4 rounded-2xl text-sm font-semibold text-white shadow-sm
                         bg-gradient-to-r from-blue-500 to-rose-500
                         hover:shadow-md disabled:opacity-60 disabled:cursor-not-allowed transition"
            >
              {saving ? "Kaydediliyor…" : "Kaydet"}
            </motion.button>
          </div>
        </div>
      </div>

      <Section title="Temel Bilgiler" subtitle="İletişim ve kişisel alanları güncelle.">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <Field
            label="Ad"
            value={form.name}
            onChange={(v) => setForm((s) => ({ ...s, name: v }))}
            placeholder="Ad"
          />
          <Field
            label="Soyad"
            value={form.surname}
            onChange={(v) => setForm((s) => ({ ...s, surname: v }))}
            placeholder="Soyad"
          />
          <Field
            label="Telefon"
            value={form.phone}
            onChange={(v) => setForm((s) => ({ ...s, phone: v }))}
            placeholder="05xx..."
          />
          <Field
            label="Şehir"
            value={form.city}
            onChange={(v) => setForm((s) => ({ ...s, city: v }))}
            placeholder="İstanbul"
          />
          <DateField
            label="Doğum tarihi"
            value={form.bdate}
            onChange={(v) => setForm((s) => ({ ...s, bdate: v }))}
          />

          <div className="md:col-span-2">
            <label className="text-xs font-semibold text-slate-500">Fotoğraf URL</label>
            <input
              className="mt-1 w-full h-11 rounded-2xl bg-white ring-1 ring-slate-200/70 px-4 text-sm
                         outline-none focus:ring-2 focus:ring-blue-500/40 transition"
              placeholder="https://..."
              value={form.photo_url}
              onChange={(e) => setForm((s) => ({ ...s, photo_url: e.target.value }))}
            />
          </div>

          <div className="md:col-span-2">
            <label className="text-xs font-semibold text-slate-500">Hakkında</label>
            <textarea
              className="mt-1 w-full rounded-2xl bg-white ring-1 ring-slate-200/70 p-4 text-sm
                         outline-none focus:ring-2 focus:ring-blue-500/40 transition min-h-[120px]"
              placeholder="Kısaca kendinden bahset…"
              value={form.about}
              onChange={(e) => setForm((s) => ({ ...s, about: e.target.value }))}
            />
          </div>
        </div>
      </Section>

      <Section title="Eğitim" subtitle="Okul / bölüm / derece bilgilerini ekle.">
        <EditorCard
          title={editingEduId ? "Eğitimi güncelle" : "Yeni eğitim ekle"}
          tone="blue"
        >
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <Field
              label="Okul"
              value={eduDraft.school}
              onChange={(v) => setEduDraft((s: any) => ({ ...s, school: v }))}
              placeholder="Üniversite / okul"
            />
            <Field
              label="Bölüm"
              value={eduDraft.department}
              onChange={(v) => setEduDraft((s: any) => ({ ...s, department: v }))}
              placeholder="Bölüm"
            />
            <Field
              label="Derece"
              value={eduDraft.degree}
              onChange={(v) => setEduDraft((s: any) => ({ ...s, degree: v }))}
              placeholder="Lisans / YL / ..."
            />
            <Field
              label="GPA (ops.)"
              value={eduDraft.gpa ?? ""}
              onChange={(v) => setEduDraft((s: any) => ({ ...s, gpa: v }))}
              placeholder="3.25"
            />
            <DateField
              label="Başlangıç"
              value={eduDraft.start_date ?? ""}
              onChange={(v) => setEduDraft((s: any) => ({ ...s, start_date: v }))}
            />
            <DateField
              label="Bitiş"
              value={eduDraft.end_date ?? ""}
              onChange={(v) => setEduDraft((s: any) => ({ ...s, end_date: v }))}
            />
          </div>

          <div className="mt-4 flex gap-2 justify-end">
            {editingEduId && (
              <button
                type="button"
                onClick={cancelEditEducation}
                className="h-10 px-4 rounded-2xl bg-white/80 ring-1 ring-slate-200/70
                           hover:bg-white hover:ring-slate-300 transition text-sm font-semibold text-slate-700"
              >
                İptal
              </button>
            )}
            <motion.button
              whileHover={{ y: -1 }}
              whileTap={{ scale: 0.98 }}
              type="button"
              onClick={saveEducation}
              className="h-10 px-4 rounded-2xl text-sm font-semibold text-white shadow-sm
                         bg-gradient-to-r from-blue-500 to-rose-500 hover:shadow-md transition"
            >
              {editingEduId ? "Güncelle" : "Ekle"}
            </motion.button>
          </div>
        </EditorCard>

        {educations.length === 0 ? (
          <Empty text="Eğitim bilgisi eklenmemiş." />
        ) : (
          <div className="space-y-3">
            {educations.map((e) => (
              <ItemCard key={e.id}>
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="font-extrabold text-slate-900">
                      {e.school} <span className="text-slate-400">•</span> {e.department}
                    </div>
                    <div className="text-sm text-slate-600 mt-1">
                      {e.degree} • {formatRange(e.start_date, e.end_date)}
                    </div>
                    {e.gpa && (
                      <div className="text-sm text-slate-700 mt-2">
                        <span className="font-semibold">GPA:</span> {e.gpa}
                      </div>
                    )}
                  </div>

                  <div className="flex gap-2 shrink-0">
                    <SmallAction onClick={() => editEducation(e)} tone="slate">
                      Düzenle
                    </SmallAction>
                    <SmallAction onClick={() => deleteEducation(e.id)} tone="danger">
                      Sil
                    </SmallAction>
                  </div>
                </div>
              </ItemCard>
            ))}
          </div>
        )}
      </Section>

      <Section title="Deneyim" subtitle="Deneyimlerini ekle.">
        <EditorCard
          title={editingExpId ? "Deneyimi güncelle" : "Yeni deneyim ekle"}
          tone="green"
        >
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <Field
              label="Şirket"
              value={expDraft.company}
              onChange={(v) => setExpDraft((s: any) => ({ ...s, company: v }))}
              placeholder="Şirket"
            />
            <Field
              label="Pozisyon"
              value={expDraft.position}
              onChange={(v) => setExpDraft((s: any) => ({ ...s, position: v }))}
              placeholder="Pozisyon"
            />
            <Field
              label="Çalışma modeli"
              value={expDraft.work_model ?? ""}
              onChange={(v) => setExpDraft((s: any) => ({ ...s, work_model: v }))}
              placeholder="Remote / Hybrid / On-site"
            />
            <div className="grid grid-cols-2 gap-3">
              <DateField
                label="Başlangıç"
                value={expDraft.start_date ?? ""}
                onChange={(v) => setExpDraft((s: any) => ({ ...s, start_date: v }))}
              />
              <DateField
                label="Bitiş"
                value={expDraft.end_date ?? ""}
                onChange={(v) => setExpDraft((s: any) => ({ ...s, end_date: v }))}
              />
            </div>

            <div className="md:col-span-2">
              <label className="text-xs font-semibold text-slate-500">Açıklama (ops.)</label>
              <textarea
                className="mt-1 w-full rounded-2xl bg-white ring-1 ring-slate-200/70 p-4 text-sm
                           outline-none focus:ring-2 focus:ring-blue-500/40 transition min-h-[90px]"
                placeholder="Ne yaptın, ne geliştirdin, hangi çıktılar?"
                value={expDraft.description ?? ""}
                onChange={(e) => setExpDraft((s: any) => ({ ...s, description: e.target.value }))}
              />
            </div>
          </div>

          <div className="mt-4 flex gap-2 justify-end">
            {editingExpId && (
              <button
                type="button"
                onClick={cancelEditExperience}
                className="h-10 px-4 rounded-2xl bg-white/80 ring-1 ring-slate-200/70
                           hover:bg-white hover:ring-slate-300 transition text-sm font-semibold text-slate-700"
              >
                İptal
              </button>
            )}
            <motion.button
              whileHover={{ y: -1 }}
              whileTap={{ scale: 0.98 }}
              type="button"
              onClick={saveExperience}
              className="h-10 px-4 rounded-2xl text-sm font-semibold text-white shadow-sm
                         bg-gradient-to-r from-blue-500 to-rose-500 hover:shadow-md transition"
            >
              {editingExpId ? "Güncelle" : "Ekle"}
            </motion.button>
          </div>
        </EditorCard>

        {experiences.length === 0 ? (
          <Empty text="Deneyim bilgisi eklenmemiş." />
        ) : (
          <div className="space-y-3">
            {experiences.map((x) => (
              <ItemCard key={x.id}>
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="font-extrabold text-slate-900">
                      {x.position} <span className="text-slate-400">@</span> {x.company}
                    </div>
                    <div className="text-sm text-slate-600 mt-1">
                      {formatRange(x.start_date, x.end_date)}
                      {x.work_model ? (
                        <span className="ml-2 inline-flex items-center px-2.5 py-1 rounded-full text-xs font-bold
                                         bg-slate-100/60 text-slate-700 ring-1 ring-slate-200/70">
                          {x.work_model}
                        </span>
                      ) : null}
                    </div>
                    {x.description && (
                      <div className="text-sm text-slate-700 mt-2 whitespace-pre-wrap">
                        {x.description}
                      </div>
                    )}
                  </div>

                  <div className="flex gap-2 shrink-0">
                    <SmallAction onClick={() => editExperience(x)} tone="slate">
                      Düzenle
                    </SmallAction>
                    <SmallAction onClick={() => deleteExperience(x.id)} tone="danger">
                      Sil
                    </SmallAction>
                  </div>
                </div>
              </ItemCard>
            ))}
          </div>
        )}
      </Section>

      <Section title="Yetenekler" subtitle="Yetenek + seviye + sertifika ekle.">
        <div className="rounded-[1.25rem] bg-slate-50/60 ring-1 ring-slate-200/70 p-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
            <div>
              <label className="text-xs font-semibold text-slate-500">Yetenek</label>
              <input
                className="mt-1 w-full h-11 rounded-2xl bg-white ring-1 ring-slate-200/70 px-4 text-sm
                           outline-none focus:ring-2 focus:ring-blue-500/40 transition"
                placeholder="Örn: React, SQL"
                value={skillName}
                onChange={(e) => setSkillName(e.target.value)}
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-500">Seviye</label>
              <select
                className="mt-1 w-full h-11 rounded-2xl bg-white ring-1 ring-slate-200/70 px-4 text-sm
                           outline-none focus:ring-2 focus:ring-blue-500/40 transition"
                value={skillLevel}
                onChange={(e) => setSkillLevel(e.target.value as any)}
              >
                <option value="">(opsiyonel)</option>
                <option value="Basic">Temel</option>
                <option value="Intermediate">Orta</option>
                <option value="Advanced">İleri</option>
              </select>
            </div>

            <div className="flex items-end">
              <motion.button
                whileHover={{ y: -1 }}
                whileTap={{ scale: 0.98 }}
                onClick={addSkill}
                className="w-full h-11 rounded-2xl text-sm font-semibold text-white shadow-sm
                           bg-gradient-to-r from-blue-500 to-rose-500 hover:shadow-md transition"
              >
                Ekle
              </motion.button>
            </div>
          </div>
        </div>

        <div className="mt-4 space-y-3">
          {skills.length === 0 ? (
            <Empty text="Henüz yetenek eklenmemiş." />
          ) : (
            skills.map((s) => {
              const certHref = makeHref(s.certificate);
              return (
                <ItemCard key={s.id}>
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <div className="font-extrabold text-slate-900">{s.name}</div>
                        <span className="text-xs font-bold px-2.5 py-1 rounded-full
                                         bg-blue-500/10 text-blue-700 ring-1 ring-blue-500/15">
                          {skillLevelTR(s.level)}
                        </span>
                        {s.certificate ? (
                          <a
                            className="text-xs font-bold px-2.5 py-1 rounded-full
                                       bg-green-500/10 text-green-700 ring-1 ring-green-500/15
                                       hover:opacity-90 transition"
                            href={certHref}
                            target="_blank"
                            rel="noreferrer"
                          >
                            Sertifika: Görüntüle →
                          </a>
                        ) : (
                          <span className="text-xs font-bold px-2.5 py-1 rounded-full
                                           bg-slate-100/60 text-slate-700 ring-1 ring-slate-200/70">
                            Sertifika yok
                          </span>
                        )}
                      </div>

                      <div className="mt-3 flex flex-wrap items-center gap-3">
                        <label className="inline-flex items-center gap-2 h-10 px-4 rounded-2xl bg-white/80 ring-1 ring-slate-200/70 hover:bg-white transition cursor-pointer">
                          <span className="text-sm font-semibold text-slate-700">PDF Sertifika Yükle</span>
                          <input
                            type="file"
                            className="hidden"
                            accept="application/pdf"
                            onChange={(e) => {
                              const f = e.target.files?.[0];
                              if (f) uploadCertificate(s.id, f);
                            }}
                          />
                        </label>

                        {s.certificate && (
                          <a
                            href={certHref}
                            target="_blank"
                            rel="noreferrer"
                            className="text-sm font-semibold text-blue-600 hover:text-blue-700 transition"
                          >
                            Aç →
                          </a>
                        )}
                      </div>
                    </div>

                    <SmallAction onClick={() => removeSkill(s.id)} tone="danger">
                      Sil
                    </SmallAction>
                  </div>
                </ItemCard>
              );
            })
          )}
        </div>
      </Section>

      <Section title="CV" subtitle="PDF CV yükle ve linkini görüntüle.">
        <div className="rounded-[1.25rem] bg-slate-50/60 ring-1 ring-slate-200/70 p-4">
          <label className="inline-flex items-center gap-2 h-10 px-4 rounded-2xl bg-white/80 ring-1 ring-slate-200/70 hover:bg-white transition cursor-pointer">
            <span className="text-sm font-semibold text-slate-700">CV PDF Yükle</span>
            <input
              type="file"
              className="hidden"
              accept="application/pdf"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) uploadCv(f);
              }}
            />
          </label>

          {cvUrl ? (
            <div className="mt-3">
              <a
                href={cvHref}
                target="_blank"
                rel="noreferrer"
                className="text-blue-600 font-semibold hover:text-blue-700 transition"
              >
                Yüklenen CV’yi görüntüle →
              </a>
              <div className="text-xs text-slate-500 mt-1 break-all">{cvHref}</div>
            </div>
          ) : (
            <div className="text-sm text-slate-500 mt-3">Henüz CV yüklenmemiş.</div>
          )}
        </div>
      </Section>
    </div>
  );
}


function Section({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="mt-4 rounded-[1.75rem] bg-white/85 backdrop-blur ring-1 ring-slate-200/70 shadow-sm p-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h2 className="text-lg font-extrabold text-slate-900">{title}</h2>
          {subtitle ? <p className="text-sm text-slate-600 mt-1">{subtitle}</p> : null}
        </div>
      </div>
      <div className="mt-4">{children}</div>
    </div>
  );
}

function FlashBanner({ flash }: { flash: Flash }) {
  const cls =
    flash?.type === "success"
      ? "bg-green-500/10 text-green-700 ring-green-500/15"
      : flash?.type === "error"
      ? "bg-rose-500/10 text-rose-700 ring-rose-500/15"
      : "bg-blue-500/10 text-blue-700 ring-blue-500/15";

  return (
    <div className={`rounded-[1.25rem] ring-1 px-4 py-3 font-semibold ${cls}`}>
      {flash?.text}
    </div>
  );
}

function EditorCard({
  title,
  children,
}: {
  title: string;
  tone: "blue" | "green";
  children: React.ReactNode;
}) {
  return (
    <div className="rounded-[1.25rem] bg-slate-50/60 ring-1 ring-slate-200/70 p-4">
      <div className="text-sm font-extrabold text-slate-900 mb-3">{title}</div>
      {children}
    </div>
  );
}

function ItemCard({ children }: { children: React.ReactNode }) {
  return (
    <motion.div
      whileHover={{ y: -2 }}
      transition={{ duration: 0.15 }}
      className="rounded-[1.25rem] bg-white/80 ring-1 ring-slate-200/70 p-4 hover:ring-slate-300 hover:shadow-sm transition"
    >
      {children}
    </motion.div>
  );
}

function Field({
  label,
  value,
  onChange,
  placeholder,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
}) {
  return (
    <div>
      <label className="text-xs font-semibold text-slate-500">{label}</label>
      <input
        className="mt-1 w-full h-11 rounded-2xl bg-white ring-1 ring-slate-200/70 px-4 text-sm
                   outline-none focus:ring-2 focus:ring-blue-500/40 transition"
        placeholder={placeholder}
        value={value}
        onChange={(e) => onChange(e.target.value)}
      />
    </div>
  );
}

function DateField({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
}) {
  return (
    <div>
      <label className="text-xs font-semibold text-slate-500">{label}</label>
      <input
        type="date"
        className="mt-1 w-full h-11 rounded-2xl bg-white ring-1 ring-slate-200/70 px-4 text-sm
                   outline-none focus:ring-2 focus:ring-blue-500/40 transition"
        value={value}
        onChange={(e) => onChange(e.target.value)}
      />
    </div>
  );
}

function Empty({ text }: { text: string }) {
  return (
    <div className="rounded-[1.25rem] bg-slate-50/60 ring-1 ring-slate-200/70 p-4 text-sm text-slate-600">
      {text}
    </div>
  );
}

function SmallAction({
  children,
  onClick,
  tone,
}: {
  children: React.ReactNode;
  onClick: () => void;
  tone: "slate" | "danger";
}) {
  const cls =
    tone === "danger"
      ? "text-rose-700 ring-rose-500/20 hover:bg-rose-500/10"
      : "text-slate-700 ring-slate-200/70 hover:bg-slate-100";

  return (
    <button
      onClick={onClick}
      className={`h-9 px-3 rounded-2xl text-sm font-semibold bg-white/80 ring-1 ${cls} transition`}
    >
      {children}
    </button>
  );
}

function formatRange(start?: string | null, end?: string | null) {
  const s = start ? start.substring(0, 10) : "";
  const e = end ? end.substring(0, 10) : "Devam";
  return `${s || "—"} - ${e || "Devam"}`;
}

function skillLevelTR(level?: SkillLevel | null) {
  if (level === "Basic") return "Temel";
  if (level === "Intermediate") return "Orta";
  if (level === "Advanced") return "İleri";
  return "Seviye: —";
}
