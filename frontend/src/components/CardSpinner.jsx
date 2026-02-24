export default function CardSpinner() {
  return (
    <div className="flex items-center justify-center py-8">
      <div className="relative w-10 h-10">
        {/* Outer static ring */}
        <div className="absolute inset-0 rounded-full border-3 border-gray-200 dark:border-gray-700"></div>
        
        {/* Animated inner ring */}
        <div className="absolute inset-0 rounded-full border-3 border-transparent border-t-blue-500 border-r-blue-500 animate-spin"></div>
      </div>
    </div>
  );
}
