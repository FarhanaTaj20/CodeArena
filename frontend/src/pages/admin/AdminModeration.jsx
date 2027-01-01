
import { motion } from 'framer-motion';
import {
  ShieldCheck,
  ShieldAlert,
  MessageSquare,
  Clock3,
  Construction,
} from 'lucide-react';

import AdminLayout from '../../components/admin/AdminLayout';

export default function AdminModeration() {
  return (
    <AdminLayout>
      <div className="mx-auto w-full max-w-6xl space-y-7 pb-10">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center"
        >
          <div>
            <div className="mb-2 flex items-center gap-2 text-sm text-gray-400">
              <ShieldCheck size={16} className="text-[#B8F36B]" />
              Community safety
            </div>

            <h1 className="text-2xl font-bold text-white sm:text-3xl">
              Community Moderation
            </h1>

            <p className="mt-2 text-sm text-gray-400">
              Manage reported content and maintain a safe coding community.
            </p>
          </div>

          <div className="flex items-center gap-2 rounded-xl border border-amber-400/15 bg-amber-400/[0.06] px-4 py-3">
            <Clock3 size={18} className="text-amber-400" />
            <span className="text-sm font-medium text-amber-400">
              Backend integration pending
            </span>
          </div>
        </motion.div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="rounded-2xl border border-white/[0.07] bg-[#151B17] p-5">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#B8F36B]/10">
              <ShieldAlert size={21} className="text-[#B8F36B]" />
            </div>
            <h2 className="mt-5 text-base font-semibold text-white">
              Report management
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-gray-400">
              Review student reports, investigate reported content, and manage
              moderation decisions.
            </p>
          </div>

          <div className="rounded-2xl border border-white/[0.07] bg-[#151B17] p-5">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-400/10">
              <MessageSquare size={21} className="text-blue-400" />
            </div>
            <h2 className="mt-5 text-base font-semibold text-white">
              Discussion moderation
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-gray-400">
              Manage inappropriate discussions and comments using moderation
              controls.
            </p>
          </div>
        </div>

        <div className="flex min-h-[340px] flex-col items-center justify-center rounded-2xl border border-white/[0.07] bg-[#151B17] px-6 py-12 text-center">
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl border border-[#B8F36B]/15 bg-[#B8F36B]/[0.07]">
            <Construction size={29} className="text-[#B8F36B]" />
          </div>

          <h2 className="mt-6 text-lg font-semibold text-white">
            Moderation module is being prepared
          </h2>

          <p className="mt-2 max-w-md text-sm leading-relaxed text-gray-400">
            The backend report-management APIs are not implemented yet.
            Real reports and moderation actions will appear here after
            backend integration is completed.
          </p>

          <div className="mt-6 flex items-center gap-2 rounded-full border border-white/[0.07] bg-white/[0.03] px-4 py-2 text-xs text-gray-400">
            <Clock3 size={14} />
            Awaiting backend implementation
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}
