import { Chart } from 'chart.js'

// Brand color palette for lepetitbazar dashboard
const brandColors = {
  primary: '#732635',
  primaryLight: '#9a3b4a',
  secondary: '#1e1416',
  light: '#f8f6f6',
  gray: '#6b7280',
  grayLight: '#e5e7eb',
  success: '#10b981',
  warning: '#f59e0b',
  danger: '#ef4444',
}

// Configure Chart.js defaults for consistent styling
Chart.defaults.color = brandColors.gray
Chart.defaults.borderColor = brandColors.grayLight
Chart.defaults.font.family = 'system-ui, -apple-system, sans-serif'
Chart.defaults.font.size = 12

// Common chart options
export const chartDefaultOptions = {
  responsive: true,
  maintainAspectRatio: false,
  plugins: {
    legend: {
      display: true,
      position: 'bottom',
      labels: {
        color: brandColors.gray,
        usePointStyle: true,
        padding: 15,
      },
    },
    tooltip: {
      backgroundColor: brandColors.secondary,
      titleColor: '#fff',
      bodyColor: '#fff',
      padding: 12,
      cornerRadius: 6,
      displayColors: true,
    },
  },
  scales: {
    x: {
      grid: {
        color: brandColors.grayLight,
        drawBorder: false,
      },
      ticks: {
        color: brandColors.gray,
      },
    },
    y: {
      grid: {
        color: brandColors.grayLight,
        drawBorder: false,
      },
      ticks: {
        color: brandColors.gray,
      },
      beginAtZero: true,
    },
  },
}

export { brandColors }
