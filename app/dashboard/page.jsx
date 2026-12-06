"use client";

import { useEffect, useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  LineChart,
  Line,
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from "recharts";
import {
  FaHeartbeat,
  FaTint,
  FaWeight,
  FaPills,
  FaPlus,
  FaBell,
  FaCheckCircle,
  FaTrash,
} from "react-icons/fa";

const STORAGE_KEY = "medibot_metrics_v2";
const todayStr = () => new Date().toISOString().slice(0, 10);

const seed = {
  bp: [
    { day: "Mon", systolic: 120, diastolic: 80 },
    { day: "Tue", systolic: 122, diastolic: 78 },
    { day: "Wed", systolic: 118, diastolic: 76 },
    { day: "Thu", systolic: 125, diastolic: 82 },
    { day: "Fri", systolic: 121, diastolic: 79 },
    { day: "Sat", systolic: 119, diastolic: 77 },
    { day: "Sun", systolic: 123, diastolic: 80 },
  ],
  sugar: [
    { day: "Mon", value: 95 },
    { day: "Tue", value: 102 },
    { day: "Wed", value: 98 },
    { day: "Thu", value: 110 },
    { day: "Fri", value: 105 },
    { day: "Sat", value: 99 },
    { day: "Sun", value: 101 },
  ],
  weight: [
    { day: "Wk1", value: 72 },
    { day: "Wk2", value: 71.5 },
    { day: "Wk3", value: 71.2 },
    { day: "Wk4", value: 70.8 },
    { day: "Wk5", value: 70.5 },
    { day: "Wk6", value: 70.1 },
  ],
  // takenDate holds the YYYY-MM-DD the med was last marked taken.
  // "taken today" = takenDate === today, so it auto-resets each new day.
  meds: [
    { id: 1, name: "Vitamin D", time: "08:00", takenDate: todayStr() },
    { id: 2, name: "Metformin", time: "13:00", takenDate: todayStr() },
    { id: 3, name: "Aspirin", time: "20:00", takenDate: null },
  ],
};

const TooltipBox = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-lg border border-white/10 bg-brand-navy px-3 py-2 text-xs shadow-xl">
      <p className="mb-1 font-semibold text-white/90">{label}</p>
      {payload.map((p) => (
        <p key={p.name} style={{ color: p.color }}>
          {p.name}: {p.value}
        </p>
      ))}
    </div>
  );
};

export default function Dashboard() {
  const [data, setData] = useState(seed);
  const today = todayStr();

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        // keep shape safe across versions
        setData({ ...seed, ...parsed });
      }
    } catch (e) {
      /* ignore */
    }
  }, []);

  const persist = (next) => {
    setData(next);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch (e) {
      /* ignore */
    }
  };

  const isTakenToday = (m) => m.takenDate === today;

  const toggleMed = (id) => {
    persist({
      ...data,
      meds: data.meds.map((m) =>
        m.id === id ? { ...m, takenDate: isTakenToday(m) ? null : today } : m
      ),
    });
  };

  const addMedication = () => {
    const name = prompt("Medication name:");
    if (!name) return;
    const time = prompt("Time to take it (e.g. 08:00):", "08:00") || "—";
    const id = Date.now();
    persist({
      ...data,
      meds: [...data.meds, { id, name: name.trim(), time, takenDate: null }],
    });
  };

  const removeMedication = (id) =>
    persist({ ...data, meds: data.meds.filter((m) => m.id !== id) });

  const nextLabel = (arr) => {
    const labels = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
    return labels[arr.length % 7] + (arr.length >= 7 ? "+" : "");
  };

  const addSugar = () => {
    const v = Number(prompt("Blood sugar reading (mg/dL):"));
    if (!v || Number.isNaN(v)) return;
    persist({ ...data, sugar: [...data.sugar, { day: nextLabel(data.sugar), value: v }] });
  };

  const addWeight = () => {
    const v = Number(prompt("Weight (kg):"));
    if (!v || Number.isNaN(v)) return;
    persist({
      ...data,
      weight: [...data.weight, { day: "Wk" + (data.weight.length + 1), value: v }],
    });
  };

  const addBp = () => {
    const sys = Number(prompt("Systolic (top number):"));
    if (!sys || Number.isNaN(sys)) return;
    const dia = Number(prompt("Diastolic (bottom number):"));
    if (!dia || Number.isNaN(dia)) return;
    persist({
      ...data,
      bp: [...data.bp, { day: nextLabel(data.bp), systolic: sys, diastolic: dia }],
    });
  };

  const latestBp = data.bp[data.bp.length - 1];
  const latestSugar = data.sugar[data.sugar.length - 1];
  const latestWeight = data.weight[data.weight.length - 1];
  const medsTakenToday = useMemo(
    () => data.meds.filter(isTakenToday).length,
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [data.meds, today]
  );
  const allDone = data.meds.length > 0 && medsTakenToday === data.meds.length;

  const cards = [
    { icon: FaHeartbeat, label: "Blood Pressure", value: `${latestBp.systolic}/${latestBp.diastolic}`, unit: "mmHg", color: "#ff5c7c" },
    { icon: FaTint, label: "Blood Sugar", value: latestSugar.value, unit: "mg/dL", color: "#ffa509" },
    { icon: FaWeight, label: "Weight", value: latestWeight.value, unit: "kg", color: "#4ade80" },
    { icon: FaPills, label: "Medication", value: `${medsTakenToday}/${data.meds.length}`, unit: "taken today", color: "#60a5fa" },
  ];

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-wrap items-end justify-between gap-4"
      >
        <div>
          <h1 className="text-3xl font-extrabold">Health Dashboard</h1>
          <p className="mt-1 text-white/60">
            Track your vitals and medication — add readings anytime, and
            medication resets fresh each day.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button onClick={addBp} className="rounded-xl border border-white/15 px-3 py-2 text-sm transition-colors hover:bg-white/5">
            + BP
          </button>
          <button onClick={addSugar} className="rounded-xl border border-white/15 px-3 py-2 text-sm transition-colors hover:bg-white/5">
            + Sugar
          </button>
          <button onClick={addWeight} className="rounded-xl border border-white/15 px-3 py-2 text-sm transition-colors hover:bg-white/5">
            + Weight
          </button>
        </div>
      </motion.div>

      {/* stat cards */}
      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map((c, i) => (
          <motion.div
            key={c.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.08 }}
            className="glass rounded-2xl p-5"
          >
            <span
              className="grid h-11 w-11 place-items-center rounded-xl"
              style={{ background: `${c.color}22`, color: c.color }}
            >
              <c.icon size={20} />
            </span>
            <div className="mt-4 text-2xl font-extrabold">{c.value}</div>
            <div className="text-xs text-white/50">
              {c.label} · {c.unit}
            </div>
          </motion.div>
        ))}
      </div>

      {/* charts */}
      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <ChartCard title="Blood Pressure" subtitle="Recent readings (mmHg)">
          <ResponsiveContainer width="100%" height={240}>
            <LineChart data={data.bp}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.08)" />
              <XAxis dataKey="day" stroke="rgba(255,255,255,0.4)" fontSize={12} />
              <YAxis stroke="rgba(255,255,255,0.4)" fontSize={12} domain={[60, 140]} />
              <Tooltip content={<TooltipBox />} />
              <Line type="monotone" dataKey="systolic" stroke="#ff5c7c" strokeWidth={2.5} dot={false} name="Systolic" />
              <Line type="monotone" dataKey="diastolic" stroke="#ffa509" strokeWidth={2.5} dot={false} name="Diastolic" />
            </LineChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="Blood Sugar" subtitle="Readings (mg/dL)">
          <ResponsiveContainer width="100%" height={240}>
            <AreaChart data={data.sugar}>
              <defs>
                <linearGradient id="sugarFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#ffa509" stopOpacity={0.6} />
                  <stop offset="95%" stopColor="#ffa509" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.08)" />
              <XAxis dataKey="day" stroke="rgba(255,255,255,0.4)" fontSize={12} />
              <YAxis stroke="rgba(255,255,255,0.4)" fontSize={12} />
              <Tooltip content={<TooltipBox />} />
              <Area type="monotone" dataKey="value" stroke="#ffa509" strokeWidth={2.5} fill="url(#sugarFill)" name="Glucose" />
            </AreaChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="Weight Trend" subtitle="Over time (kg)">
          <ResponsiveContainer width="100%" height={240}>
            <BarChart data={data.weight}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.08)" />
              <XAxis dataKey="day" stroke="rgba(255,255,255,0.4)" fontSize={12} />
              <YAxis stroke="rgba(255,255,255,0.4)" fontSize={12} domain={["auto", "auto"]} />
              <Tooltip content={<TooltipBox />} />
              <Bar dataKey="value" fill="#4ade80" radius={[6, 6, 0, 0]} name="Weight" />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

        {/* medication reminders */}
        <ChartCard
          title="Medication Reminders"
          subtitle={allDone ? "All done for today 🎉 — resets tomorrow" : "Today's schedule"}
          icon={FaBell}
          action={
            <button
              onClick={addMedication}
              className="flex items-center gap-1.5 rounded-lg bg-brand-amber px-3 py-1.5 text-xs font-semibold text-brand-navy"
            >
              <FaPlus size={10} /> Add
            </button>
          }
        >
          <div className="space-y-3">
            <AnimatePresence initial={false}>
              {data.meds.map((m) => {
                const taken = isTakenToday(m);
                return (
                  <motion.div
                    key={m.id}
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    exit={{ opacity: 0, height: 0 }}
                    className={`group flex items-center justify-between rounded-xl border p-3.5 transition-colors ${
                      taken ? "border-green-400/30 bg-green-400/10" : "border-white/10 bg-white/5"
                    }`}
                  >
                    <button onClick={() => toggleMed(m.id)} className="flex flex-1 items-center gap-3 text-left">
                      <span
                        className={`grid h-10 w-10 place-items-center rounded-lg ${
                          taken ? "bg-green-400/20 text-green-400" : "bg-brand-amber/15 text-brand-amber"
                        }`}
                      >
                        <FaPills size={16} />
                      </span>
                      <div>
                        <div className="text-sm font-semibold">{m.name}</div>
                        <div className="text-xs text-white/50">{m.time}</div>
                      </div>
                    </button>
                    <div className="flex items-center gap-2">
                      <button onClick={() => toggleMed(m.id)} className={taken ? "text-green-400" : "text-white/30 hover:text-white/60"}>
                        <FaCheckCircle size={20} />
                      </button>
                      <button
                        onClick={() => removeMedication(m.id)}
                        className="text-white/20 opacity-0 transition-opacity hover:text-red-400 group-hover:opacity-100"
                        title="Remove"
                      >
                        <FaTrash size={13} />
                      </button>
                    </div>
                  </motion.div>
                );
              })}
            </AnimatePresence>
            {data.meds.length === 0 && (
              <p className="py-6 text-center text-sm text-white/40">
                No medications yet. Tap <span className="text-brand-amber">Add</span> to create one.
              </p>
            )}
          </div>
        </ChartCard>
      </div>
    </div>
  );
}

function ChartCard({ title, subtitle, icon: Icon, action, children }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      className="glass rounded-2xl p-5"
    >
      <div className="mb-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          {Icon && <Icon className="text-brand-amber" />}
          <div>
            <h3 className="font-bold">{title}</h3>
            <p className="text-xs text-white/50">{subtitle}</p>
          </div>
        </div>
        {action}
      </div>
      {children}
    </motion.div>
  );
}
