import React from 'react';
import Image from 'next/image';
import { Users, Clock, ShieldCheck } from 'lucide-react';
import { INITIAL_STAFF } from '@/lib/seed-data';

export default function AdminStaffPage() {
  return (
    <div className="space-y-6">
      <div className="border-b border-stone-800 pb-4">
        <h1 className="font-serif text-3xl font-bold text-white">Staff Roster & Shift Scheduling</h1>
        <p className="text-xs text-stone-400">Head baristas, executive pastry team, and floor service schedules.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {INITIAL_STAFF.map((staff) => (
          <div key={staff.id} className="p-6 rounded-3xl bg-stone-900 border border-stone-800 flex items-center gap-4">
            <div className="relative w-16 h-16 rounded-2xl overflow-hidden border-2 border-amber-500/40 shrink-0">
              <Image src={staff.avatar} alt={staff.name} fill className="object-cover" />
            </div>

            <div className="flex-1 space-y-1">
              <div className="flex justify-between items-start">
                <h3 className="font-serif text-lg font-bold text-white">{staff.name}</h3>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                  {staff.status}
                </span>
              </div>
              <p className="text-xs text-amber-400 font-semibold">{staff.role}</p>
              <p className="text-[11px] text-stone-400 flex items-center gap-1">
                <Clock className="w-3 h-3 text-stone-500" />
                <span>{staff.shift}</span>
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
