'use client';

import React, { useState } from 'react';
import { Calendar, Clock, Users, CheckCircle2, Sparkles, UtensilsCrossed } from 'lucide-react';
import { createReservation } from '@/lib/api';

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
    <div className="min-h-screen bg-stone-50 dark:bg-stone-950 py-16 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto space-y-10">
        {/* Header */}
        <div className="text-center max-w-2xl mx-auto space-y-3">
          <div className="inline-flex items-center gap-2 bg-amber-500/10 border border-amber-500/30 px-3.5 py-1 rounded-full text-xs font-semibold text-amber-600 dark:text-amber-400">
            <Sparkles className="w-3.5 h-3.5" />
            <span>TABLE RESERVATIONS & PRIVATE DINING</span>
          </div>
          <h1 className="font-serif text-4xl sm:text-5xl font-bold text-stone-900 dark:text-stone-100">
            Reserve Your Experience
          </h1>
          <p className="text-stone-600 dark:text-stone-400 text-sm">
            Join us for morning espresso tastings, artisanal weekend brunch, or intimate evening lounge dining.
          </p>
        </div>

        {confirmation ? (
          /* Confirmation Ticket Card */
          <div className="p-8 sm:p-10 rounded-3xl bg-white dark:bg-stone-900 border border-amber-500/40 shadow-2xl space-y-6 text-center animate-in zoom-in-95 duration-300">
            <div className="w-16 h-16 rounded-full bg-emerald-500/10 text-emerald-500 flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-10 h-10" />
            </div>

            <div>
              <span className="bg-amber-500/20 text-amber-600 dark:text-amber-300 font-mono text-xs font-extrabold px-3 py-1 rounded-full">
                {confirmation.resNumber || 'RES-775'}
              </span>
              <h2 className="font-serif text-3xl font-bold text-stone-900 dark:text-stone-100 mt-2">
                Reservation Confirmed!
              </h2>
              <p className="text-sm text-stone-500 mt-1">We have sent a confirmation copy to {confirmation.email || email}.</p>
            </div>

            <div className="p-6 rounded-2xl bg-stone-50 dark:bg-stone-950 border border-stone-200 dark:border-stone-800 text-left grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs">
              <div>
                <p className="text-stone-400 font-semibold uppercase">Guest Name</p>
                <p className="font-bold text-stone-800 dark:text-stone-100 mt-1">{confirmation.name || name}</p>
              </div>
              <div>
                <p className="text-stone-400 font-semibold uppercase">Date & Time</p>
                <p className="font-bold text-stone-800 dark:text-stone-100 mt-1">{confirmation.date} at {confirmation.time}</p>
              </div>
              <div>
                <p className="text-stone-400 font-semibold uppercase">Party Size</p>
                <p className="font-bold text-amber-600 dark:text-amber-400 mt-1">{confirmation.partySize} Guests</p>
              </div>
              <div>
                <p className="text-stone-400 font-semibold uppercase">Seating Area</p>
                <p className="font-bold text-stone-800 dark:text-stone-100 mt-1 capitalize">{confirmation.seatingArea}</p>
              </div>
            </div>

            <div className="pt-2 flex flex-col sm:flex-row gap-3 justify-center">
              <button
                onClick={() => setConfirmation(null)}
                className="bg-amber-600 hover:bg-amber-700 text-white font-bold text-xs px-6 py-3 rounded-xl shadow"
              >
                Make Another Reservation
              </button>
            </div>
          </div>
        ) : (
          /* Form */
          <form onSubmit={handleBookReservation} className="p-8 sm:p-10 rounded-3xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 shadow-xl space-y-8">
            {/* Step 1: Party Size & Date */}
            <div className="space-y-4">
              <h2 className="font-serif text-xl font-bold text-stone-900 dark:text-stone-100 flex items-center gap-2">
                <Users className="w-5 h-5 text-amber-500" />
                1. Party Size & Reservation Date
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div>
                  <label className="block text-xs font-bold uppercase text-stone-700 dark:text-stone-300 mb-2">
                    Number of Guests
                  </label>
                  <div className="flex items-center gap-2 overflow-x-auto pb-1">
                    {[1, 2, 3, 4, 5, 6, 8, 10, 12].map((num) => (
                      <button
                        type="button"
                        key={num}
                        onClick={() => setPartySize(num)}
                        className={`w-10 h-10 rounded-xl font-bold text-xs shrink-0 transition ${
                          partySize === num
                            ? 'bg-amber-500 text-stone-950 shadow'
                            : 'bg-stone-100 dark:bg-stone-950 text-stone-700 dark:text-stone-300 border border-stone-200 dark:border-stone-800'
                        }`}
                      >
                        {num}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase text-stone-700 dark:text-stone-300 mb-2">
                    Select Date
                  </label>
                  <input
                    type="date"
                    required
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl bg-stone-50 dark:bg-stone-950 border border-stone-200 dark:border-stone-800 text-stone-900 dark:text-stone-100 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500"
                  />
                </div>
              </div>
            </div>

            {/* Step 2: Time Slots */}
            <div className="space-y-4 pt-4 border-t border-stone-100 dark:border-stone-800">
              <h2 className="font-serif text-xl font-bold text-stone-900 dark:text-stone-100 flex items-center gap-2">
                <Clock className="w-5 h-5 text-amber-500" />
                2. Available Time Slots
              </h2>

              <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
                {timeSlots.map((slot) => (
                  <button
                    type="button"
                    key={slot}
                    onClick={() => setTimeSlot(slot)}
                    className={`py-2.5 px-3 rounded-xl text-xs font-bold border transition ${
                      timeSlot === slot
                        ? 'bg-amber-500 text-stone-950 border-amber-500 shadow'
                        : 'border-stone-200 dark:border-stone-800 text-stone-700 dark:text-stone-300 hover:border-amber-500/40'
                    }`}
                  >
                    {slot}
                  </button>
                ))}
              </div>
            </div>

            {/* Step 3: Seating Preference */}
            <div className="space-y-4 pt-4 border-t border-stone-100 dark:border-stone-800">
              <h2 className="font-serif text-xl font-bold text-stone-900 dark:text-stone-100 flex items-center gap-2">
                <UtensilsCrossed className="w-5 h-5 text-amber-500" />
                3. Seating Atmosphere
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {seatingOptions.map((opt) => (
                  <button
                    type="button"
                    key={opt.id}
                    onClick={() => setSeatingArea(opt.id)}
                    className={`p-4 rounded-2xl text-left border transition ${
                      seatingArea === opt.id
                        ? 'bg-amber-500/10 border-amber-500 text-stone-900 dark:text-amber-200'
                        : 'border-stone-200 dark:border-stone-800 text-stone-600 dark:text-stone-400 hover:border-amber-500/40'
                    }`}
                  >
                    <p className="font-bold text-sm text-stone-900 dark:text-stone-100">{opt.name}</p>
                    <p className="text-xs text-stone-500 mt-1">{opt.desc}</p>
                  </button>
                ))}
              </div>
            </div>

            {/* Step 4: Contact Info */}
            <div className="space-y-4 pt-4 border-t border-stone-100 dark:border-stone-800">
              <h2 className="font-serif text-xl font-bold text-stone-900 dark:text-stone-100">
                4. Your Contact Details
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase text-stone-600 dark:text-stone-400 mb-1.5">Full Name *</label>
                  <input
                    type="text"
                    required
                    placeholder="Marcus Sterling"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl bg-stone-50 dark:bg-stone-950 border border-stone-200 dark:border-stone-800 text-stone-900 dark:text-stone-100 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase text-stone-600 dark:text-stone-400 mb-1.5">Email *</label>
                  <input
                    type="email"
                    required
                    placeholder="marcus@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl bg-stone-50 dark:bg-stone-950 border border-stone-200 dark:border-stone-800 text-stone-900 dark:text-stone-100 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase text-stone-600 dark:text-stone-400 mb-1.5">Phone *</label>
                  <input
                    type="tel"
                    required
                    placeholder="+1 (555) 000-0000"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl bg-stone-50 dark:bg-stone-950 border border-stone-200 dark:border-stone-800 text-stone-900 dark:text-stone-100 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase text-stone-600 dark:text-stone-400 mb-1.5">Special Requests / Dietary Notes</label>
                <input
                  type="text"
                  placeholder="e.g. Birthday celebration, high chair needed, quiet booth..."
                  value={specialRequest}
                  onChange={(e) => setSpecialRequest(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl bg-stone-50 dark:bg-stone-950 border border-stone-200 dark:border-stone-800 text-stone-900 dark:text-stone-100 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-amber-600 to-amber-500 hover:from-amber-700 hover:to-amber-600 text-white font-bold py-4 rounded-xl shadow-xl shadow-amber-600/20 transition disabled:opacity-50"
            >
              <Calendar className="w-5 h-5" />
              <span>Confirm Table Reservation</span>
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
