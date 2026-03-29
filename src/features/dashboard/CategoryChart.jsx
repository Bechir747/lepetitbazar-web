import { Doughnut } from 'react-chartjs-2'
import { Chart as ChartJS, ArcElement, Tooltip, Legend } from 'chart.js'
import { brandColors } from '../../lib/chartDefaults'

ChartJS.register(ArcElement, Tooltip, Legend)

// Extended color palette for multiple categories
const categoryColors = [
  brandColors.primary,
  brandColors.primaryLight,
  '#9a3b4a',
  '#c05c6a',
  '#e57c8a',
  '#1e1416',
  '#6b7280',
  '#9ca3af',
  '#d1d5db',
  '#f3f4f6',
]

export function CategoryChart({ data }) {
  if (!data || data.length === 0) {
    return (
      <div className="flex items-center justify-center h-64 bg-gray-50 rounded-lg">
        <p className="text-sm text-gray-500">No category data available</p>
      </div>
    )
  }

  const labels = data.map((d) => d.categoryName)
  const revenues = data.map((d) => d.revenue)

  // Generate colors for each category
  const backgroundColors = data.map((_, index) => 
    categoryColors[index % categoryColors.length]
  )

  const chartData = {
    labels,
    datasets: [
      {
        label: 'Revenue',
        data: revenues,
        backgroundColor: backgroundColors,
        borderColor: '#fff',
        borderWidth: 2,
        hoverOffset: 4,
      },
    ],
  }

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'bottom',
        labels: {
          color: brandColors.gray,
          padding: 15,
          usePointStyle: true,
        },
      },
      tooltip: {
        backgroundColor: brandColors.secondary,
        titleColor: '#fff',
        bodyColor: '#fff',
        padding: 12,
        cornerRadius: 6,
        callbacks: {
          label: function (context) {
            const value = context.parsed
            const total = context.dataset.data.reduce((a, b) => a + b, 0)
            const percentage = ((value / total) * 100).toFixed(1)
            return `$${value.toLocaleString()} (${percentage}%)`
          },
        },
      },
    },
  }

  return (
    <div className="h-64">
      <Doughnut data={chartData} options={options} />
    </div>
  )
}
