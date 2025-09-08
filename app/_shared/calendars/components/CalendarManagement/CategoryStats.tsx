interface CategoryCounts {
  device: Record<string, number>;
  lockType: Record<string, number>;
  productCount: Record<string, number>;
  combinations: Record<string, number>;
}

interface CategoryStatsProps {
  categoryCounts: CategoryCounts;
}

export default function CategoryStats({ categoryCounts }: CategoryStatsProps) {
  const { device, lockType, productCount, combinations } = categoryCounts;

  return (
    <div className="bg-white rounded-lg shadow p-6">
      <h2 className="text-xl font-semibold mb-4">Inventory Summary</h2>
      
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Individual Counts */}
        <div className="space-y-6">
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

        {/* Combination Counts */}
        <div>
          <h3 className="text-lg font-medium text-gray-700 mb-3">By Combinations</h3>
          <div className="space-y-2 max-h-96 overflow-y-auto">
            {Object.entries(combinations)
              .sort(([,a], [,b]) => b - a) // Sort by count descending
              .map(([combination, count]) => (
                <div key={combination} className="flex justify-between items-center p-2 bg-gray-50 rounded">
                  <span className="text-gray-700 text-sm">{combination}</span>
                  <span className="font-semibold text-orange-600">{count}</span>
                </div>
              ))}
          </div>
          {Object.keys(combinations).length === 0 && (
            <p className="text-gray-500 text-sm italic">No combinations yet</p>
          )}
        </div>
      </div>
    </div>
  );
}
