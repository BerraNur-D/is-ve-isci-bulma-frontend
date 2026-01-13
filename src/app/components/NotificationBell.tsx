import { useEffect, useMemo, useRef, useState } from "react";
import { api } from "../../lib/api";
import { AnimatePresence, motion } from "framer-motion";

type NotificationItem = {
  id: number;
  content: string;
  type: string;
  is_read: boolean;
  created_at: string;
};

export default function NotificationBell() {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [items, setItems] = useState<NotificationItem[]>([]);
  const [err, setErr] = useState("");
  const boxRef = useRef<HTMLDivElement | null>(null);

  const unreadCount = useMemo(
    () => items.filter((n) => !n.is_read).length,
    [items]
  );

  const load = async () => {
    setLoading(true);
    setErr("");
    try {
      const res = await api.get<NotificationItem[]>("/notifications");
      setItems(res.data);
    } catch {
      setErr("Bildirimler alınamadı.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (open) load();
  }, [open]);

  useEffect(() => {
    const onDown = (e: MouseEvent) => {
      if (!boxRef.current) return;
      if (!boxRef.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", onDown);
    return () => document.removeEventListener("mousedown", onDown);
  }, []);

  const markAsRead = async (id: number) => {
    try {
      await api.put(`/notifications/${id}/read`);
      setItems((prev) =>
        prev.map((n) => (n.id === id ? { ...n, is_read: true } : n))
      );
    } catch {
    }
  };

  const removeOne = async (id: number) => {
    try {
      await api.delete(`/notifications/${id}`);
      setItems((prev) => prev.filter((n) => n.id !== id));
    } catch {
    }
  };

  const clearAll = async () => {
    try {
      await api.delete(`/notifications/clear-all`);
      setItems([]);
    } catch {
    }
  };

  return (
    <div className="relative" ref={boxRef}>
      <motion.button
        whileHover={{ y: -1 }}
        whileTap={{ scale: 0.98 }}
        onClick={() => setOpen((s) => !s)}
        className="relative h-10 w-10 rounded-2xl
                   bg-white/80 backdrop-blur
                   ring-1 ring-slate-200/70
                   hover:bg-white hover:ring-slate-300
                   transition flex items-center justify-center"
        aria-label="Bildirimler"
        title="Bildirimler"
      >
        <BellIcon />
        {unreadCount > 0 && (
          <span
            className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full
                       bg-rose-500 text-white text-[11px] font-bold
                       flex items-center justify-center shadow-sm"
          >
            {unreadCount > 9 ? "9+" : unreadCount}
          </span>
        )}
      </motion.button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 10, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.98 }}
            transition={{ duration: 0.18, ease: "easeOut" }}
            className="absolute right-0 mt-2 w-[380px] max-w-[92vw]
                       rounded-[1.5rem] overflow-hidden z-50
                       bg-white/85 backdrop-blur
                       ring-1 ring-slate-200/70 shadow-lg"
          >
            <div className="p-4 border-b border-slate-200/70 flex items-start justify-between gap-3">
              <div>
                <div className="font-extrabold tracking-tight text-slate-900">
                  Bildirimler
                </div>
                <div className="text-xs text-slate-500 mt-1">
                  {unreadCount} okunmamış
                </div>
              </div>

              <div className="flex items-center gap-2">
                <SmallBtn onClick={load} disabled={loading} tone="blue">
                  Yenile
                </SmallBtn>
                <SmallBtn onClick={clearAll} disabled={items.length === 0} tone="slate">
                  Temizle
                </SmallBtn>
              </div>
            </div>

            <div className="max-h-[420px] overflow-auto">
              {loading ? (
                <div className="p-4 text-sm text-slate-600">Yükleniyor…</div>
              ) : err ? (
                <div className="p-4 text-sm font-semibold text-rose-700 bg-rose-500/10">
                  {err}
                </div>
              ) : items.length === 0 ? (
                <div className="p-6 text-sm text-slate-600">
                  <div className="font-semibold text-slate-900">Şimdilik sessizlik.</div>
                  <div className="mt-1 text-slate-600">Yeni bir bildirim geldiğinde burada göreceksin.</div>
                </div>
              ) : (
                <ul className="divide-y divide-slate-200/70">
                  {items.map((n) => (
                    <li
                      key={n.id}
                      className={`p-4 transition ${
                        n.is_read
                          ? "hover:bg-slate-50/80"
                          : "bg-blue-500/5 hover:bg-blue-500/10"
                      }`}
                    >
                      <div className="flex items-start gap-3">
                        <div className="mt-1">
                          <Dot isRead={n.is_read} />
                        </div>

                        <button
                          onClick={() => markAsRead(n.id)}
                          className="text-left flex-1 group"
                          title="Okundu işaretle"
                        >
                          <div className="text-sm text-slate-900 font-semibold group-hover:text-blue-700 transition">
                            {n.content}
                          </div>
                          <div className="text-xs text-slate-500 mt-1">
                            {prettyTimeTR(n.created_at)} •{" "}
                            <span className="font-semibold text-slate-600">{n.type}</span>
                          </div>
                        </button>

                        <motion.button
                          whileHover={{ y: -1 }}
                          whileTap={{ scale: 0.98 }}
                          onClick={() => removeOne(n.id)}
                          className="shrink-0 rounded-xl px-2 py-1 text-sm
                                     text-slate-400 hover:text-rose-600
                                     hover:bg-rose-500/10 transition"
                          title="Sil"
                          aria-label="Sil"
                        >
                          ✕
                        </motion.button>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}


function SmallBtn({
  children,
  onClick,
  disabled,
  tone,
}: {
  children: React.ReactNode;
  onClick: () => void;
  disabled?: boolean;
  tone: "blue" | "slate";
}) {
  const toneCls =
    tone === "blue"
      ? "text-blue-700 hover:bg-blue-500/10 ring-blue-500/15"
      : "text-slate-700 hover:bg-slate-100 ring-slate-200/70";

  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={`h-9 px-3 rounded-2xl text-sm font-semibold
                 bg-white/70 ring-1 ${toneCls}
                 disabled:opacity-50 disabled:cursor-not-allowed
                 transition`}
    >
      {children}
    </button>
  );
}

function Dot({ isRead }: { isRead: boolean }) {
  return (
    <span
      className={`inline-block w-2.5 h-2.5 rounded-full ${
        isRead ? "bg-slate-300" : "bg-green-500"
      }`}
    />
  );
}

function BellIcon() {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      className="text-slate-700"
    >
      <path
        d="M12 22a2.5 2.5 0 0 0 2.45-2H9.55A2.5 2.5 0 0 0 12 22Z"
        fill="currentColor"
      />
      <path
        d="M20 17H4c1.6-1.7 2.5-3.2 2.5-6a5.5 5.5 0 1 1 11 0c0 2.8.9 4.3 2.5 6Z"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function prettyTimeTR(iso: string) {
  const d = new Date(iso);
  const diffMs = Date.now() - d.getTime();
  const mins = Math.floor(diffMs / 60000);
  if (mins < 1) return `az önce`;
  if (mins < 60) return `${mins} dk önce`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs} saat önce`;
  const days = Math.floor(hrs / 24);
  return `${days} gün önce`;
}
