import { useEffect, useState } from 'react';

function LoadingScreen() {
  const [slow, setSlow] = useState(false);

  // The free-tier backend sleeps when idle and takes about a minute to wake;
  // explain the wait instead of leaving the user staring at a spinner.
  useEffect(() => {
    const timer = setTimeout(() => setSlow(true), 3000);
    return () => clearTimeout(timer);
  }, []);

  return (
    <div role="status" className="flex flex-col items-center justify-center h-screen gap-4 bg-[#111111] text-gray-300">
      <div className="h-8 w-8 animate-spin rounded-full border-2 border-gray-600 border-t-[#e74c3c]" />
      <p className="text-sm">読み込み中…</p>
      {slow && (
        <p className="max-w-xs px-4 text-center text-xs text-gray-500">
          サーバーを起動しています。しばらく使われていなかった場合、1分ほどかかることがあります。
        </p>
      )}
    </div>
  );
}

export default LoadingScreen;
