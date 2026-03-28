import { TrendingUp, ShoppingBag, Calendar, Truck } from 'lucide-react'
import { formatCurrency } from '../../../lib/currency'

function KpiCard({ icon: Icon, label, value, isMonetary = false }) {
  return (
    <div className="bg-white border border-gray-200 rounded-md p-5">
      <div className="flex items-center gap-3 mb-3">
        <div className="w-8 h-8 bg-primary/10 rounded-md flex items-center justify-center">
          <Icon className="w-4 h-4 text-primary" />
        </div>
        <span className="text-sm text-gray-500">{label}</span>
      </div>
      <p className="text-2xl font-bold text-gray-900">
        {isMonetary ? formatCurrency(value) : value.toLocaleString()}
      </p>
    </div>
  )
}

export function KpiCards({ data }) {
  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
      <KpiCard
        icon={TrendingUp}
        label="Revenue Today"
        value={data.revenueToday}
        isMonetary
      />
      <KpiCard
        icon={Calendar}
        label="Revenue This Month"
        value={data.revenueThisMonth}
        isMonetary
      />
      <KpiCard
        icon={ShoppingBag}
        label="Orders Today"
        value={data.ordersToday}
      />
      <KpiCard
        icon={Truck}
        label="Supplier Spend"
        value={data.supplierSpendTotal}
        isMonetary
      />
    </div>
  )
}
