export function LoadingSpinner({ fullPage = false }) {
  const spinner = (
    <div className="flex items-center justify-center">
      <div className="w-8 h-8 border-4 border-gray-200 border-t-primary rounded-full animate-spin" />
    </div>
  )

  if (fullPage) {
    return (
      <div className="fixed inset-0 flex items-center justify-center bg-bg-light z-50">
        {spinner}
      </div>
    )
  }

  return <div className="py-12">{spinner}</div>
}
