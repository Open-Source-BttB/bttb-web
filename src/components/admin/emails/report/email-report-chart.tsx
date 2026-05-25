'use client'

import type { DailyMetricPoint } from '@/lib/api/email-report-types'
import {
  CategoryScale,
  Chart as ChartJS,
  Filler,
  Legend,
  LinearScale,
  LineElement,
  PointElement,
  Tooltip,
} from 'chart.js'
import { useMemo } from 'react'
import { Line } from 'react-chartjs-2'

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Tooltip, Legend, Filler)

interface EmailReportChartProps {
  series: DailyMetricPoint[]
}

const DATASETS_CONFIG = [
  { key: 'sent' as const, label: 'Sent', border: '#6366f1', bg: 'rgba(99,102,241,0.08)' },
  { key: 'delivered' as const, label: 'Delivered', border: '#22c55e', bg: 'rgba(34,197,94,0.08)' },
  { key: 'openedUnique' as const, label: 'Opened', border: '#3b82f6', bg: 'rgba(59,130,246,0.08)' },
  { key: 'clickedUnique' as const, label: 'Clicked', border: '#f59e0b', bg: 'rgba(245,158,11,0.08)' },
  { key: 'bounced' as const, label: 'Bounced', border: '#ef4444', bg: 'rgba(239,68,68,0.08)' },
] as const

export function EmailReportChart({ series }: EmailReportChartProps) {
  const chartData = useMemo(() => {
    const labels = series.map((p) => p.day)
    const datasets = DATASETS_CONFIG.map((cfg) => ({
      label: cfg.label,
      data: series.map((p) => p[cfg.key]),
      borderColor: cfg.border,
      backgroundColor: cfg.bg,
      borderWidth: 2,
      pointRadius: series.length <= 30 ? 3 : 0,
      pointHoverRadius: 5,
      tension: 0.3,
      fill: false,
    }))
    return { labels, datasets }
  }, [series])

  const options = useMemo(
    () => ({
      responsive: true,
      maintainAspectRatio: false,
      interaction: {
        mode: 'index' as const,
        intersect: false,
      },
      plugins: {
        legend: {
          position: 'top' as const,
          labels: {
            usePointStyle: true,
            pointStyleWidth: 8,
            boxHeight: 6,
            padding: 16,
            font: { size: 11 },
          },
        },
        tooltip: {
          backgroundColor: 'rgba(15,23,42,0.9)',
          titleFont: { size: 12 },
          bodyFont: { size: 11 },
          padding: 10,
          cornerRadius: 6,
        },
      },
      scales: {
        x: {
          grid: { display: false },
          ticks: { font: { size: 10 }, maxRotation: 45 },
        },
        y: {
          beginAtZero: true,
          grid: { color: 'rgba(148,163,184,0.15)' },
          ticks: { font: { size: 10 } },
        },
      },
    }),
    []
  )

  if (series.length === 0) {
    return (
      <div className="flex h-48 items-center justify-center rounded-lg border border-gray-200 bg-slate-50 dark:border-slate-700 dark:bg-slate-800">
        <p className="text-sm text-slate-500 dark:text-slate-400">No series data available</p>
      </div>
    )
  }

  return (
    <div className="max-w-full min-w-0 rounded-lg border border-gray-200 bg-white p-4 dark:border-slate-700 dark:bg-slate-900">
      <div className="h-64 min-w-0 sm:h-72 lg:h-80">
        <Line data={chartData} options={options} />
      </div>
    </div>
  )
}
