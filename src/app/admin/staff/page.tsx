import React from 'react';
import Image from 'next/image';
import { Users, Clock, ShieldCheck } from 'lucide-react';
import { INITIAL_STAFF } from '@/lib/seed-data';

export default function AdminStaffPage() {
  return (
    <div className="space-y-6">
      <div className="border-b border-[#e8e4dd] pb-4">
        <h1 className="aura-display text-3xl font-bold text-[#33210d]">Staff Roster & Shift Scheduling</h1>
        <p className="text-xs text-[#4e453d]">Head baristas, executive pastry team, and floor service schedules.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {INITIAL_STAFF.map((staff) => (
          <div key={staff.id} className="p-6 rounded-3xl bg-[#fcf9f4] border border-[#e8e4dd] shadow-sm flex items-center gap-4">
            <div className="relative w-16 h-16 rounded-2xl overflow-hidden border-2 border-[#4b3621]/40 shrink-0">
              <Image src={staff.avatar} alt={staff.name} fill className="object-cover" />
            </div>

            <div className="flex-1 space-y-1">
              <div className="flex justify-between items-start">
                <h3 className="aura-display text-lg font-bold text-[#33210d]">{staff.name}</h3>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-600 border border-emerald-500/20">
                  {staff.status}
                </span>
              </div>
              <p className="text-xs text-[#4b3621] font-semibold">{staff.role}</p>
              <p className="text-[11px] text-[#7a7065] flex items-center gap-1">
                <Clock className="w-3 h-3 text-[#80756c]" />
                <span>{staff.shift}</span>
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
