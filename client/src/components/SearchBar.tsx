import { useState } from "react";
import { Search, X } from "lucide-react";

interface SearchBarProps {
  placeholder?: string;
  value: string;
  onChange: (value: string) => void;
  onClear?: () => void;
  className?: string;
}

export default function SearchBar({ 
  placeholder = "Search...", 
  value, 
  onChange, 
  onClear,
  className = ""
}: SearchBarProps) {
  const [isFocused, setIsFocused] = useState(false);

  const handleClear = () => {
    onChange("");
    if (onClear) onClear();
  };

  return (
    <div className={`relative ${className}`}>
      <Search 
        className={`absolute left-3 top-1/2 transform -translate-y-1/2 transition-colors ${
          isFocused ? "text-blue-500" : "text-gray-400"
        }`} 
        size={20} 
      />
      <input
        type="text"
        placeholder={placeholder}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onFocus={() => setIsFocused(true)}
        onBlur={() => setIsFocused(false)}
        className={`w-full pl-10 pr-10 py-3 border rounded-lg focus:outline-none focus:ring-2 transition-all ${
          isFocused 
            ? "border-blue-500 focus:ring-blue-500" 
            : "border-gray-200 focus:ring-blue-500"
        }`}
      />
      {value && (
        <button
          onClick={handleClear}
          className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
        >
          <X size={16} />
        </button>
      )}
    </div>
  );
}