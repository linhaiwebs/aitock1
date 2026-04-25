import { useState, useEffect, useRef } from 'react';
import ModernGradientBackground from '../components/ModernGradientBackground';
import AnimatedAILogo from '../components/AnimatedAILogo';
import FormContainer from '../components/FormContainer';
import ModernStockInput from '../components/ModernStockInput';
import ModernActionButton from '../components/ModernActionButton';
import InlineLoadingScene from '../components/InlineLoadingScene';
import DiagnosisModal from '../components/DiagnosisModal';
import ApiStatsDisplay from '../components/ApiStatsDisplay';
import { DiagnosisState } from '../types/diagnosis';
import { useUrlParams } from '../hooks/useUrlParams';
import { apiClient } from '../lib/apiClient';
import { userTracking } from '../lib/userTracking';
import { trackConversion, trackDiagnosisButtonClick, trackConversionButtonClick } from '../lib/googleTracking';

const FIXED_DIAGNOSIS_TEXT = `## AI分析レポート

### 総合評価
当該銘柄について、AIによるデータ分析を実施いたしました。以下の分析結果は参考情報としてご活用ください。

### テクニカル分析
現在のチャートパターンから、短期・中期・長期の各トレンドについて分析を行っています。移動平均線、RSI、ボリューム等の指標を総合的に判断しております。

### ファンダメンタルズ分析
企業の財務状況、業績推移、業界動向等を踏まえた分析を実施しています。PER、PBR、配当利回り等の指標を考慮しております。

### 今後の見通し
市場環境や業界動向を踏まえ、中長期的な視点からの分析を提供しています。リスク要因についても併せて確認することをお勧めいたします。

### 注意事項
- 本分析は参考情報の提供のみを目的としており、投資勧誘を意図するものではありません
- 投資に関する最終的な判断は、ご自身の責任にてお願いいたします
- 過去の実績は将来の成果を保証するものではありません`;

const diagnosisRecords = [
  { time: '2分前', stock: 'トヨタ自動車', icon: '👨' },
  { time: '5分前', stock: 'ソニーグループ', icon: '👩' },
  { time: '8分前', stock: '任天堂', icon: '👨' },
  { time: '12分前', stock: 'ソフトバンクグループ', icon: '👩' },
  { time: '15分前', stock: 'キーエンス', icon: '👨' },
  { time: '18分前', stock: '三菱UFJ', icon: '👩' },
  { time: '22分前', stock: 'ファーストリテイリング', icon: '👨' },
  { time: '25分前', stock: '東京エレクトロン', icon: '👩' },
  { time: '28分前', stock: 'リクルート', icon: '👨' },
  { time: '32分前', stock: 'KDDI', icon: '👩' },
];

export default function RefactoredHome() {
  const urlParams = useUrlParams();
  const [inputValue, setInputValue] = useState('');
  const [error, setError] = useState<string | null>(null);

  const [diagnosisState, setDiagnosisState] = useState<DiagnosisState>('initial');
  const [analysisResult, setAnalysisResult] = useState<string>('');
  const [diagnosisStartTime, setDiagnosisStartTime] = useState<number>(0);
  const [loadingProgress, setLoadingProgress] = useState<number>(0);
  const [showLoadingScene, setShowLoadingScene] = useState<boolean>(false);
  const progressIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const [showAdDisclaimer, setShowAdDisclaimer] = useState<boolean>(false);

  useEffect(() => {
    if (urlParams.code) {
      setInputValue(urlParams.code);
      setShowAdDisclaimer(true);
    } else {
      setInputValue('');
      setShowAdDisclaimer(false);
    }
  }, [urlParams.code]);

  useEffect(() => {
    return () => {
      if (progressIntervalRef.current) {
        clearInterval(progressIntervalRef.current);
      }
    };
  }, []);

  const runDiagnosis = async () => {
    if (diagnosisState !== 'initial') return;
    if (!inputValue) return;

    trackDiagnosisButtonClick();

    setDiagnosisState('connecting');
    setDiagnosisStartTime(Date.now());
    setAnalysisResult('');
    setLoadingProgress(0);
    setShowLoadingScene(true);

    const minimumLoadingTime = 2000;
    const startTime = Date.now();

    if (progressIntervalRef.current) {
      clearInterval(progressIntervalRef.current);
    }

    progressIntervalRef.current = setInterval(() => {
      setLoadingProgress((prev) => {
        if (prev < 85) {
          return prev + Math.random() * 15;
        } else if (prev < 95) {
          return prev + Math.random() * 2;
        }
        return prev;
      });
    }, 100);

    // Use fixed diagnosis text instead of API call
    const elapsedTime = Date.now() - startTime;
    const remainingTime = Math.max(0, minimumLoadingTime - elapsedTime);

    setTimeout(() => {
      if (progressIntervalRef.current) {
        clearInterval(progressIntervalRef.current);
        progressIntervalRef.current = null;
      }
      setLoadingProgress(100);

      setTimeout(() => {
        setShowLoadingScene(false);
        setAnalysisResult(FIXED_DIAGNOSIS_TEXT);
        setDiagnosisState('results');

        const durationMs = Date.now() - diagnosisStartTime;
        userTracking.trackDiagnosisClick({
          stockCode: inputValue,
          stockName: inputValue,
          durationMs: durationMs
        });
      }, 300);
    }, remainingTime);
  };

  const handleLineConversion = async () => {
    try {
      trackConversionButtonClick();

      const response = await apiClient.get('/api/line-redirects/select');

      if (!response.ok) {
        console.error('Failed to get LINE redirect link');
        return;
      }

      const data = await response.json();

      if (!data.success || !data.link) {
        console.error('No active LINE redirect links available');
        return;
      }

      const lineUrl = data.link.redirect_url;

      const sessionId = userTracking.getSessionId();
      console.log('Tracking conversion for session:', sessionId);

      trackConversion();

      if (navigator.sendBeacon) {
        const trackingData = JSON.stringify({
          sessionId: sessionId,
          eventType: 'conversion',
          gclid: urlParams.gclid,
          eventData: {
            conversion_time: new Date().toISOString()
          }
        });
        const blob = new Blob([trackingData], { type: 'application/json' });
        const sent = navigator.sendBeacon('/api/tracking/event', blob);
        console.log('SendBeacon conversion tracking sent:', sent);
      } else {
        await userTracking.trackConversion({
          gclid: urlParams.gclid
        });
        console.log('Fallback conversion tracking completed');
      }

      console.log('LINE conversion tracked successfully');

      window.location.href = lineUrl;
    } catch (error) {
      console.error('LINE conversion error:', error);
    }
  };


  const closeModal = () => {
    setDiagnosisState('initial');
    setAnalysisResult('');
    setLoadingProgress(0);
    setShowLoadingScene(false);
    setDiagnosisStartTime(0);
    setError(null);
    setInputValue('');

    if (progressIntervalRef.current) {
      clearInterval(progressIntervalRef.current);
      progressIntervalRef.current = null;
    }
  };

  return (
    <div className="min-h-screen relative flex flex-col">
      <ModernGradientBackground />

      <div className="relative z-10 flex-1 flex flex-col">
        <ApiStatsDisplay />

        {!showLoadingScene ? (
          <div className="flex-1 flex flex-col">
            <div className="flex-[6] flex flex-col items-center justify-center px-4">
              <AnimatedAILogo />
            </div>

            <div className="w-[95%] mx-auto mb-2">
              <div className="overflow-hidden bg-transparent border border-slate-light/30 py-2 shadow-lg rounded-xl backdrop-blur-sm">
                <div className="animate-scroll-left whitespace-nowrap inline-block">
                  {[...diagnosisRecords, ...diagnosisRecords, ...diagnosisRecords].map((record, index) => (
                    <span key={index} className="inline-flex items-center mx-4 text-white">
                      <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-white/20 mr-2 text-sm">
                        {record.icon}
                      </span>
                      <span className="text-sm font-medium mr-2 text-accent-amber-light">{record.time}</span>
                      <span className="text-sm font-bold mr-2">{record.stock}</span>
                      <span className="text-xs bg-white/20 px-2 py-0.5 rounded-full">分析情報取得</span>
                    </span>
                  ))}
                </div>
              </div>
            </div>

            <div className="flex-[4] flex flex-col justify-end">
              <FormContainer>
                <ModernStockInput
                  value={inputValue}
                  onChange={setInputValue}
                />

                {error && diagnosisState !== 'error' && (
                  <div className="bg-red-50 border border-red-200 rounded-xl p-3 text-center animate-fadeIn mt-4">
                    <p className="text-red-600 text-sm font-semibold">{error}</p>
                  </div>
                )}

                {diagnosisState === 'initial' && (
                  <ModernActionButton onClick={runDiagnosis} disabled={!inputValue} isFromAd={showAdDisclaimer} />
                )}

                {diagnosisState === 'error' && (
                  <div className="bg-red-50 border border-red-200 rounded-xl p-4 text-center animate-fadeIn mt-4">
                    <h3 className="text-lg font-bold text-red-600 mb-2">分析エラー</h3>
                    <p className="text-red-600 text-sm mb-4 whitespace-pre-line">{error}</p>
                    <button
                      onClick={() => {
                        setDiagnosisState('initial');
                        setError(null);
                      }}
                      className="px-6 py-3 bg-gray-900 text-white font-bold rounded-xl transition-all shadow-lg hover:opacity-90"
                    >
                      もう一度試す
                    </button>
                  </div>
                )}
              </FormContainer>
            </div>
          </div>
        ) : (
          <div className="flex-1 flex items-center justify-center">
            <InlineLoadingScene isVisible={showLoadingScene} />
          </div>
        )}
      </div>

      <DiagnosisModal
        isOpen={diagnosisState === 'streaming' || diagnosisState === 'results'}
        onClose={closeModal}
        analysis={analysisResult}
        stockCode={inputValue}
        stockName={inputValue}
        onLineConversion={handleLineConversion}
        isStreaming={diagnosisState === 'streaming'}
        isConnecting={diagnosisState === 'connecting'}
      />
    </div>
  );
}
