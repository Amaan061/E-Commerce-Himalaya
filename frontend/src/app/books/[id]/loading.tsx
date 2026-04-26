import ReviewSkeleton from '@/components/ui/ReviewSkeleton';

export default function BookDetailLoading() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 animate-pulse">
      {/* Breadcrumb */}
      <div className="flex items-center gap-2 mb-6">
        <div className="h-3 bg-gray-200 rounded w-10" />
        <div className="h-3 bg-gray-200 rounded w-3" />
        <div className="h-3 bg-gray-200 rounded w-16" />
        <div className="h-3 bg-gray-200 rounded w-3" />
        <div className="h-3 bg-gray-200 rounded w-32" />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 lg:gap-12">
        {/* Book image */}
        <div className="md:col-span-1">
          <div className="aspect-3/4 bg-gray-200 rounded-xl max-w-xs mx-auto" />
          <div className="flex justify-center mt-3">
            <div className="h-7 bg-gray-200 rounded-full w-36" />
          </div>
        </div>

        {/* Book info */}
        <div className="md:col-span-2 space-y-4">
          <div className="h-4 bg-gray-200 rounded w-24" />
          <div className="h-8 bg-gray-200 rounded w-3/4" />
          <div className="h-4 bg-gray-200 rounded w-1/3" />
          <div className="flex gap-1">
            {[1, 2, 3, 4, 5].map((i) => (
              <div key={i} className="h-4 w-4 bg-gray-200 rounded" />
            ))}
            <div className="h-4 bg-gray-200 rounded w-24 ml-2" />
          </div>
          <div className="h-10 bg-gray-200 rounded w-36" />
          <div className="flex gap-3 mt-5">
            <div className="h-10 bg-gray-200 rounded-lg w-32" />
            <div className="h-10 bg-gray-200 rounded-xl w-36" />
            <div className="h-10 w-10 bg-gray-200 rounded-xl" />
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mt-6">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="h-16 bg-gray-200 rounded-lg" />
            ))}
          </div>
          <div className="space-y-2 mt-4">
            <div className="h-4 bg-gray-200 rounded w-full" />
            <div className="h-4 bg-gray-200 rounded w-5/6" />
            <div className="h-4 bg-gray-200 rounded w-4/5" />
          </div>
        </div>
      </div>

      {/* Reviews section */}
      <div className="mt-12">
        <div className="h-6 bg-gray-200 rounded w-48 mb-6" />
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="bg-gray-100 rounded-xl h-40" />
          <div className="lg:col-span-2 space-y-4">
            {[1, 2, 3].map((i) => (
              <ReviewSkeleton key={i} />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
