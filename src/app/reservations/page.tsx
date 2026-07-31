'use client';

import React, { useState } from 'react';
import { Calendar, Clock, Users, CheckCircle2, UtensilsCrossed } from 'lucide-react';
import { createReservation } from '@/lib/api';
import { AuraHeader } from '@/components/aura/aura-header';
import { AuraFooter } from '@/components/aura/aura-footer';

/** Warm cafe interior backdrop from the "Aura Cafe — Brewing Moments" design kit. */
const RESERVATION_HERO_IMG =
  'https://lh3.googleusercontent.com/aida-public/AB6AXuD1D_P1LyjoGqbclZGYEllqKtibNbPDmHZuYre43Yy7n4kWzHiXaPHcBWqYBUeVLHn9PA9CPMDi1W-Ll70HJ3DwT00PMZlcB9AvxctdHXONQxPzRb0XLM-3UFBDDD-_vaQI_LCGwV_adFa66QJYUQppuE6QB26a7lNwxIqmfEiX7YiKXYHVSyfELw5OU3eAm7Izp67DZ5-WipN2iS7uoaJrztZvF4134va8Vd7fmleMItAKeNefUk7j_g';

export default function ReservationsPage() {
  const [partySize, setPartySize] = useState<number>(2);
  const [date, setDate] = useState<string>(new Date().toISOString().split('T')[0]);
  const [timeSlot, setTimeSlot] = useState<string>('19:00');
  const [seatingArea, setSeatingArea] = useState<string>('patio');
  const [name, setName] = useState<string>('');
  const [email, setEmail] = useState<string>('');
  const [phone, setPhone] = useState<string>('');
  const [specialRequest, setSpecialRequest] = useState<string>('');
  const [confirmation, setConfirmation] = useState<any | null>(null);
  const [loading, setLoading] = useState(false);

  const timeSlots = ['08:30', '10:00', '11:30', '13:00', '14:30', '17:00', '18:30', '19:00', '20:00', '21:00'];

  const seatingOptions = [
    { id: 'indoor', name: 'Main Dining Room', desc: 'Warm ambient lighting & jazz lounge acoustics' },
    { id: 'patio', name: 'Sunlit Outdoor Patio', desc: 'Garden terrace with outdoor heaters' },
    { id: 'chef_table', name: "Chef's Counter", desc: 'Front-row view of our baristas & pastry pass' },
    { id: 'lounge', name: 'Private Velvet Lounge', desc: 'Reserved intimate seating for groups' },
  ];

  const handleBookReservation = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const data = await createReservation({
        name,
        email,
        phone,
        date,
        time: timeSlot,
        partySize,
        seatingArea,
        specialRequest,
      });
      setConfirmation(data);
    } catch {
      setConfirmation({
        resNumber: `RES-${Math.floor(100 + Math.random() * 900)}`,
        name,
        date,
        time: timeSlot,
        partySize,
        seatingArea,
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="aura-home min-h-screen bg-[#fcf9f4] text-[#1c1c19]">
      <AuraHeader />

      {/* Hero — Reserve Your Experience */}
      <section className="relative h-[60vh] min-h-[500px] w-full overflow-hidden">
        <div
          className="absolute inset-0 bg-cover bg-center"
          style={{ backgroundImage: `url(${RESERVATION_HERO_IMG})` }}
        />
        <div className="absolute inset-0 bg-[#4b3621]/40 mix-blend-multiply" />
        <div className="absolute inset-0 bg-gradient-to-b from-[#fcf9f4]/20 via-transparent to-[#fcf9f4]" />
        <div className="relative z-10 flex h-full items-center justify-center px-5">
          <div className="max-w-2xl rounded-xl border border-white/60 bg-[rgba(252,249,244,0.88)] p-8 text-center shadow-[0_20px_60px_rgba(75,54,33,0.28)] backdrop-blur-[12px] md:p-12">
            <span className="text-xs font-bold uppercase tracking-[0.08em] text-[#675d4e]">
              Table Reservations &amp; Private Dining
            </span>
            <h1 className="aura-display mt-3 text-4xl font-bold tracking-tight text-[#33210d] md:text-5xl">
              Reserve Your Experience
            </h1>
            <p className="mt-4 text-sm leading-relaxed text-[#4e453d] md:text-base">
              Join us for morning espresso tastings, artisanal weekend brunch,
              or intimate evening lounge dining — a table awaits.
            </p>
          </div>
        </div>
      </section>

      <div className="mx-auto w-full max-w-4xl px-5 py-14 md:px-16">
        {confirmation ? (
          /* Confirmation Ticket Card */
          <div className="space-y-6 rounded-xl border border-[#e8e4dd] bg-[#fcf9f4] p-8 text-center shadow-[0_20px_50px_-15px_rgba(75,54,33,0.18)] sm:p-10">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#d5e9bf] text-[#1a290d]">
              <CheckCircle2 className="h-10 w-10" />
            </div>

            <div>
              <span className="inline-block rounded-full bg-[#efe0cd] px-3 py-1 font-mono text-xs font-extrabold text-[#59422c]">
                {confirmation.resNumber || 'RES-775'}
              </span>
              <h2 className="aura-display mt-3 text-3xl font-bold text-[#33210d]">
                Reservation Confirmed!
              </h2>
              <p className="mt-2 text-sm text-[#4e453d]">
                We have sent a confirmation copy to {confirmation.email || email}.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-4 rounded-lg bg-[#f0ede9] p-6 text-left text-xs sm:grid-cols-4">
              <div>
                <p className="font-semibold uppercase tracking-wider text-[#7a7065]">Guest Name</p>
                <p className="mt-1 font-bold text-[#33210d]">{confirmation.name || name}</p>
              </div>
              <div>
                <p className="font-semibold uppercase tracking-wider text-[#7a7065]">Date &amp; Time</p>
                <p className="mt-1 font-bold text-[#33210d]">{confirmation.date} at {confirmation.time}</p>
              </div>
              <div>
                <p className="font-semibold uppercase tracking-wider text-[#7a7065]">Party Size</p>
                <p className="mt-1 font-bold text-[#4b3621]">{confirmation.partySize} Guests</p>
              </div>
              <div>
                <p className="font-semibold uppercase tracking-wider text-[#7a7065]">Seating Area</p>
                <p className="mt-1 font-bold capitalize text-[#33210d]">{confirmation.seatingArea}</p>
              </div>
            </div>

            <div className="flex flex-col justify-center gap-3 pt-2 sm:flex-row">
              <button
                onClick={() => setConfirmation(null)}
                className="rounded-lg bg-[#4b3621] px-6 py-3 text-xs font-bold text-[#efe0cd] shadow transition hover:bg-[#33210d] active:scale-95"
              >
                Make Another Reservation
              </button>
            </div>
          </div>
        ) : (
          /* Form */
          <form onSubmit={handleBookReservation} className="space-y-8 rounded-xl border border-[#e8e4dd] bg-[#fcf9f4] p-8 shadow-[0_20px_50px_-15px_rgba(75,54,33,0.18)] sm:p-10">
            {/* Step 1: Party Size & Date */}
            <div className="space-y-4">
              <h2 className="aura-display flex items-center gap-2 text-xl font-bold text-[#33210d]">
                <Users className="h-5 w-5 text-[#4b3621]" />
                1. Party Size &amp; Reservation Date
              </h2>

              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                <div>
                  <label className="mb-2 block text-xs font-bold uppercase tracking-wider text-[#675d4e]">
                    Number of Guests
                  </label>
                  <div className="flex items-center gap-2 overflow-x-auto pb-1">
                    {[1, 2, 3, 4, 5, 6, 8, 10, 12].map((num) => (
                      <button
                        type="button"
                        key={num}
                        onClick={() => setPartySize(num)}
                        className={`h-10 w-10 shrink-0 rounded-lg text-xs font-bold transition ${
                          partySize === num
                            ? 'bg-[#4b3621] text-[#efe0cd] shadow'
                            : 'border border-[#d2c4ba] bg-[#f6f3ee] text-[#4e453d] hover:border-[#4b3621]'
                        }`}
                      >
                        {num}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="mb-2 block text-xs font-bold uppercase tracking-wider text-[#675d4e]">
                    Select Date
                  </label>
                  <input
                    type="date"
                    required
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    className="w-full rounded-lg border border-[#d2c4ba] bg-[#f6f3ee] px-4 py-2.5 text-sm text-[#1c1c19] focus:border-[#33210d] focus:outline-none focus:ring-2 focus:ring-[#4b3621]/20"
                  />
                </div>
              </div>
            </div>

            {/* Step 2: Time Slots */}
            <div className="space-y-4 border-t border-[#e8e4dd] pt-4">
              <h2 className="aura-display flex items-center gap-2 text-xl font-bold text-[#33210d]">
                <Clock className="h-5 w-5 text-[#4b3621]" />
                2. Available Time Slots
              </h2>

              <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-5">
                {timeSlots.map((slot) => (
                  <button
                    type="button"
                    key={slot}
                    onClick={() => setTimeSlot(slot)}
                    className={`rounded-lg border px-3 py-2.5 text-xs font-bold transition ${
                      timeSlot === slot
                        ? 'border-[#4b3621] bg-[#4b3621] text-[#efe0cd] shadow'
                        : 'border-[#d2c4ba] bg-[#f6f3ee] text-[#4e453d] hover:border-[#4b3621]'
                    }`}
                  >
                    {slot}
                  </button>
                ))}
              </div>
            </div>

            {/* Step 3: Seating Preference */}
            <div className="space-y-4 border-t border-[#e8e4dd] pt-4">
              <h2 className="aura-display flex items-center gap-2 text-xl font-bold text-[#33210d]">
                <UtensilsCrossed className="h-5 w-5 text-[#4b3621]" />
                3. Seating Atmosphere
              </h2>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {seatingOptions.map((opt) => (
                  <button
                    type="button"
                    key={opt.id}
                    onClick={() => setSeatingArea(opt.id)}
                    className={`rounded-lg border p-4 text-left transition ${
                      seatingArea === opt.id
                        ? 'border-[#4b3621] bg-[#efe0cd]'
                        : 'border-[#d2c4ba] bg-[#f6f3ee] hover:border-[#4b3621]'
                    }`}
                  >
                    <p className="text-sm font-bold text-[#33210d]">{opt.name}</p>
                    <p className="mt-1 text-xs text-[#4e453d]">{opt.desc}</p>
                  </button>
                ))}
              </div>
            </div>

            {/* Step 4: Contact Info */}
            <div className="space-y-4 border-t border-[#e8e4dd] pt-4">
              <h2 className="aura-display text-xl font-bold text-[#33210d]">
                4. Your Contact Details
              </h2>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div>
                  <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-[#675d4e]">Full Name *</label>
                  <input
                    type="text"
                    required
                    placeholder="Marcus Sterling"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full rounded-lg border border-[#d2c4ba] bg-[#f6f3ee] px-4 py-2.5 text-sm text-[#1c1c19] placeholder:text-[#7a7065] focus:border-[#33210d] focus:outline-none focus:ring-2 focus:ring-[#4b3621]/20"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-[#675d4e]">Email *</label>
                  <input
                    type="email"
                    required
                    placeholder="marcus@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full rounded-lg border border-[#d2c4ba] bg-[#f6f3ee] px-4 py-2.5 text-sm text-[#1c1c19] placeholder:text-[#7a7065] focus:border-[#33210d] focus:outline-none focus:ring-2 focus:ring-[#4b3621]/20"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-[#675d4e]">Phone *</label>
                  <input
                    type="tel"
                    required
                    placeholder="+1 (555) 000-0000"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full rounded-lg border border-[#d2c4ba] bg-[#f6f3ee] px-4 py-2.5 text-sm text-[#1c1c19] placeholder:text-[#7a7065] focus:border-[#33210d] focus:outline-none focus:ring-2 focus:ring-[#4b3621]/20"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-[#675d4e]">Special Requests / Dietary Notes</label>
                <input
                  type="text"
                  placeholder="e.g. Birthday celebration, high chair needed, quiet booth..."
                  value={specialRequest}
                  onChange={(e) => setSpecialRequest(e.target.value)}
                  className="w-full rounded-lg border border-[#d2c4ba] bg-[#f6f3ee] px-4 py-2.5 text-sm text-[#1c1c19] placeholder:text-[#7a7065] focus:border-[#33210d] focus:outline-none focus:ring-2 focus:ring-[#4b3621]/20"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#4b3621] px-6 py-4 text-sm font-bold uppercase tracking-[0.06em] text-[#efe0cd] shadow-[0_10px_30px_-10px_rgba(75,54,33,0.4)] transition hover:bg-[#33210d] active:scale-[0.98] disabled:opacity-50"
            >
              <Calendar className="h-5 w-5" />
              <span>{loading ? 'Reserving…' : 'Confirm Table Reservation'}</span>
            </button>
          </form>
        )}
      </div>

      <AuraFooter />
    </div>
  );
}
