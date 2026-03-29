import { Line } from 'react-chartjs-2'
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler,
} from 'chart.js'
import { brandColors, chartDefaultOptions } from '../../lib/chartDefaults'

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler
)

export function SalesTrendChart({ data, period = '7 Days' }) {
  if (!data || data.length === 0) {
    return (
      <div className="flex items-center justify-center h-64 bg-gray-50 rounded-lg">
        <p className="text-sm text-gray-500">No sales data for {period.toLowerCase()}</p>
      </div>
    )
  }

  const labels = data.map((d) => d.date)
  const revenues = data.map((d) => d.revenue)

  const chartData = {
    labels,
    datasets: [
      {
        label: 'Revenue',
        data: revenues,
        borderColor: brandColors.primary,
        backgroundColor: 'rgba(115, 38, 53, 0.1)',
        fill: true,
        tension: 0.4,
        pointRadius: 4,
        pointHoverRadius: 6,
        pointBackgroundColor: brandColors.primary,
        pointBorderColor: '#fff',
        pointBorderWidth: 2,
      },
    ],
  }

  const options = {
    ...chartDefaultOptions,
    plugins: {
      ...chartDefaultOptions.plugins,
      title: {
        display: true,
        text: `Sales Trend - Last ${period}`,
        color: brandColors.secondary,
        font: {
          size: 14,
          weight: '600',
        },
        padding: {
          top: 10,
          bottom: 20,
        },
      },
      tooltip: {
        ...chartDefaultOptions.plugins.tooltip,
        callbacks: {
          label: function (context) {
            const value = context.parsed.y
            return `Revenue: $${value.toFixed(2)}`
          },
        },
      },
    },
    scales: {
      ...chartDefaultOptions.scales,
      y: {
        ...chartDefaultOptions.scales.y,
        ticks: {
          callback: function (value) {
            return '$' + value.toLocaleString()
          },
        },
      },
    },
  }

  return (
    <div className="h-64">
      <Line data={chartData} options={options} />
    </div>
  )
}
