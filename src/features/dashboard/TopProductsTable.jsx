import { useNavigate } from 'react-router-dom'

export function TopProductsTable({ data }) {
  const navigate = useNavigate()

  if (!data || data.length === 0) {
    return (
      <div className="flex items-center justify-center h-48 bg-gray-50 rounded-lg">
        <p className="text-sm text-gray-500">No products sold this month</p>
      </div>
    )
  }

  const handleProductClick = (productId) => {
    navigate(`/products/${productId}`)
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-gray-200">
            <th className="text-left px-4 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider w-20">Rank</th>
            <th className="text-left px-4 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider">Product</th>
            <th className="text-right px-4 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider w-28">Units Sold</th>
            <th className="text-right px-4 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider w-28">Revenue</th>
          </tr>
        </thead>
        <tbody>
          {data.map((product, index) => (
            <tr 
              key={product.productId}
              className="border-b border-gray-100 cursor-pointer hover:bg-gray-50 transition-colors"
              onClick={() => handleProductClick(product.productId)}
            >
              <td className="px-4 py-3">
                <span className={`inline-flex items-center justify-center w-6 h-6 rounded-full text-xs font-medium ${
                  index < 3 ? 'bg-yellow-100 text-yellow-700' : 'bg-gray-100 text-gray-600'
                }`}>
                  {index + 1}
                </span>
              </td>
              <td className="px-4 py-3">
                <span className="text-primary font-medium hover:underline">
                  {product.productName}
                </span>
              </td>
              <td className="px-4 py-3 text-right text-gray-900">
                {product.unitsSold}
              </td>
              <td className="px-4 py-3 text-right text-gray-900">
                ${product.revenue.toFixed(2)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
