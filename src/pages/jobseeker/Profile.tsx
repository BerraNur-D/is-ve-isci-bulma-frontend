import React, { useEffect, useMemo, useState } from "react";
import { api } from "../../lib/api";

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

type Skill = { id: number; name: string };

type ProfileRes = {
  name?: string | null;
  surname?: string | null;
  phone?: string | null;
  city?: string | null;
  bdate?: string | null;
  about?: string | null;
  cv_url?: string | null;
};

export default function JobseekerProfile() {
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState("");
  const [loading, setLoading] = useState(true);

  const [form, setForm] = useState({
    name: "",
    surname: "",
    phone: "",
    city: "",
    bdate: "",
    about: "",
  });

  const [cvUrl, setCvUrl] = useState<string>("");

  const API_BASE = "http://localhost:3000";
  const cvHref = cvUrl
    ? cvUrl.startsWith("http")
      ? cvUrl
      : `${API_BASE}${cvUrl}`
    : "";

  const [educations, setEducations] = useState<Education[]>([]);
  const [experiences, setExperiences] = useState<Experience[]>([]);
  const [skills, setSkills] = useState<Skill[]>([]);
  const [skillName, setSkillName] = useState("");

  // ====== Education form state (create/update) ======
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

  // ====== Experience form state (create/update) ======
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

  /* ---------------- API ACTIONS ---------------- */

  const saveProfile = async () => {
    setSaving(true);
    setMsg("");
    try {
      await api.put("/jobseeker/profile", form);
      setMsg("Profil güncellendi.");
      // profil yeniden çekip cv_url gibi alanları güncel tutalım
      await loadProfileOnly();
    } catch (e: any) {
      setMsg(e?.response?.data?.message || "Profil güncellenemedi.");
    } finally {
      setSaving(false);
    }
  };

  const addSkill = async () => {
    if (!skillName.trim()) return;
    setMsg("");
    try {
      await api.post("/jobseeker/skills", { skill_name: skillName.trim() });
      setSkillName("");
      await loadSkills();
      setMsg("Yetenek eklendi.");
    } catch (e: any) {
      setMsg(e?.response?.data?.message || "Yetenek eklenemedi.");
    }
  };

  const removeSkill = async (skillId: number) => {
    setMsg("");
    try {
      await api.delete(`/jobseeker/skills/${skillId}`);
      setSkills((prev) => prev.filter((s) => s.id !== skillId));
      setMsg("Yetenek silindi.");
    } catch (e: any) {
      setMsg(e?.response?.data?.message || "Yetenek silinemedi.");
    }
  };

  const uploadCv = async (file: File) => {
    const fd = new FormData();
    fd.append("cv", file);

    setMsg("");
    try {
      const res = await api.post("/jobseeker/upload-cv", fd, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      // backend { message, url } dönüyor
      if (res?.data?.url) setCvUrl(res.data.url);

      setMsg("CV yüklendi.");
    } catch (e: any) {
      setMsg(e?.response?.data?.message || "CV yüklenemedi.");
    }
  };

  /* -------- Education CRUD -------- */

  const saveEducation = async () => {
    setMsg("");
    try {
      if (editingEduId) {
        await api.put(`/jobseeker/education/${editingEduId}`, eduDraft);
        setMsg("Eğitim güncellendi.");
      } else {
        await api.post("/jobseeker/education", eduDraft);
        setMsg("Eğitim eklendi.");
      }
      setEduDraft(emptyEdu);
      setEditingEduId(null);
      await loadEducation();
    } catch (e: any) {
      setMsg(e?.response?.data?.message || "Eğitim kaydedilemedi.");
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
    setMsg("");
    try {
      await api.delete(`/jobseeker/education/${id}`);
      setEducations((prev) => prev.filter((x) => x.id !== id));
      setMsg("Eğitim silindi.");
    } catch (e: any) {
      setMsg(e?.response?.data?.message || "Eğitim silinemedi.");
    }
  };

  /* -------- Experience CRUD -------- */

  const saveExperience = async () => {
    setMsg("");
    try {
      if (editingExpId) {
        // ⚠️ backend’te PUT /experience/:id yoksa 404 alırsın
        await api.put(`/jobseeker/experience/${editingExpId}`, expDraft);
        setMsg("Deneyim güncellendi.");
      } else {
        await api.post("/jobseeker/experience", expDraft);
        setMsg("Deneyim eklendi.");
      }
      setExpDraft(emptyExp);
      setEditingExpId(null);
      await loadExperience();
    } catch (e: any) {
      setMsg(e?.response?.data?.message || "Deneyim kaydedilemedi.");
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
    setMsg("");
    try {
      await api.delete(`/jobseeker/experience/${id}`);
      setExperiences((prev) => prev.filter((x) => x.id !== id));
      setMsg("Deneyim silindi.");
    } catch (e: any) {
      setMsg(e?.response?.data?.message || "Deneyim silinemedi.");
    }
  };

  /* ---------------- LOADERS ---------------- */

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
      setMsg("");
      try {
        await Promise.all([
          loadProfileOnly(),
          loadEducation(),
          loadExperience(),
          loadSkills(),
        ]);
      } catch (err) {
        console.error("Profil yüklenemedi", err);
        setMsg("Profil verileri yüklenemedi.");
      } finally {
        setLoading(false);
      }
    };

    loadAll();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /* ---------------- UI ---------------- */

  if (loading) {
    return <div className="max-w-4xl mx-auto p-6">Yükleniyor…</div>;
  }

  return (
    <div className="max-w-4xl mx-auto">
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Profilim</h1>

      {msg && (
        <div className="mb-4 bg-gray-50 border rounded-2xl p-4 text-gray-700">
          {msg}
        </div>
      )}

      {/* ===== BASIC PROFILE ===== */}
      <div className="bg-white border rounded-2xl p-6 shadow-sm">
        <h2 className="text-lg font-semibold mb-4">Temel Bilgiler</h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <input
            className="h-11 border rounded-xl px-3"
            placeholder="Ad"
            value={form.name}
            onChange={(e) => setForm((s) => ({ ...s, name: e.target.value }))}
          />
          <input
            className="h-11 border rounded-xl px-3"
            placeholder="Soyad"
            value={form.surname}
            onChange={(e) =>
              setForm((s) => ({ ...s, surname: e.target.value }))
            }
          />
          <input
            className="h-11 border rounded-xl px-3"
            placeholder="Telefon"
            value={form.phone}
            onChange={(e) => setForm((s) => ({ ...s, phone: e.target.value }))}
          />
          <input
            className="h-11 border rounded-xl px-3"
            placeholder="Şehir"
            value={form.city}
            onChange={(e) => setForm((s) => ({ ...s, city: e.target.value }))}
          />
          <input
            type="date"
            className="h-11 border rounded-xl px-3"
            value={form.bdate}
            onChange={(e) => setForm((s) => ({ ...s, bdate: e.target.value }))}
          />
        </div>

        <textarea
          className="mt-3 w-full border rounded-xl p-3 min-h-[120px]"
          placeholder="Hakkında"
          value={form.about}
          onChange={(e) => setForm((s) => ({ ...s, about: e.target.value }))}
        />

        <div className="mt-4 flex justify-end">
          <button
            onClick={saveProfile}
            disabled={saving}
            className="h-11 px-5 rounded-xl bg-indigo-600 text-white disabled:opacity-60"
          >
            {saving ? "Kaydediliyor…" : "Kaydet"}
          </button>
        </div>
      </div>

      {/* ===== EDUCATION ===== */}
      <Section title="Eğitim">
        <div className="border rounded-xl p-4 mb-4 bg-gray-50">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <input
              className="h-11 border rounded-xl px-3"
              placeholder="Okul"
              value={eduDraft.school}
              onChange={(e) =>
                setEduDraft((s: any) => ({ ...s, school: e.target.value }))
              }
            />
            <input
              className="h-11 border rounded-xl px-3"
              placeholder="Bölüm"
              value={eduDraft.department}
              onChange={(e) =>
                setEduDraft((s: any) => ({ ...s, department: e.target.value }))
              }
            />
            <input
              className="h-11 border rounded-xl px-3"
              placeholder="Derece (Lisans/YL vb.)"
              value={eduDraft.degree}
              onChange={(e) =>
                setEduDraft((s: any) => ({ ...s, degree: e.target.value }))
              }
            />
            <input
              className="h-11 border rounded-xl px-3"
              placeholder="GPA (ops.)"
              value={eduDraft.gpa ?? ""}
              onChange={(e) =>
                setEduDraft((s: any) => ({ ...s, gpa: e.target.value }))
              }
            />
            <input
              type="date"
              className="h-11 border rounded-xl px-3"
              value={eduDraft.start_date ?? ""}
              onChange={(e) =>
                setEduDraft((s: any) => ({ ...s, start_date: e.target.value }))
              }
            />
            <input
              type="date"
              className="h-11 border rounded-xl px-3"
              value={eduDraft.end_date ?? ""}
              onChange={(e) =>
                setEduDraft((s: any) => ({ ...s, end_date: e.target.value }))
              }
            />
          </div>

          <div className="mt-3 flex gap-2 justify-end">
            {editingEduId && (
              <button
                type="button"
                onClick={cancelEditEducation}
                className="h-10 px-4 rounded-xl border"
              >
                İptal
              </button>
            )}
            <button
              type="button"
              onClick={saveEducation}
              className="h-10 px-4 rounded-xl bg-indigo-600 text-white"
            >
              {editingEduId ? "Güncelle" : "Ekle"}
            </button>
          </div>
        </div>

        {educations.length === 0 ? (
          <Empty text="Eğitim bilgisi eklenmemiş." />
        ) : (
          educations.map((e) => (
            <div key={e.id} className="border rounded-xl p-4 mb-3">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="font-medium">{`${e.school} – ${e.department}`}</div>
                  <div className="text-sm text-gray-600">
                    {e.degree} • {e.start_date ?? ""} - {e.end_date ?? "Devam"}
                  </div>
                  {e.gpa && (
                    <div className="text-sm text-gray-700 mt-1">
                      GPA: {e.gpa}
                    </div>
                  )}
                </div>

                <div className="flex gap-2">
                  <button
                    onClick={() => editEducation(e)}
                    className="text-sm px-3 py-1 rounded-lg border"
                  >
                    Düzenle
                  </button>
                  <button
                    onClick={() => deleteEducation(e.id)}
                    className="text-sm px-3 py-1 rounded-lg border text-red-600"
                  >
                    Sil
                  </button>
                </div>
              </div>
            </div>
          ))
        )}
      </Section>

      {/* ===== EXPERIENCE ===== */}
      <Section title="Deneyim">
        <div className="border rounded-xl p-4 mb-4 bg-gray-50">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <input
              className="h-11 border rounded-xl px-3"
              placeholder="Şirket"
              value={expDraft.company}
              onChange={(e) =>
                setExpDraft((s: any) => ({ ...s, company: e.target.value }))
              }
            />
            <input
              className="h-11 border rounded-xl px-3"
              placeholder="Pozisyon"
              value={expDraft.position}
              onChange={(e) =>
                setExpDraft((s: any) => ({ ...s, position: e.target.value }))
              }
            />
            <input
              className="h-11 border rounded-xl px-3"
              placeholder="Çalışma modeli (Remote/Hybrid/Onsite)"
              value={expDraft.work_model ?? ""}
              onChange={(e) =>
                setExpDraft((s: any) => ({ ...s, work_model: e.target.value }))
              }
            />
            <div className="grid grid-cols-2 gap-3">
              <input
                type="date"
                className="h-11 border rounded-xl px-3"
                value={expDraft.start_date ?? ""}
                onChange={(e) =>
                  setExpDraft((s: any) => ({
                    ...s,
                    start_date: e.target.value,
                  }))
                }
              />
              <input
                type="date"
                className="h-11 border rounded-xl px-3"
                value={expDraft.end_date ?? ""}
                onChange={(e) =>
                  setExpDraft((s: any) => ({ ...s, end_date: e.target.value }))
                }
              />
            </div>
          </div>

          <textarea
            className="mt-3 w-full border rounded-xl p-3 min-h-[90px]"
            placeholder="Açıklama (ops.)"
            value={expDraft.description ?? ""}
            onChange={(e) =>
              setExpDraft((s: any) => ({ ...s, description: e.target.value }))
            }
          />

          <div className="mt-3 flex gap-2 justify-end">
            {editingExpId && (
              <button
                type="button"
                onClick={cancelEditExperience}
                className="h-10 px-4 rounded-xl border"
              >
                İptal
              </button>
            )}
            <button
              type="button"
              onClick={saveExperience}
              className="h-10 px-4 rounded-xl bg-indigo-600 text-white"
            >
              {editingExpId ? "Güncelle" : "Ekle"}
            </button>
          </div>

          {editingExpId && (
            <div className="text-xs text-gray-500 mt-2">
              Not: Deneyim güncelleme için backend’de{" "}
              <code>PUT /api/jobseeker/experience/:id</code> route’u olmalı.
            </div>
          )}
        </div>

        {experiences.length === 0 ? (
          <Empty text="Deneyim bilgisi eklenmemiş." />
        ) : (
          experiences.map((x) => (
            <div key={x.id} className="border rounded-xl p-4 mb-3">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="font-medium">{`${x.position} @ ${x.company}`}</div>
                  <div className="text-sm text-gray-600">
                    {x.start_date ?? ""} - {x.end_date ?? "Devam"}
                  </div>
                  {x.work_model && (
                    <div className="text-sm text-gray-700 mt-1">
                      Model: {x.work_model}
                    </div>
                  )}
                  {x.description && (
                    <div className="text-sm text-gray-700 mt-2">
                      {x.description}
                    </div>
                  )}
                </div>

                <div className="flex gap-2">
                  <button
                    onClick={() => editExperience(x)}
                    className="text-sm px-3 py-1 rounded-lg border"
                  >
                    Düzenle
                  </button>
                  <button
                    onClick={() => deleteExperience(x.id)}
                    className="text-sm px-3 py-1 rounded-lg border text-red-600"
                  >
                    Sil
                  </button>
                </div>
              </div>
            </div>
          ))
        )}
      </Section>

      {/* ===== SKILLS ===== */}
      <Section title="Yetenekler">
        <div className="flex gap-2 mb-3">
          <input
            className="h-11 border rounded-xl px-3 flex-1"
            placeholder="Örn: React, SQL"
            value={skillName}
            onChange={(e) => setSkillName(e.target.value)}
          />
          <button
            onClick={addSkill}
            className="h-11 px-4 rounded-xl bg-emerald-500 text-white"
          >
            Ekle
          </button>
        </div>

        <div className="flex flex-wrap gap-2">
          {skills.map((s) => (
            <span
              key={s.id}
              className="px-3 py-1 rounded-full bg-gray-100 text-sm flex items-center gap-2"
            >
              {s.name}
              <button
                onClick={() => removeSkill(s.id)}
                className="text-gray-500 hover:text-red-600"
                title="Sil"
              >
                ✕
              </button>
            </span>
          ))}
        </div>
      </Section>

      {/* ===== CV ===== */}
      <Section title="CV">
        <input
          type="file"
          accept="application/pdf"
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) uploadCv(f);
          }}
        />

        {cvUrl ? (
          <div className="mt-3">
            <a
              href={cvHref}
              target="_blank"
              rel="noreferrer"
              className="text-indigo-600 underline"
            >
              Yüklenen CV’yi görüntüle
            </a>
            <div className="text-xs text-gray-500 mt-1">{cvHref}</div>
          </div>
        ) : (
          <div className="text-sm text-gray-500 mt-3">
            Henüz CV yüklenmemiş.
          </div>
        )}
      </Section>
    </div>
  );
}

/* ===== Small UI helpers ===== */

function Section({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className="bg-white border rounded-2xl p-6 shadow-sm mt-4">
      <h2 className="text-lg font-semibold mb-4">{title}</h2>
      {children}
    </div>
  );
}

function Empty({ text }: { text: string }) {
  return <div className="text-sm text-gray-500">{text}</div>;
}
