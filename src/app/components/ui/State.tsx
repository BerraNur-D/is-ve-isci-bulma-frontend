import type { ReactNode } from "react";

export function ErrorBanner({
  message,
  actionText,
  onAction,
}: {
  message: string;
  actionText?: string;
  onAction?: () => void;
}) {
  return (
    <div className="bg-red-50 border border-red-200 text-red-700 rounded-2xl p-4 flex items-start justify-between gap-3">
      <div className="text-sm">{message}</div>
      {actionText && onAction && (
        <button
          onClick={onAction}
          className="h-9 px-3 rounded-xl border border-red-200 bg-white text-sm hover:bg-red-50"
        >
          {actionText}
        </button>
      )}
    </div>
  );
}

export function EmptyState({
  title,
  description,
  action,
}: {
  title: string;
  description?: string;
  action?: ReactNode;
}) {
  return (
    <div className="bg-white border rounded-2xl p-8 text-center">
      <div className="text-lg font-semibold text-gray-900">{title}</div>
      {description && <div className="text-sm text-gray-600 mt-2">{description}</div>}
      {action && <div className="mt-5 flex justify-center">{action}</div>}
    </div>
  );
}

export function Pill({ children }: { children: ReactNode }) {
  return (
    <span className="text-xs px-2.5 py-1 rounded-full bg-gray-100 text-gray-700">
      {children}
    </span>
  );
}
