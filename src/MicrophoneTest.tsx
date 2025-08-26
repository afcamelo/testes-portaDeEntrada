import React, { useRef, useState } from 'react';

const TEST_DURATION = 3; // segundos;

export default function MicrophoneTest({ onFinish }: { onFinish: (duration: number) => void }) {
  const [progress, setProgress] = useState(0);

  const [ready, setReady] = useState(false);
  const [timerStart, setTimerStart] = useState<number | null>(null);
  const [preTestDuration, setPreTestDuration] = useState<number | null>(null);
  const [audioUrl, setAudioUrl] = useState('');
  const [micActive, setMicActive] = useState(false);
  const [micError, setMicError] = useState('');
  const [testDone, setTestDone] = useState(false);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);

  const handleReady = () => {
    setReady(true);
    setTimerStart(performance.now());
    setTestDone(false);
    setPreTestDuration(null);
  };
  const [testDuration, setTestDuration] = useState<number | null>(null);
  const handleStartTest = async () => {
    setMicError('');
    setAudioUrl('');
    if (micActive) return;
    // Calcular tempo de preparação
    if (timerStart) {
      const prepDuration = (performance.now() - timerStart) / 1000;
      setPreTestDuration(prepDuration);
    }
    setProgress(0);
    let elapsed = 0;
    const intervalId = setInterval(() => {
      elapsed += 0.1;
      setProgress(Math.min(100, (elapsed / TEST_DURATION) * 100));
      if (elapsed >= TEST_DURATION) {
        clearInterval(intervalId);
      }
    }, 100);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      mediaRecorderRef.current = new window.MediaRecorder(stream);
      audioChunksRef.current = [];
      mediaRecorderRef.current.ondataavailable = (e: BlobEvent) => {
        audioChunksRef.current.push(e.data);
      };
      mediaRecorderRef.current.onstop = () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
        setAudioUrl(URL.createObjectURL(audioBlob));
        setMicActive(false);
        setTestDone(true);
        setProgress(100);
        if (timerStart) {
          const duration = (performance.now() - timerStart) / 1000;
          setTestDuration(duration);
        }
        stream.getTracks().forEach(track => track.stop());
      };
      mediaRecorderRef.current.start();
      setMicActive(true);
      setReady(false);
      setTimeout(() => {
        mediaRecorderRef.current?.stop();
      }, TEST_DURATION * 1000);
    } catch (err) {
      setMicError('Não foi possível acessar o microfone.');
      setMicActive(false);
      setProgress(0);
    }
  };
  // Barra de progresso
  const ProgressBar = ({ value }: { value: number }) => (
    <div style={{ width: '100%', height: '12px', background: '#eee', borderRadius: '8px', margin: '16px 0' }}>
      <div style={{ width: `${value}%`, height: '100%', background: '#6c2eb6', borderRadius: '8px', transition: 'width 0.2s' }} />
    </div>
  );

  return (
  <div className="network-card">
      <h2 className="text-lg font-semibold mb-4">Teste de Microfone</h2>
      {!ready && !micActive && !testDone ? (
        <>
          <p className="mb-6 text-gray-700">Pronto para o teste?</p>
          <button className="bg-blue-600 text-white rounded-full px-6 py-2 mb-4 hover:bg-blue-700 transition" onClick={handleReady}>
            SIM
          </button>
        </>
      ) : null}
      {ready && !micActive && !testDone && (
        <>
          <button className="bg-blue-600 text-white rounded-full px-6 py-2 mb-4 hover:bg-blue-700 transition" onClick={handleStartTest}>
            Começar Teste de Microfone
          </button>
        </>
      )}
      {/* Barra de progresso durante o teste */}
      {(!testDone && !micError && !ready && !micActive) ? null : (micActive && !testDone) ? <ProgressBar value={progress} /> : null}
      {micActive && (
        <button className="bg-blue-600 text-white rounded-full px-6 py-2 mb-4" disabled>
          Gravando...
        </button>
      )}
      <div className="w-full flex justify-center">
        {audioUrl && (<audio controls src={audioUrl} className="mt-2" />)}
      </div>
      {micError && (
        <>
          <p className="text-red-500 mt-2">{micError}</p>
          <button className="mt-6 bg-green-600 text-white rounded-full px-6 py-2 hover:bg-green-700 transition" onClick={() => { setTestDone(false); onFinish(0); }}>
            Ir para o próximo teste
          </button>
        </>
      )}
      {testDone && !micError && (
        <>
          <div className="w-full flex flex-col items-center mt-4">
            <p className="text-green-700 font-bold mb-2">Áudio gravado com sucesso!</p>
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
