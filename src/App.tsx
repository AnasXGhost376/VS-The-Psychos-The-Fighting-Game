import { useState } from 'react';
import { ExitScreen } from './components/ExitScreen';
import { FightView } from './components/FightView';
import { HowToPlay } from './components/HowToPlay';
import { MainMenu } from './components/MainMenu';
import { MiniGamesMenu } from './components/MiniGamesMenu';
import { OptionsScreen } from './components/OptionsScreen';
import { SnakeGame } from './components/SnakeGame';
import { SurvivalSetup } from './components/SurvivalSetup';
import { TetrisGame } from './components/TetrisGame';
import { TitleMenu } from './components/TitleMenu';
import { TrainingSetup } from './components/TrainingSetup';
import { VersusScreen } from './components/VersusScreen';
import { VersusSetup } from './components/VersusSetup';
import { WatchSetup } from './components/WatchSetup';
import { OfflineIndicator } from './components/OfflineIndicator';
import { MatchConfig, PlayerCount, ScreenId } from './types/game';

export default function App() {
  const [screen, setScreen] = useState<ScreenId>('title_menu');
  const [activeMatchConfig, setActiveMatchConfig] = useState<MatchConfig | null>(null);
  const [lastVersusScreen, setLastVersusScreen] = useState<'versus_setup' | 'quick_versus_setup'>('versus_setup');
  const [miniGamePlayers, setMiniGamePlayers] = useState<PlayerCount>(1);

  const navigate = (nextScreen: ScreenId) => {
    if (nextScreen === 'title_menu') {
      setActiveMatchConfig(null);
    }
    setScreen(nextScreen);
  };

  const startMatch = (config: MatchConfig) => {
    setActiveMatchConfig(config);
    setScreen(config.isTutorial ? 'fight' : 'versus_screen');
  };

  const getCharSelectScreen = (mode: MatchConfig['mode']): ScreenId => {
    switch (mode) {
      case 'training':
        return 'training_setup';
      case 'survival':
        return 'survival_setup';
      case 'watch':
        return 'watch_setup';
      case 'versus':
      default:
        return lastVersusScreen;
    }
  };

  return (
    <div className="min-h-screen bg-[#07090d] text-zinc-100">
      {screen === 'title_menu' && (
        <TitleMenu onStart={() => navigate('main_menu')} />
      )}

      {screen === 'main_menu' && <MainMenu onNavigate={navigate} />}

      {screen === 'versus_setup' && (
        <VersusSetup
          onBack={() => setScreen('main_menu')}
          onStartMatch={(cfg) => {
            setLastVersusScreen('versus_setup');
            startMatch(cfg);
          }}
        />
      )}

      {screen === 'quick_versus_setup' && (
        <VersusSetup
          isQuickVersus
          onBack={() => setScreen('main_menu')}
          onStartMatch={(cfg) => {
            setLastVersusScreen('quick_versus_setup');
            startMatch(cfg);
          }}
        />
      )}

      {screen === 'survival_setup' && (
        <SurvivalSetup
          onBack={() => setScreen('main_menu')}
          onStartSurvival={startMatch}
        />
      )}

      {screen === 'watch_setup' && (
        <WatchSetup
          onBack={() => setScreen('main_menu')}
          onStartWatch={startMatch}
        />
      )}

      {screen === 'training_setup' && (
        <TrainingSetup
          onBack={() => setScreen('main_menu')}
          onStartTraining={startMatch}
        />
      )}

      {screen === 'minigames_menu' && (
        <MiniGamesMenu
          onBack={() => setScreen('main_menu')}
          onLaunchSnake={(players) => {
            setMiniGamePlayers(players);
            setScreen('minigame_snake');
          }}
          onLaunchTetris={(players) => {
            setMiniGamePlayers(players);
            setScreen('minigame_tetris');
          }}
        />
      )}

      {screen === 'minigame_snake' && (
        <SnakeGame
          players={miniGamePlayers}
          onBackToMiniGames={() => setScreen('minigames_menu')}
          onBackToMainMenu={() => setScreen('main_menu')}
        />
      )}

      {screen === 'minigame_tetris' && (
        <TetrisGame
          players={miniGamePlayers}
          onBackToMiniGames={() => setScreen('minigames_menu')}
          onBackToMainMenu={() => setScreen('main_menu')}
        />
      )}

      {screen === 'how_to_play' && (
        <HowToPlay onBack={() => setScreen('main_menu')} />
      )}

      {screen === 'options' && (
        <OptionsScreen onBack={() => setScreen('main_menu')} />
      )}

      {screen === 'exit' && (
        <ExitScreen onReturnToMenu={() => navigate('title_menu')} />
      )}

      {screen === 'versus_screen' && activeMatchConfig && (
        <VersusScreen
          matchConfig={activeMatchConfig}
          onComplete={() => setScreen('fight')}
        />
      )}

      {screen === 'fight' && activeMatchConfig && (
        <FightView
          matchConfig={activeMatchConfig}
          onUpdateMatchConfig={setActiveMatchConfig}
          onExitToCharSelect={() =>
            setScreen(getCharSelectScreen(activeMatchConfig.mode))
          }
          onExitToMainMenu={() => setScreen('main_menu')}
        />
      )}

      <OfflineIndicator />
    </div>
  );
}
