import { AlertTriangle } from 'lucide-react'
import { EmptyState } from '../../../components/ui/EmptyState'

export function LowStockAlerts({ products }) {
  return (
    <div className="bg-white border border-gray-200 rounded-md">
      <div className="px-5 py-4 border-b border-gray-100">
        <h2 className="text-sm font-semibold text-gray-900 flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 text-amber-500" />
          Low Stock Alerts
        </h2>
      </div>

      {products.length === 0 ? (
        <EmptyState
          title="All products are well-stocked"
          description="No products are below their threshold"
        />
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b border-gray-100">
              <tr>
                <th className="text-left px-5 py-2.5 text-xs font-medium text-gray-500 uppercase tracking-wider">Product</th>
                <th className="text-right px-5 py-2.5 text-xs font-medium text-gray-500 uppercase tracking-wider">Stock</th>
                <th className="text-right px-5 py-2.5 text-xs font-medium text-gray-500 uppercase tracking-wider">Threshold</th>
                <th className="text-left px-5 py-2.5 text-xs font-medium text-gray-500 uppercase tracking-wider">Supplier</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {products.map((p) => (
                <tr key={p.id}>
                  <td className="px-5 py-3 font-medium text-gray-900">{p.name}</td>
                  <td className="px-5 py-3 text-right font-medium text-red-600">
                    {p.stock_quantity}
                  </td>
                  <td className="px-5 py-3 text-right text-gray-500">
                    {p.low_stock_threshold}
                  </td>
                  <td className="px-5 py-3 text-gray-500">
                    {p.supplier_name ?? '—'}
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
