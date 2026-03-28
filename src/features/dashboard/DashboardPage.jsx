import { useState, useEffect } from 'react'
import { getDashboardData } from '../../services/orders'
import { LoadingSpinner } from '../../components/ui/LoadingSpinner'
import { KpiCards } from './components/KpiCards'
import { LowStockAlerts } from './components/LowStockAlerts'
import { SellerPerformance } from './components/SellerPerformance'
import { useNotification } from '../../components/ui/Notification'

export function DashboardPage() {
  const { notify } = useNotification()
  const [data, setData] = useState(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    getDashboardData()
      .then(setData)
      .catch(() => notify('Failed to load dashboard data.', 'error'))
      .finally(() => setIsLoading(false))
  }, [])

  if (isLoading) return <LoadingSpinner />

  if (!data) return null

  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-xl font-semibold text-gray-900">Dashboard</h1>

      <KpiCards data={data} />

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        <LowStockAlerts products={data.lowStockProducts} />
        <SellerPerformance sellers={data.sellerPerformance} />
      </div>
    </div>
  )
}
