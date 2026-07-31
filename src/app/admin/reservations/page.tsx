'use client';

import React, { useEffect, useState } from 'react';
import { Calendar, Users, RefreshCw } from 'lucide-react';
import { INITIAL_RESERVATIONS } from '@/lib/seed-data';

export default function AdminReservationsPage() {
  const [reservations, setReservations] = useState<any[]>(INITIAL_RESERVATIONS);
  const [loading, setLoading] = useState(false);

  const fetchReservations = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/reservations');
      const data = await res.json();
      if (Array.isArray(data) && data.length > 0) {
        setReservations(data);
      }
    } catch {
      // Fallback
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReservations();
  }, []);

  const updateStatus = async (id: string, status: string) => {
    setReservations((prev) =>
      prev.map((r) => (r.id === id ? { ...r, status } : r))
    );
    try {
      await fetch('/api/reservations', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, status }),
      });
    } catch {
      // Ignore
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#e8e4dd] pb-4">
        <div>
          <h1 className="aura-display text-3xl font-bold text-[#33210d]">Table Reservation Management</h1>
          <p className="text-xs text-[#4e453d]">View daily guest bookings, assign seating areas, and manage status.</p>
        </div>

        <button
          onClick={fetchReservations}
          className="inline-flex items-center gap-1.5 bg-[#f6f3ee] hover:bg-[#e5e2dd] text-xs font-semibold px-4 py-2 rounded-xl transition text-[#4b3621] border border-[#e8e4dd]"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          <span>Refresh Bookings</span>
        </button>
      </div>

      <div className="p-6 rounded-3xl bg-[#fcf9f4] border border-[#e8e4dd] shadow-sm space-y-4">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-[#e8e4dd] text-[#7a7065] uppercase tracking-wider">
              <tr>
                <th className="py-3 px-4">Ref #</th>
                <th className="py-3 px-4">Guest Name</th>
                <th className="py-3 px-4">Date & Time</th>
                <th className="py-3 px-4">Party Size</th>
                <th className="py-3 px-4">Seating Area</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#e8e4dd]">
              {reservations.map((res) => (
                <tr key={res.id} className="hover:bg-[#f6f3ee] transition">
                  <td className="py-3 px-4 font-mono font-bold text-[#4b3621]">{res.resNumber}</td>
                  <td className="py-3 px-4">
                    <p className="font-bold text-[#33210d]">{res.name}</p>
                    <p className="text-[11px] text-[#7a7065]">{res.email}</p>
                  </td>
                  <td className="py-3 px-4 text-[#33210d]">{res.date} at {res.time}</td>
                  <td className="py-3 px-4 font-bold text-[#4b3621]">{res.partySize} Guests</td>
                  <td className="py-3 px-4 capitalize text-[#33210d]">{res.seatingArea}</td>
                  <td className="py-3 px-4">
                    <span
                      className={`px-2.5 py-1 rounded-full font-bold uppercase text-[10px] ${
                        res.status === 'seated'
                          ? 'bg-[#efe0cd] text-[#4b3621] border border-[#4b3621]/20'
                          : res.status === 'cancelled'
                          ? 'bg-red-500/10 text-red-600 border border-red-500/20'
                          : 'bg-emerald-500/10 text-emerald-600 border border-emerald-500/20'
                      }`}
                    >
                      {res.status}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-right space-x-2">
                    <button
                      onClick={() => updateStatus(res.id, 'seated')}
                      className="px-2.5 py-1 rounded-lg bg-[#efe0cd] hover:bg-[#4b3621] text-[#4b3621] hover:text-[#efe0cd] font-bold text-[11px] transition border border-[#4b3621]/20"
                    >
                      Seat Party
                    </button>
                    <button
                      onClick={() => updateStatus(res.id, 'cancelled')}
                      className="px-2.5 py-1 rounded-lg bg-[#f0ede9] hover:bg-red-100 text-red-600 font-bold text-[11px] transition"
                    >
                      Cancel
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
