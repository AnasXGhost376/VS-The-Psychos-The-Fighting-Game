import { RotateCcw } from 'lucide-react';
import { useEffect } from 'react';
import { audioService } from '../services/audioService';

interface ExitScreenProps {
  onReturnToMenu: () => void;
}

export function ExitScreen({ onReturnToMenu }: ExitScreenProps) {
  useEffect(() => {
    audioService.stopMusic();
  }, []);

  return (
    <div className="min-h-screen bg-[#090b10] text-zinc-100 flex items-center justify-center px-6">
      <div className="max-w-md w-full bg-[#121620] border border-white/10 rounded-xl p-8 text-center space-y-5">
        <h1 className="font-display text-4xl font-extrabold text-white">
          SESSION ENDED
        </h1>
        <p className="text-sm text-zinc-400 leading-relaxed">
          Audio has been stopped and your configured settings are saved locally. You may close this browser tab or return to the Main Menu.
        </p>
        <button
          onClick={() => {
            audioService.unlock();
            audioService.playSfx('ui_confirm');
            onReturnToMenu();
          }}
          className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-lg bg-red-600 hover:bg-red-500 text-white font-display text-lg font-bold tracking-wide cursor-pointer"
        >
          <RotateCcw className="w-4 h-4" />
          Return to Main Menu
        </button>
      </div>
    </div>
  );
}
