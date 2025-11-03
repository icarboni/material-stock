interface CategoryCounts {
  combinations: Record<string, number>;
}

interface CategoryStatsProps {
  categoryCounts: CategoryCounts;
  productCount?: Record<string, number>;
}

export default function CategoryStats({ categoryCounts, productCount }: CategoryStatsProps) {
  const { combinations } = categoryCounts;

  return (
    <div className="bg-white rounded-lg shadow p-6">
      <div className="flex flex-col lg:grid-cols-2 gap-6">
        {/* Product Count */}
        <div>
          <div className="flex flex-row flex-wrap gap-2 justify-between">
            {productCount &&
              Object.entries(productCount).map(
                ([count, quantity]: [string, number]) => (
                  <div
                    key={count}
                    className="flex flex-1 flex-col justify-between items-center p-4 bg-pink-100 rounded"
                  >
                    <span className="font-bold text-black">
                      {count == "TWENTY_FOUR"
                        ? "Calendario 24"
                        : "Calendario 12"}
                    </span>
                    <span className="text-black">{quantity}</span>
                  </div>
                )
              )}
          </div>
        </div>

        {/* Combination Counts */}
        <div>
          <div className="flex xl:flex-row flex-col space-y-2 gap-1">
            {Object.entries(combinations)
              .sort(([, a], [, b]) => b - a) // Sort by count descending
              .map(([combination, count]) => (
                <div
                  key={combination}
                  className="flex xl:flex-col flex-row flex-1 justify-between items-center p-2 bg-gray-50 rounded"
                >
                  <span className="font-bold text-black text-sm">
                    {combination}
                  </span>
                  <span className="text-black-800">{count}</span>
                </div>
              ))}
          </div>
        </div>
      </div>
    </div>
  );
}
