// Shown when the backend can't be reached. Distinct from "not found": the data
// is fine, the server just didn't answer, so offer a reload rather than a dead end.
function LoadError() {
  return (
    <div role="alert" className="flex flex-col items-center justify-center h-screen gap-4 bg-[#111111] text-gray-300 px-4">
      <p className="text-sm">サーバーに接続できませんでした。</p>
      <p className="max-w-xs text-center text-xs text-gray-500">
        しばらく使われていなかった場合、サーバーの起動に時間がかかることがあります。少し待ってから再読み込みしてください。
      </p>
      <button
        onClick={() => window.location.reload()}
        className="bg-[#e74c3c] hover:bg-[#c0392b] transition-colors text-white font-bold rounded px-4 py-2 text-sm"
      >
        再読み込み
      </button>
    </div>
  );
}

export default LoadError;
