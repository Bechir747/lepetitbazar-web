import { useNavigate } from 'react-router-dom'
import { Tag } from 'primereact/tag'

export function LowStockAlerts({ data }) {
  const navigate = useNavigate()

  if (!data || data.length === 0) {
    return (
      <div className="flex items-center justify-center h-32 bg-green-50 rounded-lg border border-green-200">
        <div className="text-center">
          <p className="text-sm font-medium text-green-800">All products well-stocked</p>
          <p className="text-xs text-green-600 mt-1">No items need reordering at this time</p>
        </div>
      </div>
    )
  }

  const handleProductClick = (productId) => {
    navigate(`/products/${productId}/edit`)
  }

  const getSeverity = (shortage) => {
    if (shortage >= 10) return 'danger'
    if (shortage >= 5) return 'warning'
    return 'info'
  }

  return (
    <div className="space-y-2">
      {data.map((product) => (
        <div
          key={product.productId}
          className="flex items-center justify-between p-3 bg-white border border-gray-200 rounded-md hover:bg-gray-50 cursor-pointer transition-colors"
          onClick={() => handleProductClick(product.productId)}
        >
          <div className="flex-1">
            <p className="text-sm font-medium text-gray-900 truncate">
              {product.productName}
            </p>
            <p className="text-xs text-gray-500 mt-0.5">
              Current: {product.stockQuantity} | Threshold: {product.threshold}
            </p>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-xs font-medium text-gray-600">
              Short: {product.shortage}
            </span>
            <Tag
              value={product.shortage >= 10 ? 'Critical' : product.shortage >= 5 ? 'Low' : 'Alert'}
              severity={getSeverity(product.shortage)}
              rounded
            />
          </div>
        </div>
      ))}
    </div>
  )
}
