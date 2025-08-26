import React, { useState } from 'react';
import CameraTest from './CameraTest';
import MicrophoneTest from './MicrophoneTest';
import NetworkTest from './NetworkTest';

type TestType = 'camera' | 'microfone' | 'rede' | 'result';

function App() {
  const [screen, setScreen] = useState<TestType>('camera');
  const [testDurations, setTestDurations] = useState<{ tipo_teste: string; duracao_teste: number }[]>([]);

  const handleFinish = (tipo: TestType) => (duration: number) => {
    setTestDurations([...testDurations, { tipo_teste: tipo, duracao_teste: duration }]);
    if (tipo === 'camera') setScreen('microfone');
    else if (tipo === 'microfone') setScreen('rede');
    else if (tipo === 'rede') setScreen('result');
  };

  if (screen === 'result') {
    return (
      <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center p-4">
        <h2 className="text-2xl font-bold mb-6">Resultados dos testes</h2>
        <pre className="bg-white rounded-xl shadow p-6 mb-6 text-left w-full max-w-xl overflow-x-auto">
          {JSON.stringify(testDurations, null, 2)}
        </pre>
        <button className="bg-blue-600 text-white rounded-full px-6 py-2 hover:bg-blue-700 transition" onClick={() => { setScreen('camera'); setTestDurations([]); }}>
          Refazer Testes
        </button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
      {screen === 'camera' && <CameraTest onFinish={handleFinish('camera')} />}
      {screen === 'microfone' && <MicrophoneTest onFinish={handleFinish('microfone')} />}
      {screen === 'rede' && <NetworkTest onFinish={handleFinish('rede')} />}
    </div>
  );
}

export default App;