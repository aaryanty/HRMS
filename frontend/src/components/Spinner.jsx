export default function Spinner({ message = "Loading..." }) {
  return (
    <div className="flex flex-col items-center justify-center py-12">
      <div className="relative w-16 h-16 mb-4">
        {/* Outer ring - static */}
        <div className="absolute inset-0 rounded-full border-4 border-gray-200 dark:border-gray-700"></div>
        
        {/* Spinning gradient border */}
        <div className="absolute inset-0 rounded-full border-4 border-transparent border-t-blue-500 border-r-blue-500 animate-spin"></div>
        
        {/* Inner counter-rotating ring for depth */}
        <div className="absolute inset-2 rounded-full border-2 border-transparent border-l-purple-400 animate-spin-reverse opacity-70"></div>
      </div>
      <p className="text-center text-gray-500 dark:text-gray-400 font-medium text-sm">{message}</p>
    </div>
  );
}
