import { Users } from 'lucide-react'
import { formatCurrency } from '../../../lib/currency'
import { EmptyState } from '../../../components/ui/EmptyState'

export function SellerPerformance({ sellers }) {
  return (
    <div className="bg-white border border-gray-200 rounded-md">
      <div className="px-5 py-4 border-b border-gray-100">
        <h2 className="text-sm font-semibold text-gray-900 flex items-center gap-2">
          <Users className="w-4 h-4 text-primary" />
          Seller Performance
        </h2>
      </div>

      {sellers.length === 0 ? (
        <EmptyState
          icon={Users}
          title="No sales today"
          description="Seller performance will appear after the first sale"
        />
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b border-gray-100">
              <tr>
                <th className="text-left px-5 py-2.5 text-xs font-medium text-gray-500 uppercase tracking-wider">Seller</th>
                <th className="text-right px-5 py-2.5 text-xs font-medium text-gray-500 uppercase tracking-wider">Orders Today</th>
                <th className="text-right px-5 py-2.5 text-xs font-medium text-gray-500 uppercase tracking-wider">Revenue Today</th>
                <th className="text-right px-5 py-2.5 text-xs font-medium text-gray-500 uppercase tracking-wider">Orders Month</th>
                <th className="text-right px-5 py-2.5 text-xs font-medium text-gray-500 uppercase tracking-wider">Revenue Month</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {sellers.map((s, idx) => (
                <tr key={s.seller_id} className={idx === 0 ? 'bg-primary/5' : ''}>
                  <td className="px-5 py-3 font-medium text-gray-900">{s.seller_name}</td>
                  <td className="px-5 py-3 text-right text-gray-600">{s.orders_today}</td>
                  <td className="px-5 py-3 text-right font-medium text-gray-900">
                    {formatCurrency(s.revenue_today)}
                  </td>
                  <td className="px-5 py-3 text-right text-gray-600">{s.orders_this_month}</td>
                  <td className="px-5 py-3 text-right font-medium text-gray-900">
                    {formatCurrency(s.revenue_this_month)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
