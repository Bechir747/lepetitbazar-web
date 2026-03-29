import { useState } from 'react'
import { ChevronRight, ChevronDown, Pencil, Trash2 } from 'lucide-react'

export function CategoryTreeItem({ category, onEdit, onDelete, isManager, depth = 0 }) {
  const [isExpanded, setIsExpanded] = useState(true)
  const hasChildren = category.children && category.children.length > 0
  const isLeaf = !hasChildren

  // Calculate indentation: depth 0 = no indent, depth 1 = pl-4, depth 2 = pl-8, etc.
  const indentClass = depth === 0 ? '' : `pl-${4 * depth}`

  return (
    <>
      <tr className={`hover:bg-gray-50 ${depth > 0 ? 'bg-gray-50/50' : ''}`}>
        <td className={`px-4 py-3 font-medium text-gray-900 ${indentClass}`}>
          <div className="flex items-center gap-2">
            {/* Chevron for expand/collapse */}
            {!isLeaf && (
              <button
                onClick={() => setIsExpanded(!isExpanded)}
                className="text-gray-400 hover:text-gray-600 p-0.5"
                title={isExpanded ? 'Collapse' : 'Expand'}
              >
                {isExpanded ? (
                  <ChevronDown className="w-4 h-4" />
                ) : (
                  <ChevronRight className="w-4 h-4" />
                )}
              </button>
            )}
            {isLeaf && <span className="w-5" />} {/* Spacer for alignment */}
            
            {/* Category name with truncation */}
            <span className="truncate">{category.name}</span>
          </div>
        </td>
        <td className="px-4 py-3 text-gray-500">{category.description ?? '—'}</td>
        <td className="px-4 py-3 text-right text-gray-600">{category.product_count}</td>
        <td className="px-4 py-3 text-right">
          <div className="flex items-center justify-end gap-2">
            <button 
              onClick={() => onEdit(category)} 
              className="text-gray-400 hover:text-primary" 
              title="Edit"
            >
              <Pencil className="w-4 h-4" />
            </button>
            {isManager && (
              <button 
                onClick={() => onDelete(category.id)} 
                className="text-gray-400 hover:text-red-500" 
                title="Delete"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            )}
          </div>
        </td>
      </tr>
      
      {/* Render children if expanded */}
      {isExpanded && hasChildren && category.children.map((child) => (
        <CategoryTreeItem
          key={child.id}
          category={child}
          onEdit={onEdit}
          onDelete={onDelete}
          isManager={isManager}
          depth={depth + 1}
        />
      ))}
    </>
  )
}
