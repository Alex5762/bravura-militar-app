"use client";

import { useState } from "react";
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  ReferenceLine,
} from "recharts";
import { TafEvolutionPoint, TafMetricType, TafUnit } from "@/types/taf";
import { formatMetricValue } from "@/lib/taf/domain";
import { Table, LineChart as ChartIcon } from "lucide-react";

interface TafEvolutionChartProps {
  data: TafEvolutionPoint[];
  metricType: TafMetricType;
  unit: TafUnit;
  targetValue?: number | null;
  testName: string;
}

export function TafEvolutionChart({
  data,
  metricType,
  unit,
  targetValue,
  testName,
}: TafEvolutionChartProps) {
  const [showTableView, setShowTableView] = useState(false);

  if (!data || data.length === 0) {
    return (
      <div className="py-8 px-4 text-center rounded-2xl bg-gray-900/40 border border-gray-800 text-xs text-gray-500">
        Nenhum registro histórico disponível para exibir o gráfico.
      </div>
    );
  }

  const values = data.map((d) => d.value);
  if (targetValue !== null && targetValue !== undefined) values.push(targetValue);
  const minValue = Math.max(0, Math.floor(Math.min(...values) * 0.9));
  const maxValue = Math.ceil(Math.max(...values) * 1.1);

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between text-xs">
        <span className="font-semibold text-gray-400">
          Evolução ao Longo do Tempo ({data.length} {data.length === 1 ? "registro" : "registros"})
        </span>
        <button
          type="button"
          onClick={() => setShowTableView((prev) => !prev)}
          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-gray-900 hover:bg-gray-800 border border-gray-800 text-gray-300 transition text-[11px] font-medium"
          aria-label={showTableView ? "Ver como gráfico" : "Ver como tabela acessível"}
        >
          {showTableView ? (
            <>
              <ChartIcon className="w-3.5 h-3.5 text-emerald-400" />
              <span>Ver Gráfico</span>
            </>
          ) : (
            <>
              <Table className="w-3.5 h-3.5 text-emerald-400" />
              <span>Ver Tabela Acessível</span>
            </>
          )}
        </button>
      </div>

      {showTableView ? (
        /* Alternativa Textual Acessível */
        <div className="overflow-x-auto rounded-2xl border border-gray-800 bg-gray-950/80">
          <table className="w-full text-left text-xs text-gray-300" aria-label={`Histórico de ${testName}`}>
            <thead className="bg-gray-900/90 text-[11px] uppercase tracking-wider text-gray-400 border-b border-gray-800">
              <tr>
                <th className="py-2.5 px-3">Data</th>
                <th className="py-2.5 px-3">Tentativa</th>
                <th className="py-2.5 px-3">Resultado</th>
                {targetValue !== null && targetValue !== undefined && <th className="py-2.5 px-3">Índice do Edital</th>}
                <th className="py-2.5 px-3">Origem</th>
                <th className="py-2.5 px-3">Observações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-900">
              {data.map((item, idx) => (
                <tr key={idx} className="hover:bg-gray-900/40">
                  <td className="py-2 px-3 font-mono">{item.date}</td>
                  <td className="py-2 px-3">{item.attemptNumber}ª tentativa</td>
                  <td className="py-2 px-3 font-bold text-white">
                    {formatMetricValue(item.value, metricType, unit)}
                  </td>
                  {targetValue !== null && targetValue !== undefined && (
                    <td className="py-2 px-3 text-emerald-400 font-semibold">
                      {formatMetricValue(targetValue, metricType, unit)}
                    </td>
                  )}
                  <td className="py-2 px-3 text-[11px] text-gray-400">
                    {item.source === "manual" ? "Registro manual" : item.source === "watch" ? "Smartwatch" : item.source === "external_app" ? "App externo" : "Teste oficial"}
                  </td>
                  <td className="py-2 px-3 text-gray-400 text-[11px]">{item.notes || "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        /* Gráfico Recharts */
        <div className="h-48 sm:h-56 w-full pt-2">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={data} margin={{ top: 10, right: 15, left: -20, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1E293B" vertical={false} />
              <XAxis
                dataKey="date"
                stroke="#64748B"
                fontSize={11}
                tickLine={false}
                axisLine={{ stroke: "#334155" }}
              />
              <YAxis
                stroke="#64748B"
                fontSize={11}
                domain={[minValue, maxValue]}
                tickLine={false}
                axisLine={{ stroke: "#334155" }}
                tickFormatter={(val) => {
                  if (unit === "seconds") return `${Math.round(val)}s`;
                  return `${val}`;
                }}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: "#0F172A",
                  borderColor: "#334155",
                  borderRadius: "12px",
                  fontSize: "12px",
                  boxShadow: "0 10px 25px -5px rgba(0, 0, 0, 0.5)",
                }}
                formatter={(val: any) => [
                  formatMetricValue(Number(val), metricType, unit),
                  "Desempenho",
                ]}
                labelFormatter={(label: any, payload: any) => {
                  const pt = payload?.[0]?.payload;
                  return pt ? `${label} (${pt.attemptNumber}ª tentativa)` : `${label}`;
                }}
              />
              {targetValue !== null && targetValue !== undefined && (
                <ReferenceLine
                  y={targetValue}
                  stroke="#10B981"
                  strokeDasharray="4 4"
                  strokeWidth={2}
                  label={{
                    value: `Índice: ${formatMetricValue(targetValue, metricType, unit)}`,
                    fill: "#10B981",
                    fontSize: 10,
                    position: "insideTopRight",
                  }}
                />
              )}
              <Line
                type="monotone"
                dataKey="value"
                name="Resultado"
                stroke="#38BDF8"
                strokeWidth={3}
                dot={{ r: 4, fill: "#38BDF8", stroke: "#0F172A", strokeWidth: 2 }}
                activeDot={{ r: 6, fill: "#38BDF8" }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
}
