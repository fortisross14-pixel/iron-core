import { useEffect } from 'react';
import { useGame } from './state/GameStore';
import { IntroScreen } from './screens/IntroScreen';
import { NamingScreen } from './screens/NamingScreen';
import { FactionScreen } from './screens/FactionScreen';
import { TownScreen } from './screens/TownScreen';
import { LocationScreen } from './screens/LocationScreen';
import { BattleSetupScreen } from './screens/BattleSetupScreen';
import { CombatScreen } from './screens/CombatScreen';
import { PostFightScreen } from './screens/PostFightScreen';
import { StableScreen } from './screens/StableScreen';
import { AssignItemScreen } from './screens/AssignItemScreen';
import { RankingScreen } from './screens/RankingScreen';
import { MedalsScreen } from './screens/MedalsScreen';
import { MeScreen } from './screens/MeScreen';
import { TournamentBetweenScreen } from './screens/TournamentBetweenScreen';
import { LearnMoveScreen } from './screens/LearnMoveScreen';
import { LevelUpScreen } from './screens/LevelUpScreen';
import { CaptureChoiceScreen } from './screens/CaptureChoiceScreen';
import { DialogOverlay } from './components/DialogOverlay';
import { Toast } from './components/Toast';
import { BottomNav } from './components/BottomNav';

/**
 * Scene router. Each scene has one top-level component.
 * The DialogOverlay and Toast are always mounted on top.
 */
export function App() {
  const { state, dispatch } = useGame();

  // ROUTING PRIORITY after a fight ends:
  //   1. Level-up announcements (overlay, no scene change — highest priority)
  //   2. Move-learn prompts (scene = 'learnMove')
  //   3. Capture choice (scene = 'captureChoice')
  //   4. Return to location/town
  // Each effect waits for all higher-priority queues to drain first.

  // Priority 2: move-learn queue
  useEffect(() => {
    if (state.pendingMoveLearns.length > 0
        && state.pendingLevelUps.length === 0
        && state.scene !== 'learnMove'
        && state.scene !== 'combat'
        && state.scene !== 'postfight'
        && state.scene !== 'battleSetup') {
      dispatch({ type: 'GO_SCENE', scene: 'learnMove' });
    }
    // When move-learn queue empties, route onward — but only if no capture
    // is pending (let the capture effect handle that).
    if (state.pendingMoveLearns.length === 0
        && state.scene === 'learnMove'
        && !state.pendingCapture) {
      dispatch({ type: 'GO_SCENE', scene: 'town' });
    }
  }, [state.pendingMoveLearns.length, state.pendingLevelUps.length, state.scene, state.pendingCapture, dispatch]);

  // Priority 3: capture/salvage prompt
  useEffect(() => {
    if (state.pendingCapture
        && state.pendingLevelUps.length === 0
        && state.pendingMoveLearns.length === 0
        && state.scene !== 'captureChoice'
        && state.scene !== 'combat'
        && state.scene !== 'postfight'
        && state.scene !== 'naming') {
      dispatch({ type: 'GO_SCENE', scene: 'captureChoice' });
    }
    if (!state.pendingCapture && state.scene === 'captureChoice') {
      dispatch({ type: 'GO_SCENE', scene: 'location' });
    }
  }, [state.pendingCapture, state.pendingLevelUps.length, state.pendingMoveLearns.length, state.scene, dispatch]);

  // Priority 4: after post-fight rewards applied, wait for ALL queues to
  // drain, then route off the postfight scene.
  useEffect(() => {
    if (state.scene === 'postfight'
        && state.postFight === null
        && state.pendingLevelUps.length === 0
        && state.pendingMoveLearns.length === 0) {
      if (state.pendingCapture) {
        dispatch({ type: 'GO_SCENE', scene: 'captureChoice' });
      } else {
        dispatch({ type: 'GO_SCENE', scene: 'location' });
      }
    }
  }, [state.scene, state.postFight, state.pendingLevelUps.length, state.pendingMoveLearns.length, state.pendingCapture, dispatch]);

  let body;
  switch (state.scene) {
    case 'intro':         body = <IntroScreen />; break;
    case 'naming':        body = <NamingScreen />; break;
    case 'faction_pick':  body = <FactionScreen />; break;
    case 'town':          body = <TownScreen />; break;
    case 'location':      body = <LocationScreen />; break;
    case 'battleSetup':   body = <BattleSetupScreen />; break;
    case 'combat':        body = <CombatScreen />; break;
    case 'postfight':     body = <PostFightScreen />; break;
    case 'stable':        body = <StableScreen />; break;
    case 'assignItem':    body = <AssignItemScreen />; break;
    case 'ranking':       body = <RankingScreen />; break;
    case 'medals':        body = <MedalsScreen />; break;
    case 'me':            body = <MeScreen />; break;
    case 'tournament_between': body = <TournamentBetweenScreen />; break;
    case 'learnMove':     body = <LearnMoveScreen />; break;
    case 'captureChoice': body = <CaptureChoiceScreen />; break;
    default:              body = <IntroScreen />;
  }

  return (
    <>
      {body}
      <BottomNav />
      <DialogOverlay />
      <Toast />
      {/* Level-up announcement overlay — highest priority, always on top */}
      {state.pendingLevelUps.length > 0 && <LevelUpScreen />}
    </>
  );
}
