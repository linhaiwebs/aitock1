import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';

export default function AdVisitorNotice() {
  const [searchParams] = useSearchParams();
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const hasAdParam = searchParams.has('code') || searchParams.has('q');
    setIsVisible(hasAdParam);
  }, [searchParams]);

  if (!isVisible) return null;

  return (
    <div className="mt-8 mb-4 p-4 bg-blue-50 border-2 border-blue-200 rounded-xl animate-fadeIn">
      <div className="flex items-start gap-2 mb-2">
        <div className="flex-shrink-0 w-5 h-5 bg-blue-500 rounded-full flex items-center justify-center text-white text-xs font-bold mt-0.5">
          i
        </div>
        <div className="flex-1">
          <p className="text-sm font-bold text-blue-900 mb-1">広告からのご訪問</p>
          <p className="text-xs text-blue-800 leading-relaxed">
            Google広告経由でお越しいただきありがとうございます。銘柄コードが自動入力されていますので、上部の「情報分析を開始」ボタンをクリックしてAI情報分析を開始してください。
          </p>
        </div>
      </div>
      <div className="mt-3 pt-3 border-t border-blue-200">
        <p className="text-xs text-blue-700">
          <span className="font-semibold">重要：</span>本サービスは情報提供のみを目的としており、投資の推奨・助言ではありません。投資判断は必ずご自身の責任で行ってください。
        </p>
      </div>
    </div>
  );
}
