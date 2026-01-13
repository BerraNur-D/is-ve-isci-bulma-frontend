import { motion } from "framer-motion";

export default function Footer() {
  return (
    <motion.footer
      initial={{ opacity: 0, y: 10 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.35 }}
      className="mt-16 border-t border-slate-200 bg-slate-50/60"
    >
      <div className="max-w-7xl mx-auto px-4 py-10">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="flex items-center gap-2">
              <span className="inline-flex h-9 w-9 items-center justify-center rounded-2xl bg-blue-500/10 text-blue-600 ring-1 ring-blue-500/20">
                <span className="text-base font-bold">İM</span>
              </span>
              <span className="text-base font-extrabold tracking-tight text-slate-900">
                İş Meydanı
              </span>
            </div>
            <p className="mt-2 text-sm text-slate-600">
              İş & Kariyer Platformu —  işini bul, çalışanını seç.
            </p>
          </div>
        </div>

        <div className="mt-8 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between border-t border-slate-200/70 pt-6">
          <span className="text-xs text-slate-500">© {new Date().getFullYear()} BND İş Meydanı</span>
          <span className="text-xs text-slate-500">
            İnternet Programlama
          </span>
        </div>
      </div>
    </motion.footer>
  );
}