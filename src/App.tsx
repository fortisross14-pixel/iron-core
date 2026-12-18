import { useGame } from './game/store';
import { WorldView } from './world/WorldView';
import { Hud, DialogBox, Toasts, ZoneBanner } from './ui/Hud';
import { Overlay } from './ui/Menus';
import { BattleScreen } from './ui/BattleScreen';
import { TitleScreen, IntroScreen, StarterScreen, EndingScreen } from './ui/Title';

export function App() {
  const g = useGame();
  if (g.screen === 'title') return <TitleScreen />;
  if (g.screen === 'intro') return <IntroScreen />;
  if (g.screen === 'starter') return <StarterScreen />;
  return (
    <div className="game">
      <WorldView />
      {g.screen === 'world' && (
        <>
          <Hud />
          <ZoneBanner />
          <Overlay />
          <DialogBox />
        </>
      )}
      {g.screen === 'battle' && g.battle && <BattleScreen key={g.battle.battle.title + g.battle.battle.enemies[0].uid} />}
      {g.screen === 'ending' && <EndingScreen />}
      <Toasts />
    </div>
  );
}
