'use client';

import { useUpdateCheck } from '@/hooks/useUpdateCheck';
import { Icon } from '@/components/Icon';

export function UpdateBanner() {
  const updateAvailable = useUpdateCheck();

  if (!updateAvailable) return null;

  return (
    <div className="fixed bottom-4 inset-x-0 z-50 flex justify-center px-4 pointer-events-none">
      <div className="pointer-events-auto flex items-center gap-3 bg-[#fff3d6] border-2 border-[#4a3524] text-[#4a3524] rounded-2xl px-4 py-3 shadow-2xl max-w-sm w-full animate-bounce-in">
        <Icon name="refresh" size={20} className="shrink-0" />
        <span className="text-sm flex-1 leading-snug">
          新しいバージョンがあります
        </span>
        <button
          type="button"
          onClick={() => window.location.reload()}
          className="shrink-0 bg-[#2f8c43] hover:bg-[#246b33] active:scale-95 text-[#fffaf0] text-xs font-bold px-3 py-1.5 rounded-xl transition-all"
        >
          更新する
        </button>
      </div>
    </div>
  );
}
