import React, { useState, useEffect } from 'react';
import WordExample from './components/WordExample';
import GamePage from './pages/GamePage';
import LoadingScreen from './components/LoadingScreen';

export default function App() {
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Simulate a loading process
    const timer = setTimeout(() => {
      setIsLoading(false);
    }, 3000); // Adjust time as needed

    return () => clearTimeout(timer);
  }, []);

  return (
    <div>
      <LoadingScreen isLoading={isLoading} />
      {!isLoading && (
        <div className="min-h-screen bg-slate-50 p-6">
          <header className="max-w-3xl mx-auto">
            <h1 className="text-3xl font-bold">🌱 Bridging Roots - Demo</h1>
            <p className="text-sm text-slate-600">A starter scaffold for 2D game prototypes (Phaser integrated).</p>
          </header>

          <main className="max-w-3xl mx-auto mt-6 space-y-6">
            <section className="bg-white p-4 rounded shadow">
              <h2 className="font-semibold">Random SENĆOŦEN word</h2>
              <WordExample />
            </section>

            <section className="bg-white p-4 rounded shadow">
              <h2 className="font-semibold">Phaser Demo</h2>
              <GamePage />
            </section>
          </main>
        </div>
      )}
    </div>
  );
}
