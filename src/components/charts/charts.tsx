"use client";

import type { ReactNode } from "react";
import { Bar, BarChart, CartesianGrid, LabelList, Legend, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

/** Checked for colour-blind separation. Yellow is under 3:1 on white, so every chart also has a table. */
const COLORS = ["#0b7a55", "#d18f00"];
const AXIS = { stroke: "#55665d", fontSize: 12, tickLine: false, axisLine: false } as const;
const GRID_COLOR = "#dbe4de";
const TOOLTIP = {
  contentStyle: { borderRadius: 8, border: `1px solid ${GRID_COLOR}`, fontSize: 13, color: "#14231c" },
  itemStyle: { color: "#14231c" },
} as const;

type Row = Record<string, string | number>;
interface Series {
  key: string;
  label: string;
}
const plain = (value: number) => value.toLocaleString("en-US");

export function ChartPanel({ title, note, children }: { title: string; note?: string; children: ReactNode }) {
  return (
    <section className="panel min-w-0 p-5">
      <h2 className="text-xl">{title}</h2>
      {note && <p className="text-sm text-muted">{note}</p>}
      <div className="mt-4">{children}</div>
    </section>
  );
}

function AsTable({ rows, nameKey, series, format }: { rows: Row[]; nameKey: string; series: Series[]; format: (value: number) => string }) {
  return (
    <details className="mt-3 text-sm">
      <summary className="w-fit cursor-pointer font-medium text-primary">View as table</summary>
      <table className="mt-2 w-full text-left">
        <thead>
          <tr className="border-b border-base-300 text-muted">
            <th className="py-1.5 font-medium">Name</th>
            {series.map(({ key, label }) => (
              <th key={key} className="py-1.5 text-right font-medium">
                {label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row[nameKey]} className="border-b border-base-300 last:border-0">
              <td className="py-1.5">{row[nameKey]}</td>
              {series.map(({ key }) => (
                <td key={key} className="py-1.5 text-right tabular-nums">
                  {format(Number(row[key]))}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </details>
  );
}

interface ChartProps {
  rows: Row[];
  series: Series[];
  format?: (value: number) => string;
  axisFormat?: (value: number) => string;
}

/** Vertical bars by month. */
export function MonthlyBars({ rows, series, format = plain, axisFormat = format }: ChartProps) {
  return (
    <>
      <ResponsiveContainer width="100%" height={240}>
        <BarChart data={rows} margin={{ top: 8, right: 4, left: 0, bottom: 0 }} barGap={2}>
          <CartesianGrid vertical={false} stroke={GRID_COLOR} />
          <XAxis dataKey="name" {...AXIS} />
          <YAxis {...AXIS} width={52} allowDecimals={false} tickFormatter={axisFormat} />
          <Tooltip {...TOOLTIP} cursor={{ fill: "#f2f6f3" }} formatter={(value) => format(Number(value))} />
          {series.length > 1 && <Legend iconType="circle" iconSize={9} formatter={(text) => <span className="text-base-content">{text}</span>} />}
          {series.map(({ key, label }, i) => (
            <Bar isAnimationActive={false} key={key} dataKey={key} name={label} fill={COLORS[i]} radius={[4, 4, 0, 0]} maxBarSize={32} />
          ))}
        </BarChart>
      </ResponsiveContainer>
      <AsTable rows={rows} nameKey="name" series={series} format={format} />
    </>
  );
}

/** Lines for comparing trends that share one unit. */
export function MonthlyLines({ rows, series, format = plain }: ChartProps) {
  return (
    <>
      <ResponsiveContainer width="100%" height={240}>
        <LineChart data={rows} margin={{ top: 8, right: 12, left: 0, bottom: 0 }}>
          <CartesianGrid vertical={false} stroke={GRID_COLOR} />
          <XAxis dataKey="name" {...AXIS} />
          <YAxis {...AXIS} width={36} allowDecimals={false} />
          <Tooltip {...TOOLTIP} formatter={(value) => format(Number(value))} />
          <Legend iconType="circle" iconSize={9} formatter={(text) => <span className="text-base-content">{text}</span>} />
          {series.map(({ key, label }, i) => (
            <Line
              isAnimationActive={false}
              key={key}
              type="monotone"
              dataKey={key}
              name={label}
              stroke={COLORS[i]}
              strokeWidth={2}
              dot={{ r: 4, fill: COLORS[i], stroke: "#fff", strokeWidth: 2 }}
            />
          ))}
        </LineChart>
      </ResponsiveContainer>
      <AsTable rows={rows} nameKey="name" series={series} format={format} />
    </>
  );
}

/** Horizontal bars for comparing named things. Values are printed, so no axis is needed. */
export function RankedBars({ rows, series }: ChartProps) {
  const [{ key, label }] = series;
  return (
    <ResponsiveContainer width="100%" height={Math.max(120, rows.length * 42)}>
      <BarChart data={rows} layout="vertical" margin={{ top: 0, right: 36, left: 0, bottom: 0 }}>
        <XAxis type="number" hide />
        <YAxis type="category" dataKey="name" {...AXIS} fontSize={13} stroke="#14231c" width={128} />
        <Tooltip {...TOOLTIP} cursor={{ fill: "#f2f6f3" }} />
        <Bar isAnimationActive={false} dataKey={key} name={label} fill={COLORS[0]} radius={[0, 4, 4, 0]} barSize={18}>
          <LabelList dataKey={key} position="right" fill="#14231c" fontSize={13} />
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}
