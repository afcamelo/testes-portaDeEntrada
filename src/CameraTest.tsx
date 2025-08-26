
import React, { useRef, useState } from 'react';
  const TEST_DURATION = 3; // segundos

export default function CameraTest({ onFinish }: { onFinish: (duration: number) => void }) {
  const [progress, setProgress] = useState(0);

  const [ready, setReady] = useState(false);
  const [timerStart, setTimerStart] = useState<number | null>(null);
  const [preTestDuration, setPreTestDuration] = useState<number | null>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [cameraActive, setCameraActive] = useState(false);
  const [cameraError, setCameraError] = useState('');
  const [testDone, setTestDone] = useState(false);
  const [testDuration, setTestDuration] = useState<number | null>(null);

  const handleReady = () => {
    setReady(true);
    setTimerStart(performance.now());
    setTestDone(false);
    setPreTestDuration(null);
  };
  const handleStartTest = async () => {
    setCameraError('');
    if (cameraActive) return;
    // Calcular tempo de preparação
    if (timerStart) {
      const prepDuration = (performance.now() - timerStart) / 1000;
      setPreTestDuration(prepDuration);
    }
    setProgress(0);
  let intervalId: number;
    let elapsed = 0;
    intervalId = setInterval(() => {
      elapsed += 0.1;
      setProgress(Math.min(100, (elapsed / TEST_DURATION) * 100));
      if (elapsed >= TEST_DURATION) {
        clearInterval(intervalId);
      }
    }, 100);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        setTimeout(() => {
          setCameraActive(true);
          setTestDone(true);
          setProgress(100);
          if (timerStart) {
            const duration = (performance.now() - timerStart) / 1000;
            setTestDuration(duration);
          }
        }, TEST_DURATION * 1000);
      }
    } catch (err) {
      setCameraError('Não foi possível acessar a câmera.');
      setProgress(0);
    }
    setReady(false);
  };
  // Barra de progresso
  const ProgressBar = ({ value }: { value: number }) => (
    <div style={{ width: '100%', height: '12px', background: '#eee', borderRadius: '8px', margin: '16px 0' }}>
      <div style={{ width: `${value}%`, height: '100%', background: '#6c2eb6', borderRadius: '8px', transition: 'width 0.2s' }} />
    </div>
  );

  return (
  <div className="network-card">
      <h2 className="text-lg font-semibold mb-4">Teste de Câmera</h2>
      {!ready && !cameraActive && !testDone ? (
        <>
          <p className="mb-6 text-gray-700">Pronto para o teste?</p>
          <button className="bg-blue-600 text-white rounded-full px-6 py-2 mb-4 hover:bg-blue-700 transition" onClick={handleReady}>
            SIM
          </button>
        </>
      ) : null}
      {ready && !cameraActive && !testDone && (
        <>
          <button className="bg-blue-600 text-white rounded-full px-6 py-2 mb-4 hover:bg-blue-700 transition" onClick={handleStartTest}>
            Começar Teste de Câmera
          </button>
        </>
      )}
      {/* Barra de progresso durante o teste */}
      {(!testDone && !cameraError && !ready && !cameraActive) ? null : (cameraActive && !testDone) ? <ProgressBar value={progress} /> : null}
      {cameraActive && (
        <button className="bg-blue-600 text-white rounded-full px-6 py-2 mb-4" disabled>
          Câmera Ativa
        </button>
      )}
      <div className="w-full flex justify-center">
        <video ref={videoRef} autoPlay playsInline className="w-48 h-32 bg-black rounded mt-2" />
      </div>
      {cameraError && (
        <>
          <p className="text-red-500 mt-2">{cameraError}</p>
          <button className="mt-6 bg-green-600 text-white rounded-full px-6 py-2 hover:bg-green-700 transition" onClick={() => { setTestDone(false); onFinish(0); }}>
            Ir para o próximo teste
          </button>
        </>
      )}
      {testDone && !cameraError && (
        <>
          <div className="w-full flex flex-col items-center mt-4">
            <p className="text-green-700 font-bold mb-2">Câmera ativada com sucesso!</p>
            {preTestDuration !== null && (
              <p className="text-gray-700 mb-2">Tempo de preparação: {preTestDuration.toFixed(2)} segundos</p>
            )}
            {testDuration !== null && (
              <p className="text-gray-700 mb-2">Duração do teste: {testDuration.toFixed(2)} segundos</p>
            )}
          </div>
          <button className="mt-6 bg-green-600 text-white rounded-full px-6 py-2 hover:bg-green-700 transition" onClick={() => { setTestDone(false); if (preTestDuration !== null) onFinish(preTestDuration); }}>
            Ir para o próximo teste
          </button>
        </>
      )}
    </div>
  );
}
