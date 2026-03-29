import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { Dropdown } from 'primereact/dropdown'
import { getDashboardKPIs, getSalesTrend, getCategoryPerformance, getTopProducts, getLowStockProducts } from '../../services/dashboard'
import { KpiCard } from './KpiCard'
import { SalesTrendChart } from './SalesTrendChart'
import { CategoryChart } from './CategoryChart'
import { TopProductsTable } from './TopProductsTable'
import { LowStockAlerts } from './LowStockAlerts'
import { LoadingSpinner } from '../../components/ui/LoadingSpinner'
import { EmptyState } from '../../components/ui/EmptyState'
import { LayoutDashboard, DollarSign, AlertTriangle, Package } from 'lucide-react'

const timePeriods = [
  { label: 'Today', value: 1 },
  { label: '7 Days', value: 7 },
  { label: '30 Days', value: 30 },
  { label: '90 Days', value: 90 },
]

export function DashboardPage() {
  const navigate = useNavigate()
  const [selectedPeriod, setSelectedPeriod] = useState(timePeriods[1]) // Default: 7 Days
  const [kpiData, setKpiData] = useState(null)
  const [salesTrendData, setSalesTrendData] = useState(null)
  const [categoryData, setCategoryData] = useState(null)
  const [topProducts, setTopProducts] = useState(null)
  const [lowStockProducts, setLowStockProducts] = useState(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    async function loadDashboardData() {
      setIsLoading(true)
      setError(null)
      try {
        const [kpis, trend, categories, products, lowStock] = await Promise.all([
          getDashboardKPIs(),
          getSalesTrend(selectedPeriod.value),
          getCategoryPerformance(),
          getTopProducts(10),
          getLowStockProducts(),
        ])
        setKpiData(kpis)
        setSalesTrendData(trend)
        setCategoryData(categories)
        setTopProducts(products)
        setLowStockProducts(lowStock)
      } catch (err) {
        setError(err.message)
      } finally {
        setIsLoading(false)
      }
    }
    loadDashboardData()
  }, [selectedPeriod])

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <LoadingSpinner />
      </div>
    )
  }

  if (error) {
    return (
      <EmptyState
        icon={AlertTriangle}
        title="Error Loading Dashboard"
        description={error}
      />
    )
  }

  // Check if all KPIs are zero (new store with no data)
  const hasNoData = !kpiData || (
    kpiData.todaySalesCount === 0 &&
    kpiData.todayRevenue === 0 &&
    kpiData.totalProducts === 0
  )

  if (hasNoData) {
    return (
      <EmptyState
        icon={LayoutDashboard}
        title="No Data Available"
        description="Your dashboard will show metrics here once you start making sales."
      />
    )
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-gray-900">Dashboard</h1>
        <p className="text-sm text-gray-500 mt-1">
          Overview of your store's performance
        </p>
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <KpiCard
          title="Today's Sales"
          value={kpiData.todaySalesCount}
          icon={LayoutDashboard}
          color="primary"
        />
        <KpiCard
          title="Today's Revenue"
          value={`$${kpiData.todayRevenue.toFixed(2)}`}
          icon={DollarSign}
          color="success"
        />
        <KpiCard
          title="Low Stock Items"
          value={kpiData.lowStockCount}
          icon={AlertTriangle}
          color={kpiData.lowStockCount > 0 ? 'danger' : 'success'}
        />
        <KpiCard
          title="Total Products"
          value={kpiData.totalProducts}
          icon={Package}
          color="primary"
        />
      </div>

      {/* Sales Trend Chart */}
      <div className="bg-white border border-gray-200 rounded-md p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-medium text-gray-900">Sales Trend</h2>
          <Dropdown
            value={selectedPeriod}
            options={timePeriods}
            onChange={(e) => setSelectedPeriod(e.value)}
            optionLabel="label"
            placeholder="Select period"
            className="w-32"
          />
        </div>
        <SalesTrendChart data={salesTrendData} period={selectedPeriod.label} />
      </div>

      {/* Category Performance and Top Products */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white border border-gray-200 rounded-md p-6">
          <h2 className="text-lg font-medium text-gray-900 mb-4">Category Performance</h2>
          <CategoryChart data={categoryData} />
        </div>
        <div className="bg-white border border-gray-200 rounded-md p-6">
          <h2 className="text-lg font-medium text-gray-900 mb-4">Top Products</h2>
          <TopProductsTable data={topProducts} />
        </div>
      </div>

      {/* Low Stock Alerts */}
      <div className="bg-white border border-gray-200 rounded-md p-6">
        <h2 className="text-lg font-medium text-gray-900 mb-4">Low Stock Alerts</h2>
        <LowStockAlerts data={lowStockProducts} />
      </div>
    </div>
  )
}
