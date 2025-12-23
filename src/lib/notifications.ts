import { api } from "./api";

export type NotificationItem = {
  id: number;
  user_id: number;
  content: string;
  type: string;
  is_read: boolean;
  created_at: string;
};

export async function fetchNotifications() {
  const res = await api.get<NotificationItem[]>("/notifications");
  return res.data;
}

export async function markRead(id: number) {
  await api.put(`/notifications/${id}/read`);
}

export async function deleteOne(id: number) {
  await api.delete(`/notifications/${id}`);
}

export async function clearAll() {
  await api.delete("/notifications/clear-all");
}
