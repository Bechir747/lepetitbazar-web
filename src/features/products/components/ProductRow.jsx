import { Package, Pencil, Trash2 } from 'lucide-react'
import { formatCurrency } from '../../../lib/currency'

export function ProductRow({ product, isManager, onEdit, onDelete }) {
  return (
    <tr className="hover:bg-gray-50">
      <td className="px-4 py-3">
        <div className="flex items-center gap-3">
          {product.image_url ? (
            <img
              src={product.image_url}
              alt={product.name}
              className="w-8 h-8 rounded object-cover shrink-0"
            />
          ) : (
            <div className="w-8 h-8 bg-gray-100 rounded flex items-center justify-center shrink-0">
              <Package className="w-4 h-4 text-gray-400" />
            </div>
          )}
          <div>
            <p className="font-medium text-gray-900">{product.name}</p>
            {product.sku && (
              <p className="text-xs text-gray-400">{product.sku}</p>
            )}
          </div>
        </div>
      </td>
      <td className="px-4 py-3 text-gray-600">{product.category_name}</td>
      <td className="px-4 py-3 text-right font-medium text-gray-900 whitespace-nowrap">
        {formatCurrency(product.selling_price)}
      </td>
      <td className="px-4 py-3 text-right">
        <span className={product.is_low_stock ? 'text-red-600 font-medium' : 'text-gray-900'}>
          {product.stock_quantity}
        </span>
      </td>
      <td className="px-4 py-3 text-right">
        <div className="flex items-center justify-end gap-2">
          <button
            onClick={() => onEdit(product)}
            className="text-gray-400 hover:text-primary transition-colors"
            title="Edit"
          >
            <Pencil className="w-4 h-4" />
          </button>
          {isManager && (
            <button
              onClick={() => onDelete(product.id)}
              className="text-gray-400 hover:text-red-500 transition-colors"
              title="Delete"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          )}
        </div>
      </td>
    </tr>
  )
}
