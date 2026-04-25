interface ModernStockInputProps {
  value: string;
  onChange: (value: string) => void;
}

export default function ModernStockInput({ value, onChange }: ModernStockInputProps) {
  return (
    <div className="relative w-full animate-fadeIn" style={{ animationDelay: '0.1s' }}>
      <div className="relative">
        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="例: 7203 / コード検索"
          className="w-full px-4 py-3 text-base text-gray-900 bg-[#F4F4F4] rounded-xl border-0 focus:ring-2 focus:ring-gray-300 focus:outline-none placeholder-gray-400 transition-all duration-200"
          style={{ height: '52px' }}
        />
      </div>
    </div>
  );
}
