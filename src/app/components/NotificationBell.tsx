import { useEffect, useMemo, useRef, useState } from "react";
import { api } from "../../lib/api";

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

  // Açınca fetch (UX: gereksiz istek yok)
  useEffect(() => {
    if (open) load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  // Dışarı tıklayınca kapat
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
      // sessiz geç
    }
  };

  const removeOne = async (id: number) => {
    try {
      await api.delete(`/notifications/${id}`);
      setItems((prev) => prev.filter((n) => n.id !== id));
    } catch {
      // sessiz geç
    }
  };

  const clearAll = async () => {
    try {
      await api.delete(`/notifications/clear-all`);
      setItems([]);
    } catch {
      // sessiz
    }
  };

  return (
    <div className="relative" ref={boxRef}>
      {/* Bell button */}
      <button
        onClick={() => setOpen((s) => !s)}
        className="relative h-10 w-10 rounded-xl border bg-white hover:bg-gray-50 flex items-center justify-center"
        aria-label="Bildirimler"
        title="Bildirimler"
      >
        <BellIcon />
        {unreadCount > 0 && (
          <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-emerald-500 text-white text-[11px] flex items-center justify-center">
            {unreadCount > 9 ? "9+" : unreadCount}
          </span>
        )}
      </button>

      {/* Dropdown */}
      {open && (
        <div className="absolute right-0 mt-2 w-[360px] max-w-[90vw] bg-white border rounded-2xl shadow-lg overflow-hidden z-50">
          <div className="p-4 border-b flex items-center justify-between">
            <div>
              <div className="font-semibold text-gray-900">Bildirimler</div>
              <div className="text-xs text-gray-500">
                {unreadCount} okunmamış
              </div>
            </div>

            <div className="flex gap-2">
              <button
                onClick={load}
                className="h-9 px-3 rounded-xl border text-sm hover:bg-gray-50"
              >
                Yenile
              </button>
              <button
                onClick={clearAll}
                className="h-9 px-3 rounded-xl border text-sm hover:bg-gray-50"
              >
                Temizle
              </button>
            </div>
          </div>

          <div className="max-h-[420px] overflow-auto">
            {loading ? (
              <div className="p-4 text-sm text-gray-600">Yükleniyor…</div>
            ) : err ? (
              <div className="p-4 text-sm text-red-600">{err}</div>
            ) : items.length === 0 ? (
              <div className="p-4 text-sm text-gray-600">
                Bildirim yok.
              </div>
            ) : (
              <ul className="divide-y">
                {items.map((n) => (
                  <li
                    key={n.id}
                    className={`p-4 hover:bg-gray-50 ${n.is_read ? "" : "bg-indigo-50/40"}`}
                  >
                    <div className="flex items-start gap-3">
                      <div className="mt-1">
                        <Dot isRead={n.is_read} />
                      </div>

                      <button
                        onClick={() => markAsRead(n.id)}
                        className="text-left flex-1"
                        title="Okundu işaretle"
                      >
                        <div className="text-sm text-gray-900">
                          {n.content}
                        </div>
                        <div className="text-xs text-gray-500 mt-1">
                          {prettyTimeTR(n.created_at)} • {n.type}
                        </div>
                      </button>

                      <button
                        onClick={() => removeOne(n.id)}
                        className="text-gray-400 hover:text-red-600 text-sm"
                        title="Sil"
                        aria-label="Sil"
                      >
                        ✕
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="p-3 border-t text-xs text-gray-500">
            Bir bildirime tıklayınca “okundu” olur.
          </div>
        </div>
      )}
    </div>
  );
}

/* ---------- Small UI helpers ---------- */

function Dot({ isRead }: { isRead: boolean }) {
  return (
    <span
      className={`inline-block w-2.5 h-2.5 rounded-full ${
        isRead ? "bg-gray-300" : "bg-emerald-500"
      }`}
    />
  );
}

function BellIcon() {
  // minimal inline svg (icon library yok diye)
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      className="text-gray-700"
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
  if (mins < 60) return `${mins} dk önce`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs} saat önce`;
  const days = Math.floor(hrs / 24);
  return `${days} gün önce`;
}
