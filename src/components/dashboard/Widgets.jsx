"use client";
import {
  Area, AreaChart, Bar, BarChart, CartesianGrid, Cell, Legend, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis,
} from "recharts";
import { STATUS_META, formatBDT } from "@/lib/utils";

export function PageHeader({ title, text, action }) {
  return (
    <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <h2 className="text-2xl font-semibold sm:text-3xl">{title}</h2>
        {text && <p className="mt-1 text-sm text-base-content/60">{text}</p>}
      </div>
      {action}
    </div>
  );
}

const TONES = {
  primary: "bg-primary/10 text-primary",
  secondary: "bg-secondary/10 text-secondary",
  accent: "bg-accent/20 text-[#8a5a10]",
  success: "bg-success/10 text-success",
  info: "bg-info/10 text-info",
  warning: "bg-warning/15 text-[#8a5a10]",
  error: "bg-error/10 text-error",
};

export function StatCard({ icon: Icon, label, value, hint, tone = "primary", loading }) {
  return (
    <div className="card-surface flex h-full items-start gap-4 p-5">
      <span className={`grid h-12 w-12 shrink-0 place-items-center rounded-2xl ${TONES[tone]}`}>
        <Icon className="h-6 w-6" />
      </span>
      <div className="min-w-0">
        <p className="text-sm text-base-content/60">{label}</p>
        {loading ? (
          <span className="skeleton mt-1 block h-8 w-20" />
        ) : (
          <p className="mt-0.5 break-words font-display text-2xl font-semibold leading-tight 2xl:text-[1.75rem]">{value}</p>
        )}
        {hint && <p className="mt-0.5 text-xs text-base-content/50">{hint}</p>}
      </div>
    </div>
  );
}

export function ChartCard({ title, subtitle, children, className = "" }) {
  return (
    <div className={`card-surface p-5 ${className}`}>
      <div className="mb-4">
        <h3 className="font-sans text-base font-semibold">{title}</h3>
        {subtitle && <p className="text-xs text-base-content/55">{subtitle}</p>}
      </div>
      {children}
    </div>
  );
}

const tooltipStyle = { borderRadius: 12, border: "1px solid #eadfcf", fontSize: 12 };

export function RevenueChart({ data = [] }) {
  return (
    <div className="h-72">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ left: -10, right: 8, top: 8 }}>
          <defs>
            <linearGradient id="rev" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#b4441e" stopOpacity={0.35} />
              <stop offset="100%" stopColor="#b4441e" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="#eadfcf" vertical={false} />
          <XAxis dataKey="month" tick={{ fontSize: 12 }} axisLine={false} tickLine={false} />
          <YAxis tick={{ fontSize: 12 }} axisLine={false} tickLine={false} tickFormatter={(v) => (v >= 1000 ? `${v / 1000}k` : v)} />
          <Tooltip contentStyle={tooltipStyle} formatter={(v, n) => (n === "revenue" ? [formatBDT(v), "Revenue"] : [v, "Payments"])} />
          <Area type="monotone" dataKey="revenue" stroke="#b4441e" strokeWidth={2.5} fill="url(#rev)" />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}

const STATUS_COLORS = {
  pending: "#c98a12",
  confirmed: "#2f6f9f",
  preparation: "#e2a038",
  in_progress: "#2f4a34",
  completed: "#3c7a46",
  rejected: "#b42318",
  cancelled: "#a8a29e",
};

export function StatusPie({ data = [] }) {
  const rows = data.map((d) => ({ ...d, name: STATUS_META[d.status]?.label || d.status }));
  if (!rows.length) return <p className="grid h-72 place-items-center text-sm text-base-content/50">No bookings yet</p>;
  return (
    <div className="h-72">
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie data={rows} dataKey="value" nameKey="name" innerRadius={60} outerRadius={95} paddingAngle={2}>
            {rows.map((r) => (
              <Cell key={r.status} fill={STATUS_COLORS[r.status] || "#999"} />
            ))}
          </Pie>
          <Tooltip contentStyle={tooltipStyle} />
          <Legend iconType="circle" wrapperStyle={{ fontSize: 12 }} />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
}

export function BarsChart({ data = [], dataKey, nameKey = "name", color = "#2f4a34", money }) {
  if (!data.length) return <p className="grid h-72 place-items-center text-sm text-base-content/50">No data yet</p>;
  return (
    <div className="h-72">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} layout="vertical" margin={{ left: 10, right: 16 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#eadfcf" horizontal={false} />
          <XAxis type="number" tick={{ fontSize: 11 }} axisLine={false} tickLine={false} allowDecimals={false} />
          <YAxis
            type="category"
            dataKey={nameKey}
            width={120}
            tick={{ fontSize: 11 }}
            axisLine={false}
            tickLine={false}
            tickFormatter={(v) => (v?.length > 18 ? v.slice(0, 17) + "…" : v)}
          />
          <Tooltip contentStyle={tooltipStyle} formatter={(v) => (money ? formatBDT(v) : v)} />
          <Bar dataKey={dataKey} fill={color} radius={[0, 6, 6, 0]} barSize={18} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
