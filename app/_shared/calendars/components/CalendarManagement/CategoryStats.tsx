interface CategoryCounts {
  device: Record<string, number>;
  lockType: Record<string, number>;
  productCount: Record<string, number>;
}

interface CategoryStatsProps {
  categoryCounts: CategoryCounts;
}

export default function CategoryStats({ categoryCounts }: CategoryStatsProps) {
  const { device, lockType, productCount } = categoryCounts;

  return (
    <div className="bg-white rounded-lg shadow p-6">
      <h2 className="text-xl font-semibold mb-4">Inventory Summary</h2>
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Device Count */}
        <div>
          <h3 className="text-lg font-medium text-gray-700 mb-3">By Device</h3>
          <div className="space-y-2">
            {Object.entries(device).map(([deviceType, count]) => (
              <div key={deviceType} className="flex justify-between items-center">
                <span className="text-gray-600">{deviceType}</span>
                <span className="font-semibold text-blue-600">{count}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Lock Type Count */}
        <div>
          <h3 className="text-lg font-medium text-gray-700 mb-3">By Lock Type</h3>
          <div className="space-y-2">
            {Object.entries(lockType).map(([lock, count]) => (
              <div key={lock} className="flex justify-between items-center">
                <span className="text-gray-600">{lock}</span>
                <span className="font-semibold text-green-600">{count}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Product Count */}
        <div>
          <h3 className="text-lg font-medium text-gray-700 mb-3">By Product Count</h3>
          <div className="space-y-2">
            {Object.entries(productCount).map(([count, quantity]) => (
              <div key={count} className="flex justify-between items-center">
                <span className="text-gray-600">{count} products</span>
                <span className="font-semibold text-purple-600">{quantity}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
