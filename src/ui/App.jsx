import { buildNonModelDecisionTrace } from "../ai/qa/nonModelDecisionTrace.js";
import { PUBLIC_PLAYABLE_VARIANTS } from '../games/config/variantAvailability.js';
import { applyCustomStructure } from './tournament/customStructure.js';
import { useLanguage, useLanguageState } from './preferences/language.js';
import SaveFailureNotice from './components/SaveFailureNotice.jsx';
import { MixedGameContext } from "./mixed/mixedGameContext.js";
import { shiftDealerChoiceVariant, setDealerChoiceModeActive } from './dealersChoice/dealerChoiceManager.js';
import { multiGameVariantForTable, recordMultiGameResult } from './multigame/multiGameSeries.js';
import { computeUnlockState } from "./utils/playerProgress.js";
import { getPlayerProgressFromConsolidated } from "./utils/consolidatedProgress.js";
import LearningGameLaunch from "./learning/LearningGameLaunch.jsx";
import { getCashLaunchRequest } from "./game/cashLaunchRequest.js";
// src/ui/App.jsx
import React, {
  useCallback,
  useContext,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  DEFAULT_SEAT_TYPES,
  DEFAULT_STARTING_STACK,
  TOURNAMENT_STRUCTURE,
} from "../tournament/tournamentStructure";
import {
  buildTournamentConfigFromStage,
  getStageById,
} from "../config/tournamentStages.js";
import { formatComment } from "./utils/commentCatalog.js";
import GameRegistry from "../games/_core/GameRegistry";
import { DEBUG_TOURNAMENT, logMTT } from "../config/debugFlags.js";
import { appendBoundedDiagnosticLog } from "./utils/boundedDiagnosticBuffer.js";
import { BUILD_INFO } from "../config/buildInfo.js";
import { exposeBrowserGameplayState } from "./qa/exposeBrowserGameplayState.js";
import MobileQaDebugPanel from "./qa/MobileQaDebugPanel.jsx";
import { assertNoCrossVariantStateLeak } from "./qa/assertNoCrossVariantStateLeak.js";
import { getTablePhaseColors, resolveTablePresentationPhase } from "./game/tablePhaseColors.js";
import { canStartNextHand } from "./game/nextHandStartGate.js";
import {
  startHandHistoryRecord,
  appendHandHistoryAction,
  updateHandHistorySeat,
  finalizeHandHistoryRecord,
  resetHandHistoryRecord,
  normalizeCanonicalEventTimestamp,
} from "./utils/handHistory";
import { buildPostMatchFollowUpSummary } from "../games/badugi/analysis/followUpAnalyzer.js";
import {
  buildBadugiBetToDrawTransitionTrace,
  recordBadugiBetToDrawTransitionTrace,
} from "../games/badugi/auditBadugiBetToDrawTransition.js";
import { recordBrowserCpuDecisionTrace } from "../ai/qa/cpuDecisionTraceCore.js";
import { buildControllerRaiseFallbackPayload } from "../ai/qa/controllerRaiseFallback.js";
import {
  buildCpuDecisionTelemetry,
  mergeCpuDecisionTelemetry,
} from "../ai/qa/cpuDecisionPersistence.js";
import { buildBadugiValueTelemetryFields } from "../ai/qa/badugiValuePressureAudit.js";
import { normalizeCpuAction } from "../ai/normalizeCpuAction.js";
import { getMobileQaSessionId } from "./qa/mobileQaSession.js";
import {
  resolveActionSeatWithFallback,
  resolveActionCurrentBet,
  resolveCanonicalActionSeat,
  resolveSessionPreferredActor,
  shouldSyncLegacyTurnToController,
  shouldPreferControllerActionActor,
} from "./utils/actorSourceOfTruth.js";
import { BOARD_NPC_AUTO_ACTION_DELAY_MS, npcAutoActionDelayMs, runNpcDrawAllInAutoFastPath } from "./utils/npcAutoActionTiming.js";
import { resolveControllerDrawHistory } from "./utils/controllerDrawHistory.js";
import { resolveBadugiBetControls } from "./app/badugiBetControls.js";

import {
  nextAliveFrom,
  maxBetThisRound,
  isFoldedOrOut,
  markPlayerFolded,
  applyChips,
  applyForcedBetActionSnapshot,
  queueForcedSeatAction as queueForcedSeatActionMap,
  forceSequentialFolds as forceSequentialFoldsMap,
  forceAllInAction as forceAllInActionMap,
  firstBetterAfterBlinds,
  findNextActiveSeat,
  findNextDrawActorSeat as findNextDrawActorSeatHelper,
  isSeatEligibleForDraw,
} from "../games/badugi/flow/actionUtils.js";
import {
  settleStreetToPots,
  buildSidePots,
  finishBetRoundFrom,
  resetBetRoundFlags,
  resetDrawRoundFlags,
  resetBetStreetForNextRound,
  transitionToBetPhase,
  transitionToDrawPhase,
  transitionToShowdownPhase,
} from "../games/badugi/engine/roundFlow.jsx";
import {
  analyzeBetSnapshot,
  findNextBetActorSeat,
  isBetRoundComplete,
  needsActionForBet,
} from "../games/badugi/flow/betRoundUtils.js";
import { hasSingleShowdownContender } from "../games/core/turn/actorEligibility.js";
import { GAME_VARIANTS } from "../games/core/variants.js";
import { GAME_VARIANTS as VARIANT_CATALOG } from "../games/config/variantCatalog.js";
import { canLaunchVariant } from "../games/config/canLaunchVariant.js";
import { buildHandResultSummary } from "../games/badugi/flow/handResultUtils.js";
import { computeNextBlindLevel } from "../games/badugi/flow/handLifecycle.js";
import { getGameUIAdapter } from "./game/GameUIAdapterRegistry.js";
import { ensureBadugiUIAdapterRegistered } from "./game/badugi/registerBadugiUIAdapter.js";
import { ensureNLHUIAdapterRegistered } from "./game/nlh/registerNLHUIAdapter.js";
import { ensurePLOUIAdapterRegistered } from "./game/plo/registerPLOUIAdapter.js";
import { ensureDrawLowballUIAdaptersRegistered } from "./game/draw/registerDrawLowballUIAdapters.js";
import { ensureDramahaUIAdaptersRegistered } from "./game/dramaha/registerDramahaUIAdapter.js";
import { shouldWaitForHeroDrawTurn } from "./game/drawActorUtils.js";
import {
  APP_VARIANT_IDS,
  BOARD_APP_VARIANT_IDS,
  DRAMAHA_APP_VARIANT_IDS,
  STUD_APP_VARIANT_IDS,
  getVariableBettingStructure,
  isControllerBackedAppVariant,
  isDrawLowballAppVariant,
  normalizeAppVariantId,
} from "./game/appVariantRouting.js";
import { buildBetSizingModel } from "./game/betSizing.js";
import { getVariantLayoutProfile, LAYOUT_GROUPS } from "./game/layoutGroups.js";
import { resolveEffectiveControllerSnapshot, syncTournamentBadugiSession } from "./game/controllerSnapshotResolver.js";
import { createAppGameController } from "./game/createAppGameController.js";
import {
  createVariantRotationController,
  advanceVariantRotation,
  getCurrentVariant,
  getNextVariant,
} from "./game/variantRotationController.js";
import {
  applyActualBlindDisplayToHud,
  attachVariantLabelsToHud,
  buildTournamentHudPayload,
  resolveHandsPlayedThisLevel,
} from "./utils/tournamentHudUtils.js";

// History persistence helpers
import {
  installHumanBenchmarkLogDevTools,
  saveRLHandHistory,
} from "../utils/history_rl";
import {
  saveHandHistory,
  saveTournamentHandHistory,
} from "../utils/history.js";
import {
  findPersistedHandHistoryById,
  mergeHandHistoryLists,
  readPersistedHandHistory,
} from "./utils/persistedHandHistory.js";
import { useLocation, useNavigate } from "react-router-dom";
import {
  loadTitleSettings,
  resolveHeroPlayerName,
} from "./utils/titleSettings";
import { useRatingState } from "./hooks/useRatingState.js";
import { summarizeAiDecisionLog } from "./utils/aiDecisionLog.js";
import {
  applyMatchRatings,
  computeRankFromRating,
  exportP2PMatchesAsJSONL,
} from "./utils/ratingState.js";
import {
  loadAiTierOverride,
  persistAiTierOverride,
  loadP2pCaptureFlag,
  persistP2pCaptureFlag,
  DEV_EVENTS,
} from "./utils/devOverrides.js";
import { listTierIds, getTierById } from "../ai/tierManager.js";
import {
  resolveAiTierForGameContext,
  resolveTournamentStageId,
} from "./utils/aiTierContext.js";
import {
  decisionProvenanceForHistory,
  findCompletedHandHistory,
  modelUsedBySeat,
  sharedModelUsedByHand,
} from "./utils/cpuModelAttribution.js";
import { getCpuCharacterForIndex, getCpuDisplayName } from "../ai/cpuRoster.js";
import { getTournamentOpponentForSeat } from "../config/tournamentOpponents.js";
import {
  buildAiContext,
  computeBetDecision,
  computeDrawDecision,
} from "../ai/policyRouter.js";
import {
  inferBetActionWithOnnx,
  inferDrawDecisionWithOnnx,
} from "../ai/onnxPolicyAdapter.js";
import {
  inferBadugiBeginnerControllerV2Bet,
  inferBadugiBeginnerControllerV2Draw,
} from "../ai/badugiBeginnerControllerV2.js";
import {
  inferBadugiStandardControllerV2Bet,
  inferBadugiStandardControllerV2Draw,
} from "../ai/badugiStandardControllerV2.js";
import {
  inferBadugiProControllerV2Bet,
  inferBadugiProControllerV2Draw,
} from "../ai/badugiProControllerV2.js";
import {
  matchesPendingOnnxInference,
  runTracedOnnxInferenceWithDeadline,
} from "../ai/onnxInferenceDeadline.js";
import { buildBadugiObservationPayload } from "../rl/badugiObservationSchema.js";
import { selectBadugiTrainingDiscardIndexes } from "../rl/badugiTrainingDrawSelection.js";
import { selectBadugiControllerDrawIndexesV2Draft } from "../rl/badugiControllerDrawIndexesV2Draft.js";
import { canBadugiTrainingModelIncreaseBet } from "../rl/badugiTrainingBetEligibility.js";
import { chooseProAction } from "../ai/pro/proDecisionOverlay.js";
import { useGameEngine } from "./engine/useGameEngine.js";
import { mergeEngineSnapshot } from "./utils/engineSnapshotUtils.js";
import {
  assertNoHandShapeContamination,
  sanitizeSeatHandShapeForVariant,
} from "./utils/handShapeInvariant.js";
import {
  clearActiveMTTSnapshot,
  isResumeableMTTSnapshot,
  loadActiveMTTSnapshot,
  loadActiveTournamentSession,
  formatTournamentBreakLabel,
  saveActiveMTTSnapshot,
  shouldStartTournamentBreak,
} from "./tournament/tournamentManager";
import { installE2eTestDriver } from "./utils/e2eTestDriver.js";
import {
  initTournamentReplay,
  appendTournamentReplayHand,
  finalizeTournamentReplay,
  getTournamentReplay as getStoredTournamentReplay,
  resetTournamentReplay,
} from "./utils/tournamentReplayStore.js";
import {
  applyTournamentResult,
  deductConsolidatedEntryFee,
} from "./utils/tournamentState.js";
import {
  detectLegacyProgressDrift,
  loadConsolidatedProgress,
  migrateLegacyProgressToV2,
  recordConsolidatedTournamentResult,
  saveConsolidatedProgress,
} from "./utils/consolidatedProgress.js";
import {
  initializeButtonForFirstHand,
  nextAliveSeat,
} from "./utils/buttonSeatUtils.js";
import TournamentHUD from "./components/TournamentHUD.jsx";
import TournamentBreakOverlay from "./components/TournamentBreakOverlay.jsx";
import TitleScreen from "./screens/TitleScreen.jsx";
import MainMenuScreen from "./screens/MainMenuScreen.jsx";
import GameScreen from "./screens/GameScreen.jsx";
import AuthScreen from "./screens/AuthScreen.jsx";
import HandHistoryScreen from "./screens/HandHistoryScreen.jsx";
import ReplayScreen from "./screens/ReplayScreen.jsx";
import GameSelectorScreen from "./screens/GameSelectorScreen.jsx";
import TournamentHubScreen from "./screens/TournamentHubScreen.jsx";
import CareerScreen from "./screens/CareerScreen.jsx";
import {
  recordRivalHandPlayed,
  recordRivalTournamentMet,
  recordRivalTournamentResult,
} from "./career/rivalHistory.js";
import ChinesePokerGameScreen from "./screens/ChinesePokerGameScreen.jsx";
import OpenFaceChineseScreen from './screens/OpenFaceChineseScreen.jsx';
import TitleSettingsScreen from "./screens/TitleSettingsScreen.jsx";
import ProfileStats from "../components/ProfileStats.jsx";
import { useGameSessionState } from "./hooks/useGameSessionState.js";
import { mergeSeatViewsForDisplay } from "./utils/seatViewMerge.js";
import {
  buildTournamentEliminatedRailEntries,
  compactTournamentSeatViews,
} from "./utils/tournamentSeatDisplay.js";
import { getPositionNameForSeat } from "./utils/positionLabels.js";
import { buildTournamentReviewContract } from "./feedback/tournamentReviewContract.js";
import MobileOrientationGate from "./components/MobileOrientationGate.jsx";
import { useDeviceProfile } from "./hooks/useDeviceProfile.js";
import { useDesktopCanvasScale } from "./hooks/useDesktopCanvasScale.js";
import { computeSeatStats } from "./utils/stats.js";
import { AuthProvider } from "./state/authStore.jsx";
import { useAuth } from "./state/useAuth.js";
import {
  findHandHistoryById,
  getCurrentHandHistorySnapshot,
  getHandHistoryBufferSnapshot,
  setHandHistoryAccessors,
} from "./state/handHistoryStore.js";
import { isCoachingPreviewEnabled } from "./coaching/previewFeatureFlags.js";
import {
  enqueueBadugiActions,
  enqueueHandRecord,
  enqueueTournamentSnapshot,
  discardQueuedTournamentSnapshots,
  fetchSeatStats,
  resumeTournamentSnapshot,
  retireTournamentSnapshot,
  startAutoSync,
} from "./utils/syncManager.js";
import {
  createMTTTournamentState,
  onTableHandCompleted,
  getCurrentLevel,
  simulateBackgroundTables,
  computePayouts,
} from "../games/badugi/engine/tournamentMTT.js";
import {
  MGX_LOCALES,
  MGX_DEFAULT_LOCALE,
  LANGUAGE_STORAGE_KEY,
} from "../config/mgxLocaleConfig.js";
import { getFixedLimitBetSize } from "../games/badugi/logic/bettingRules.js";
import { assertNoDuplicateCards } from "../games/badugi/utils/deck.js";
import {
  dealInitialHands,
  validatePreflopState,
} from "../games/badugi/utils/deckHelpers.js";
import {
  applyHeroProfile,
  buildSafeControllerBetAction,
  canContinueGame,
  clonePlayerState,
  getCashCpuReseatStack,
  markCashCpuOut,
  rotateSeatBlueprint,
  snapshotVariantMatchesAppVariant,
} from "./app/gameProgressSupport.js";
import { npcAutoDrawCount } from "./app/aiSupport.js";
import {
  cloneHandHistory,
  deriveHeroOutcome,
  formatHandIdentifier,
  resolveHandStartingStack,
} from "./app/historySupport.js";
import {
  buildTournamentPlacements,
  isSettledTournamentHand,
  collectTournamentOpponentProfileIds as selectTournamentOpponentProfileIds,
  getBlindStructureForTournamentConfig,
} from "./app/tournamentSupport.js";

const DEFAULT_GAME_ID = "D03";
const DEFAULT_GAME_VARIANT = "badugi";
const DEFAULT_ALPHA_GAME_VARIANT = APP_VARIANT_IDS.D02;
const DESKTOP_CANVAS_BASE_WIDTH = 1600;
const DESKTOP_CANVAS_BASE_HEIGHT = 900;
const HERO_TOURNAMENT_PLAYER_ID = "hero-player";
function getPositionName(index, dealer, players = []) {
  return getPositionNameForSeat(index, dealer, players);
}
const DEFAULT_STORE_TOURNAMENT_CONFIG = buildTournamentConfigFromStage("store");

const API_BASE_RAW = import.meta.env?.VITE_API_BASE ?? "/api";
const API_BASE = API_BASE_RAW.endsWith("/api")
  ? API_BASE_RAW
  : `${API_BASE_RAW.replace(/\/$/, "")}/api`;

function getRequestedVariantIdFromURL() {
  if (typeof window === "undefined") return DEFAULT_GAME_VARIANT;
  try {
    const params = new URLSearchParams(window.location.search);
    const variant = params.get("variant");
    const normalized = normalizeAppVariantId(variant, null);
    if (normalized) {
      const gate = canLaunchVariant(normalized);
      if (!gate.canLaunch) {
        console.warn("[VARIANT_GATE] blocked direct variant launch", {
          variant: normalized,
          availability: gate.availability,
          reason: gate.reason,
        });
        return DEFAULT_ALPHA_GAME_VARIANT;
      }
      return normalized;
    }
  } catch (err) {
    console.warn("variant detection failed", err);
  }
  return DEFAULT_GAME_VARIANT;
}

function getRequestedModeFromURL() {
  if (typeof window === "undefined") return "cash";
  try {
    const params = new URLSearchParams(window.location.search);
    const modeParam = params.get("mode");
    if (modeParam === "store_tournament" || modeParam === "tournament-mtt") {
      return "tournament-mtt";
    }
  } catch (err) {
    console.warn("mode detection failed", err);
  }
  return "cash";
}

function readDebugMetrics() {
  if (typeof window === "undefined") {
    return {
      href: "",
      innerWidth: 0,
      innerHeight: 0,
      visualViewportWidth: null,
      visualViewportHeight: null,
      rootChildCount: 0,
    };
  }
  const vv = window.visualViewport;
  const root = document.getElementById("root");
  return {
    href: window.location.href,
    innerWidth: window.innerWidth,
    innerHeight: window.innerHeight,
    visualViewportWidth: vv ? Math.round(vv.width) : null,
    visualViewportHeight: vv ? Math.round(vv.height) : null,
    rootChildCount: root?.children?.length ?? 0,
  };
}


const STUD_STREET_AUTOPLAY_PAUSE_MS = 900;

function readStoredAuthIdentity() {
  if (typeof window === "undefined") return {};
  try {
    const auth = JSON.parse(window.localStorage.getItem("mgx_auth") ?? "null");
    return {
      id: auth?.user?.id ?? null,
      username: auth?.user?.username ?? null,
    };
  } catch {
    return {};
  }
}

export default function App() {
  const location = useLocation();
  const trialVariant = new URLSearchParams(location.search).get('variant');
  const cashLaunchRequestRef = useRef(getCashLaunchRequest(location));
  const guestTrial = !new URLSearchParams(location.search).get('mode') && new URLSearchParams(location.search).get('trial') === '1' && PUBLIC_PLAYABLE_VARIANTS.some(v => v.availabilityKey === trialVariant);
  const mixedGame = useContext(MixedGameContext);
  const mixedGameRef = useRef(mixedGame);
  mixedGameRef.current = mixedGame;
  const cashMixActiveRef = useRef(false);
  const dealerChoiceActiveRef = useRef(false);
  const [tournamentSession, setTournamentSession] = useState(() =>
    loadActiveTournamentSession(),
  );
  const initialModeRef = useRef(getRequestedModeFromURL());
  const initialAuthIdentityRef = useRef(readStoredAuthIdentity());
  const authUserIdRef = useRef(initialAuthIdentityRef.current.id ?? null);
  const [authUserId, setAuthUserId] = useState(initialAuthIdentityRef.current.id ?? null);
  const [authUsername, setAuthUsername] = useState(initialAuthIdentityRef.current.username ?? null);
  const [authToken, setAuthToken] = useState(null);
  const [authTokenType, setAuthTokenType] = useState(null);
  const [mode, setMode] = useState(initialModeRef.current);
  const modeRef = useRef(initialModeRef.current);
  const [language, setLanguage] = useLanguageState();
  // MGX branding: kitsune title screen + title → menu → game flow (2025-11-28)
  const [currentScreen, setCurrentScreen] = useState(() => (cashLaunchRequestRef.current || guestTrial || location.state?.learningVariant || location.state?.mixedProfileId || location.state?.multiGameConfig || location.state?.multiGameResume) ? "menu" : "title");
  const [hubActiveSnapshot, setHubActiveSnapshot] = useState(null);
  const [gameUtilityModal, setGameUtilityModal] = useState(null);
  const pendingRingStartRef = useRef(false);
  const [ringStartRequest, setRingStartRequest] = useState(0);
  const [debugScale, setDebugScale] = useState(null);
  const [authIsAuthenticated, setAuthIsAuthenticated] = useState(null);
  const [replayHandId, setReplayHandId] = useState(null);
  const [replayTarget, setReplayTarget] = useState(null);
  const [replayReturnScreen, setReplayReturnScreen] = useState(null);
  const isTournament = mode === "tournament-mtt";
  const initialVariantIdRef = useRef(getRequestedVariantIdFromURL());
  const [gameVariant, setGameVariant] = useState(
    () => initialVariantIdRef.current,
  );
  const variantRotationRef = useRef(
    createVariantRotationController({
      rotation: [initialVariantIdRef.current],
      policy: "fixed",
      defaultVariant: DEFAULT_GAME_VARIANT,
    }),
  );
  const gameVariantRef = useRef(gameVariant);
  const gameDefinition = useMemo(
    () => GameRegistry.get(gameVariant),
    [gameVariant],
  );
  const evaluateBadugi = useMemo(
    () => gameDefinition?.evaluateHand ?? (() => null),
    [gameDefinition],
  );
  const compareBadugi = useMemo(
    () => gameDefinition?.compareHands ?? (() => 0),
    [gameDefinition],
  );
  const getWinnersByBadugi = useMemo(
    () => gameDefinition?.getWinners ?? (() => []),
    [gameDefinition],
  );
  const runShowdown = useMemo(
    () => gameDefinition?.runShowdown ?? (() => ({})),
    [gameDefinition],
  );
  const [tournamentHudState, setTournamentHudState] = useState(null);
  const [tournamentBlindStructure, setTournamentBlindStructure] = useState(() =>
    getBlindStructureForTournamentConfig(DEFAULT_STORE_TOURNAMENT_CONFIG),
  );
  const [tournamentOverlayVisible, setTournamentOverlayVisible] =
    useState(false);
  const [tournamentPlacements, setTournamentPlacements] = useState([]);
  const [tournamentTitle, setTournamentTitle] = useState("Tournament Results");
  const [tournamentReview, setTournamentReview] = useState(null);
  const [tournamentBreakState, setTournamentBreakState] = useState(null);
  const tournamentBreakStateRef = useRef(null);
  const updateTournamentBreakState = useCallback((next) => {
    tournamentBreakStateRef.current = next;
    setTournamentBreakState(next);
  }, []);
  const completeTournamentBreak = useCallback(() => {
    const state = tournamentStateRef.current;
    const unusedBreak = Math.max(0, (tournamentBreakStateRef.current?.endsAt ?? 0) - Date.now());
    if (state?.config?.levelProgression === 'clock' && Number.isFinite(state.levelEndsAt)) state.levelEndsAt -= unusedBreak;
    updateTournamentBreakState(null);
    const saved = loadActiveMTTSnapshot();
    if (saved && state) saveActiveMTTSnapshot({...saved, tournamentState:state, hud:{...saved.hud,breakState:null}});
  }, [updateTournamentBreakState]);
  const persistTournamentSnapshot = useCallback(
    (input) => {
      const snapshot = saveActiveMTTSnapshot(input);
      if (!snapshot) return null;
      setHubActiveSnapshot(snapshot);
      enqueueTournamentSnapshot(snapshot, {
        accessToken: authToken,
        tokenType: authTokenType,
      });
      return snapshot;
    },
    [authToken, authTokenType],
  );
  const retirePersistedTournament = useCallback(() => {
    clearActiveMTTSnapshot();
    discardQueuedTournamentSnapshots();
    setHubActiveSnapshot(null);
    if (!authToken) return;
    retireTournamentSnapshot({
      accessToken: authToken,
      tokenType: authTokenType,
    }).catch((error) => {
      console.warn("[MTT] remote retire failed", error);
    });
  }, [authToken, authTokenType]);
  const [heroBustSummary, setHeroBustSummary] = useState(null);
  const [heroBustOverlayVisible, setHeroBustOverlayVisible] = useState(false);
  const tournamentStateRef = useRef(null);
  const formatVariantLabel = useCallback((variantId) => {
    if (!variantId) return null;
    const definition = GameRegistry.get(variantId);
    return definition?.label ?? variantId.toUpperCase();
  }, []);

  const attachVariantLabels = useCallback(
    (hudPayload) =>
      attachVariantLabelsToHud(hudPayload, {
        currentVariantLabel: formatVariantLabel(gameVariantRef.current),
        nextVariantLabel: formatVariantLabel(
          multiGameVariantForTable(
            tournamentStateRef.current,
            hudPayload?.heroTableId ?? heroTableIdRef.current,
            { nextRotation: true },
          ) ?? getNextVariant(variantRotationRef.current),
        ),
      }),
    [formatVariantLabel],
  );

  const refreshHudVariantLabels = useCallback(() => {
    setTournamentHudState((prev) => {
      if (!prev) return prev;
      const nextPayload = attachVariantLabels(prev);
      if (
        nextPayload?.currentVariantLabel === prev.currentVariantLabel &&
        nextPayload?.nextVariantLabel === prev.nextVariantLabel
      ) {
        return prev;
      }
      return nextPayload;
    });
  }, [attachVariantLabels]);

  const initializeVariantRotation = useCallback(
    ({ rotation, policy, initialVariant }) => {
      const controller = createVariantRotationController({
        rotation,
        policy,
        initialVariant,
        defaultVariant: DEFAULT_GAME_VARIANT,
      });
      variantRotationRef.current = controller;
      const nextVariant = getCurrentVariant(controller) ?? DEFAULT_GAME_VARIANT;
      gameVariantRef.current = nextVariant;
      setGameVariant(nextVariant);
      refreshHudVariantLabels();
    },
    [refreshHudVariantLabels],
  );

  const handleVariantRotationTrigger = useCallback((trigger) => {
    const controller = variantRotationRef.current;
    const nextController = advanceVariantRotation(controller, trigger);
    if (nextController === controller) {
      return false;
    }
    variantRotationRef.current = nextController;
    const nextVariant =
      getCurrentVariant(nextController) ?? DEFAULT_GAME_VARIANT;
    if (nextVariant !== gameVariantRef.current) {
      gameVariantRef.current = nextVariant;
      setGameVariant(nextVariant);
    }
    return true;
  }, []);

  const triggerRotationAndRefreshHud = useCallback(
    (trigger) => {
      const rotated = handleVariantRotationTrigger(trigger);
      if (rotated) {
        refreshHudVariantLabels();
      }
    },
    [handleVariantRotationTrigger, refreshHudVariantLabels],
  );
  useLayoutEffect(() => {
    gameVariantRef.current = gameVariant;
    refreshHudVariantLabels();
  }, [gameVariant, refreshHudVariantLabels]);
  useLayoutEffect(() => {
    modeRef.current = mode;
  }, [mode]);
  const heroSeatMapRef = useRef([]);
  const heroTableIdRef = useRef(null);
  const heroTableMetaRef = useRef({ tableId: null, seatIndex: null });
  const heroTournamentPlayerIdRef = useRef(HERO_TOURNAMENT_PLAYER_ID);
  const handStartingStacksRef = useRef({});
  const heroBustHandledRef = useRef(false);
  const tournamentProgressRecordedRef = useRef(null);
  const heroRenderTableIdRef = useRef(null);
  const heroTableAnimTimerRef = useRef(null);
  const animationsEnabledRef = useRef(
    typeof process !== "undefined" ? process.env.NODE_ENV !== "test" : true,
  );
  const [heroTableAnimating, setHeroTableAnimating] = useState(false);
  const fastForwardMTTCompleteRef = useRef(null);
  const autoModeInitRef = useRef(false);
  const gameControllerRef = useRef(null);
  const controllerVariantRef = useRef(null);
  const controllerStreetRef = useRef(null);
  const studStreetPauseUntilRef = useRef(0);
  const [studStreetPauseToken, setStudStreetPauseToken] = useState(0);
  const [uiAdapterSelection, setUIAdapterSelection] = useState(null);

  useEffect(() => {
    migrateLegacyProgressToV2();
  }, []);

  const triggerHeroTableAnimation = useCallback(() => {
    const e2eActive = typeof window !== "undefined" && window.__BADUGI_E2E__;
    if (!animationsEnabledRef.current || e2eActive) return;
    if (heroTableAnimTimerRef.current) {
      clearTimeout(heroTableAnimTimerRef.current);
    }
    setHeroTableAnimating(true);
    heroTableAnimTimerRef.current = setTimeout(() => {
      setHeroTableAnimating(false);
    }, 260);
  }, []);

  useEffect(
    () => () => {
      if (heroTableAnimTimerRef.current) {
        clearTimeout(heroTableAnimTimerRef.current);
      }
    },
    [],
  );
  const stageGameId = useMemo(
    () =>
      tournamentSession?.gameId ??
      (mode === "cash"
        ? normalizeAppVariantId(gameVariant, DEFAULT_GAME_VARIANT)
        : DEFAULT_GAME_ID),
    [gameVariant, mode, tournamentSession],
  );

  useEffect(() => {
    const handler = () => {
      setTournamentSession(loadActiveTournamentSession());
    };
    if (typeof window !== "undefined") {
      window.addEventListener("storage", handler);
      return () => window.removeEventListener("storage", handler);
    }
    return undefined;
  }, []);
  const navigate = useNavigate();
  const coachingPreviewEnabled = isCoachingPreviewEnabled({
    search: location.search,
  });
  const isDev = import.meta.env?.DEV;
  useEffect(() => {
    if (typeof window !== "undefined") {
      window.__MGX_BUILD_INFO__ = BUILD_INFO;
    }
  }, []);

  useEffect(() => {
    exposeBrowserGameplayState();
  }, []);
  const debugFlags = useMemo(() => {
    if (!isDev) {
      return {
        enabled: false,
        noscale: false,
        nofixed: false,
        novh: false,
      };
    }
    const params = new URLSearchParams(location.search ?? "");
    return {
      enabled: params.get("debug") === "1",
      noscale: params.get("noscale") === "1",
      nofixed: params.get("nofixed") === "1",
      novh: params.get("novh") === "1",
    };
  }, [isDev, location.search]);
  const showBuildInfo = useMemo(() => {
    const params = new URLSearchParams(location.search ?? "");
    return (
      params.get("buildInfo") === "1" ||
      (typeof window !== "undefined" &&
        window.localStorage.getItem("mgx.showBuildInfo") === "true")
    );
  }, [location.search]);
  const mobileQaEnabled = useMemo(() => {
    const params = new URLSearchParams(location.search ?? "");
    return params.get("mgxQa") === "mobile";
  }, [location.search]);
  const ensureURLModeParam = useCallback(
    (modeValue) => {
      const params = new URLSearchParams(location.search ?? "");
      if (params.get("mode") === modeValue) {
        return;
      }
      params.set("mode", modeValue);
      navigate(
        { pathname: location.pathname, search: params.toString() },
        { replace: true },
      );
    },
    [location.pathname, location.search, navigate],
  );
  const NUM_PLAYERS = 6;

  const [startingStack, setStartingStack] = useState(DEFAULT_STARTING_STACK);
  const startingStackRef = useRef(startingStack);
  useEffect(() => {
    startingStackRef.current = startingStack;
  }, [startingStack]);

  const [seatConfig, setSeatConfig] = useState(() => [...DEFAULT_SEAT_TYPES]);
  const seatConfigRef = useRef(seatConfig);
  useEffect(() => {
    seatConfigRef.current = seatConfig;
  }, [seatConfig]);

  const [autoRotateSeats, setAutoRotateSeats] = useState(false);
  const autoRotateSeatsRef = useRef(autoRotateSeats);
  useEffect(() => {
    autoRotateSeatsRef.current = autoRotateSeats;
  }, [autoRotateSeats]);

  const [titleSettings, setTitleSettings] = useState(() => loadTitleSettings());
  const heroProfile = useMemo(
    () => ({
      name: resolveHeroPlayerName(
        titleSettings.playerName,
        authUsername ?? readStoredAuthIdentity().username,
      ),
      titleBadge: titleSettings.playerTitle?.trim() || "",
      avatar: titleSettings.avatar || "default_avatar",
    }),
    [authUsername, titleSettings],
  );
  const buildPlayersFromSeatTypes = useCallback(
    (seatConfig, stackValue = DEFAULT_STARTING_STACK, profile = heroProfile) =>
      seatConfig.map((seatType, idx) => {
        const isHuman = seatType === "HUMAN";
        const isEmpty = seatType === "EMPTY";
        const heroName = profile?.name ?? "You";
        const heroPlayerId =
          authUserIdRef.current != null
            ? `user-${authUserIdRef.current}`
            : "hero";
        const playerId = isHuman
          ? heroPlayerId
          : isEmpty
            ? `empty-${idx}`
            : `cpu-${idx + 1}`;
        const cpuCharacter =
          !isHuman && !isEmpty ? getCpuCharacterForIndex(idx) : null;
        return {
          playerId,
          name: isHuman ? heroName : getCpuDisplayName(idx),
          cpuCharacterId: cpuCharacter?.id ?? null,
          cpuStyle: cpuCharacter?.style ?? null,
          seatType,
          isCPU: !isHuman && !isEmpty,
          hand: [],
          folded: isEmpty,
          hasFolded: isEmpty,
          allIn: false,
          isBusted: isEmpty,
          hasActedThisRound: false,
          seatOut: isEmpty,
          stack: isEmpty ? 0 : stackValue,
          betThisRound: 0,
          selected: [],
          showHand: isHuman,
          lastAction: "",
          hasDrawn: false,
          lastDrawCount: null,
          titleBadge: isHuman ? (profile?.titleBadge ?? "") : "",
          avatar: isHuman ? (profile?.avatar ?? "default_avatar") : undefined,
          avatarUrl: isHuman ? null : (cpuCharacter?.avatarUrl ?? null),
          tournamentPlayerId: null,
          tournamentSeatIndex: null,
        };
      }),
    [heroProfile],
  );
  useEffect(() => {
    function handleTitleUpdate() {
      setTitleSettings(loadTitleSettings());
    }
    if (typeof window !== "undefined") {
      window.addEventListener(
        "badugi:titleSettings-updated",
        handleTitleUpdate,
      );
      window.addEventListener("storage", handleTitleUpdate);
      return () => {
        window.removeEventListener(
          "badugi:titleSettings-updated",
          handleTitleUpdate,
        );
        window.removeEventListener("storage", handleTitleUpdate);
      };
    }
    return undefined;
  }, []);

  useEffect(() => {
    if (typeof window === "undefined") return undefined;
    const handleTierEvent = (event) => {
      setDevTierOverride(event?.detail ?? loadAiTierOverride());
    };
    const handleP2pEvent = (event) => {
      if (typeof event?.detail === "boolean") {
        setP2pCaptureEnabled(event.detail);
      } else {
        setP2pCaptureEnabled(loadP2pCaptureFlag());
      }
    };
    window.addEventListener(DEV_EVENTS.tierOverrideChanged, handleTierEvent);
    window.addEventListener(DEV_EVENTS.p2pCaptureChanged, handleP2pEvent);
    return () => {
      window.removeEventListener(
        DEV_EVENTS.tierOverrideChanged,
        handleTierEvent,
      );
      window.removeEventListener(DEV_EVENTS.p2pCaptureChanged, handleP2pEvent);
    };
  }, []);

  const [blindLevelIndex, setBlindLevelIndex] = useState(0);
  const [handsInLevel, setHandsInLevel] = useState(0);
  const blindLevelIndexRef = useRef(blindLevelIndex);
  useEffect(() => {
    blindLevelIndexRef.current = blindLevelIndex;
  }, [blindLevelIndex]);
  const handsInLevelRef = useRef(handsInLevel);
  useEffect(() => {
    handsInLevelRef.current = handsInLevel;
  }, [handsInLevel]);
  const activeBlindStructure = useMemo(() => {
    if (!isTournament) return TOURNAMENT_STRUCTURE;
    return tournamentBlindStructure;
  }, [isTournament, tournamentBlindStructure]);
  const lastStructureIndex = Math.max(0, activeBlindStructure.length - 1);
  const currentStructure =
    activeBlindStructure[blindLevelIndex] ??
    activeBlindStructure[lastStructureIndex] ??
    TOURNAMENT_STRUCTURE[0];
  const SB = currentStructure.sb;
  const BB = currentStructure.bb;
  const currentAnte = currentStructure.ante ?? 0;
  const seatTypeOptions = useMemo(
    () => [
      { value: "HUMAN", label: "Human" },
      { value: "CPU", label: "CPU" },
      { value: "EMPTY", label: "Empty" },
    ],
    [],
  );
  const handsInLevelDisplay = Math.max(handsInLevel, 1);
  const handsCapDisplay = currentStructure.hands ?? "INF";
  const [seatManagerOpen, setSeatManagerOpen] = useState(false);
  const [statusBoardOpen, setStatusBoardOpen] = useState(false);
  const [dealerIdx, setDealerIdx] = useState(0);
  const [betHead, setBetHead] = useState(null);
  const [lastAggressor, setLastAggressor] = useState(null);
  const [currentBet, setCurrentBet] = useState(0);
  const [phase, setPhase] = useState("BET"); // BET / DRAW / SHOWDOWN
  const phaseRef = useRef(phase);
  useEffect(() => {
    phaseRef.current = phase;
  }, [phase]);
  const [drawRound, setDrawRound] = useState(0);
  const [betRoundIndex, setBetRoundIndex] = useState(0);
  const drawRoundTracker = useRef(drawRound);
  const betRoundTracker = useRef(betRoundIndex);
  const drawRoundLogCounter = useRef(1);
  const handCountRef = useRef(0);
  const tableMetadataRef = useRef({});
  const [turn, setTurn] = useState(0);
  const turnRef = useRef(turn);
  turnRef.current = turn;
  const [, bumpControllerSyncVersion] = useState(0);
  const normalizedDrawVariantForRounds = normalizeAppVariantId(gameVariant);
  const MAX_DRAWS = [
    APP_VARIANT_IDS.S01,
    APP_VARIANT_IDS.S02,
    APP_VARIANT_IDS.S03,
    APP_VARIANT_IDS.S04,
    APP_VARIANT_IDS.S05,
    APP_VARIANT_IDS.S06,
    APP_VARIANT_IDS.S07,
  ].includes(normalizedDrawVariantForRounds)
    ? 1
    : 3;
  const MAX_DRAW_SELECTION = 4;
  const SAFE_RESET_PHASE = "IDLE";
  const [heroDrawSelection, setHeroDrawSelection] = useState([]);
  const betSize = useMemo(
    () =>
      getFixedLimitBetSize({
        baseBet: BB,
        drawRound,
        betRound: betRoundIndex,
        firstBigBetRound: normalizedDrawVariantForRounds === APP_VARIANT_IDS.BADUGI ? 2 : 1,
      }),
    [BB, drawRound, betRoundIndex, normalizedDrawVariantForRounds],
  );
  const FAST_FORWARD_SLEEP_MS = 5;
  const [players, setPlayers] = useState(() =>
    applyHeroProfile(
      buildPlayersFromSeatTypes(
        seatConfigRef.current,
        startingStackRef.current,
        heroProfile,
      ),
      heroProfile,
    ),
  );
  const playersRef = useRef(players);
  playersRef.current = players;
  const [pots, setPots] = useState([]);
  const potsRef = useRef(pots);
  useEffect(() => {
    potsRef.current = pots;
  }, [pots]);
  // Track raise counts per street (table + seat granularity).
  const [raisePerRound, setRaisePerRound] = useState([0, 0, 0, 0]);
  const [raisePerSeatRound, setRaisePerSeatRound] = useState(
    () =>
      Array(NUM_PLAYERS)
        .fill(0)
        .map(() => [0, 0, 0, 0]), // [seat][round]
  );
  const [raiseCountThisRound, setRaiseCountThisRound] = useState(0);
  const [actionLog, setActionLog] = useState([]); // RL/action log feed
  const seatStatsByPlayerId = useMemo(
    () => computeSeatStats(actionLog, { keyBy: "playerId" }),
    [actionLog],
  );
  const aiDecisionSummary = useMemo(
    () => summarizeAiDecisionLog(actionLog, { limit: 5 }),
    [actionLog],
  );
  const [remoteSeatStatsByPlayerId, setRemoteSeatStatsByPlayerId] = useState(
    {},
  );
  const mergedSeatStatsByPlayerId = useMemo(
    () => ({
      ...seatStatsByPlayerId,
      ...remoteSeatStatsByPlayerId,
    }),
    [seatStatsByPlayerId, remoteSeatStatsByPlayerId],
  );
  const resetInitialButtonState = useCallback(() => {
    handCountRef.current = 0;
    tableMetadataRef.current = {};
  }, []);
  const tableConfig = useMemo(
    () => ({
      levelNumber:
        currentStructure.level ??
        currentStructure.levelIndex ??
        blindLevelIndex + 1,
      sbValue: SB,
      bbValue: BB,
      anteValue: currentAnte,
      handCount: handsInLevelDisplay,
      handsCap: handsCapDisplay,
      startingStack,
      maxDraws: MAX_DRAWS,
    }),
    [
      currentStructure.level,
      currentStructure.levelIndex,
      blindLevelIndex,
      SB,
      BB,
      currentAnte,
      handsInLevelDisplay,
      handsCapDisplay,
      startingStack,
      MAX_DRAWS,
    ],
  );
  const controllerSnapshot = (() => {
    const controller = gameControllerRef.current;
    try {
      const activeVariant = normalizeAppVariantId(
        gameVariantRef.current ?? gameVariant,
      );
      if (
        (modeRef.current ?? mode) === "tournament-mtt" &&
        isDrawLowballAppVariant(activeVariant)
      ) {
        return null;
      }
      if (controller && typeof controller.getSnapshot === "function") {
        const snapshot = controller.getSnapshot();
        return snapshotVariantMatchesAppVariant(snapshot, gameVariant)
          ? snapshot
          : null;
      }
      if (controller && typeof controller.getUiSnapshot === "function") {
        const snapshot = controller.getUiSnapshot();
        return snapshotVariantMatchesAppVariant(snapshot, gameVariant)
          ? snapshot
          : null;
      }
      return null;
    } catch (err) {
      console.warn("[UI-ADAPTER] controller snapshot failed", err);
      return null;
    }
  })();
  const adapterViewProps = useMemo(() => {
    const adapter = uiAdapterSelection?.variantId === normalizeAppVariantId(gameVariant)
      ? uiAdapterSelection.adapter
      : null;
    if (!adapter || !controllerSnapshot) return null;
    try {
      return adapter.buildViewProps({
        controllerSnapshot,
        tableConfig,
      });
    } catch (error) {
      console.warn("[UI-ADAPTER] buildViewProps error", error);
      return null;
    }
  }, [controllerSnapshot, tableConfig, gameVariant, uiAdapterSelection]);
  const [deck, setDeck] = useState([]);
  const [engineState, setEngineState] = useState(null);
  const [controllerUiSnapshotState, setControllerUiSnapshotState] =
    useState(null);
  const engineStateRef = useRef(null);
  const { engine } = useGameEngine();

  const {
    session: gameSession,
    resetForNewHand,
    resetForNewHandFromSnapshot,
    updateAfterAction,
    updateAfterActionFromSnapshot,
    updateShowdown,
  } = useGameSessionState();
  const updateShowdownRef = useRef(() => {});
  updateShowdownRef.current = updateShowdown;
  const deviceProfile = useDeviceProfile();

  const uiFromSession = useMemo(() => {
    if (!gameSession) return null;
    return {
      handId: gameSession.handId,
      dealerSeat: gameSession.dealerSeat,
      heroSeat: gameSession.heroSeat,
      players: gameSession.players,
      pots: gameSession.pots,
      phase: gameSession.phase,
      drawRound: gameSession.drawRound,
      betRoundIndex: gameSession.betRoundIndex,
      turnSeat: gameSession.turnSeat,
      betHead: gameSession.betHead,
      lastAggressor: gameSession.lastAggressor,
      currentBet: gameSession.currentBet,
      raiseStats: gameSession.raiseStats,
      heroDrawSelection: gameSession.heroDrawSelection,
      actionLog: gameSession.actionLog,
      overlays: gameSession.overlays,
      tableMeta: gameSession.tableMeta,
      debug: gameSession.debug,
    };
  }, [gameSession]);

  const sessionControllerRef = useRef(null);
  const sessionControllerStateRef = useRef(null);

  const ensureSessionController = useCallback(() => {
    const normalizedVariant = normalizeAppVariantId(
      gameVariantRef.current ?? gameVariant,
    );
    const activeMode = modeRef.current ?? mode;
    const usesBoardController =
      BOARD_APP_VARIANT_IDS.has(normalizedVariant) ||
      STUD_APP_VARIANT_IDS.has(normalizedVariant) ||
      DRAMAHA_APP_VARIANT_IDS.has(normalizedVariant);
    const allowsTournamentSessionController =
      activeMode === "tournament-mtt" &&
      (normalizedVariant === APP_VARIANT_IDS.BADUGI ||
        isDrawLowballAppVariant(normalizedVariant));
    if (
      (activeMode === "tournament-mtt" && !allowsTournamentSessionController) ||
      usesBoardController ||
      !isControllerBackedAppVariant(normalizedVariant)
    ) {
      sessionControllerRef.current = null;
      sessionControllerStateRef.current = null;
      return null;
    }
    if (
      !sessionControllerRef.current ||
      sessionControllerRef.current.__appVariantId !== normalizedVariant
    ) {
      const seatBlueprint = Array.isArray(seatConfigRef.current)
        ? [...seatConfigRef.current]
        : [...DEFAULT_SEAT_TYPES];
      const controllerConfig = {
        numSeats: NUM_PLAYERS,
        seatConfig: seatBlueprint,
        startingStack: startingStackRef.current ?? DEFAULT_STARTING_STACK,
        heroProfile,
        blindStructure: activeBlindStructure,
        lastStructureIndex,
        structure: { sb: SB, bb: BB, ante: currentAnte },
        evaluateHand:
          normalizedVariant === APP_VARIANT_IDS.BADUGI
            ? evaluateBadugi
            : undefined,
      };
      const controllerFactory =
        normalizedVariant === APP_VARIANT_IDS.BADUGI
          ? GAME_VARIANTS.badugi.controllerFactory
          : GAME_VARIANTS[normalizedVariant]?.controllerFactory;
      if (typeof controllerFactory !== "function") {
        sessionControllerRef.current = null;
        sessionControllerStateRef.current = null;
        return null;
      }
      sessionControllerRef.current = controllerFactory(controllerConfig);
      sessionControllerRef.current.__appVariantId = normalizedVariant;
      sessionControllerStateRef.current =
        sessionControllerRef.current.createInitialState({
          seatConfig: seatBlueprint,
          structure: { sb: SB, bb: BB, ante: currentAnte },
        });
    }
    if (typeof sessionControllerRef.current?.updateConfig === "function") {
      sessionControllerRef.current.updateConfig({
        blindStructure: activeBlindStructure,
        lastStructureIndex,
        betSize: BB,
        structure: { sb: SB, bb: BB, ante: currentAnte },
      });
    }
    return sessionControllerRef.current;
  }, [
    SB,
    BB,
    activeBlindStructure,
    currentAnte,
    evaluateBadugi,
    gameVariant,
    heroProfile,
    lastStructureIndex,
    mode,
  ]);

  const syncSessionFromSnapshot = useCallback(
    (snapshot, context = null, { reason = "action" } = {}) => {
      if (mode === "tournament-mtt" || !snapshot) return null;
      const controller = ensureSessionController();
      if (!controller) return null;
      const nextHandIndex =
        reason === "new-hand"
          ? (sessionControllerStateRef.current?.handIndex ?? 0) + 1
          : (sessionControllerStateRef.current?.handIndex ?? 0);
      try {
        const nextState = controller.syncFromExternalState({
          snapshot,
          context,
          handIndex: nextHandIndex,
        });
        if (nextState) {
          sessionControllerStateRef.current = nextState;
          return controller.getUiSnapshot(nextState);
        }
      } catch (error) {
        console.warn("[SESSION_CONTROLLER] sync failed", error);
      }
      return null;
    },
    [ensureSessionController, mode],
  );

  useEffect(() => {
    if (mode === "tournament-mtt") {
      const variant = normalizeAppVariantId(gameVariantRef.current ?? gameVariant);
      const supportsTournamentController =
        variant === APP_VARIANT_IDS.BADUGI || isDrawLowballAppVariant(variant);
      // Tournament hand creation initializes the controller with the actual
      // seats/stacks.  Never replace that populated state with an empty
      // createInitialState during the mode-transition effect.
      if (!supportsTournamentController) {
        sessionControllerRef.current = null;
        sessionControllerStateRef.current = null;
      }
      return;
    }
    ensureSessionController();
  }, [ensureSessionController, gameVariant, mode]);

  const sessionSnapshot = !isTournament && uiFromSession ? uiFromSession : null;
  const tournamentHeroBustTerminal =
    mode === "tournament-mtt" &&
    heroBustHandledRef.current &&
    tournamentStateRef.current?.players?.[heroTournamentPlayerIdRef.current]
      ?.busted;
  const playersSrc = sessionSnapshot?.players ?? players;
  const potsSrc = sessionSnapshot?.pots ?? pots;
  const phaseSrc = tournamentHeroBustTerminal
    ? "TABLE_FINISHED"
    : (sessionSnapshot?.phase ?? phase);
  const drawRoundSrc = sessionSnapshot?.drawRound ?? drawRound;
  const betRoundIndexSrc = sessionSnapshot?.betRoundIndex ?? betRoundIndex;
  const turnSeatSrc = tournamentHeroBustTerminal
    ? null
    : (sessionSnapshot?.turnSeat ?? turn);
  const betHeadSrc = sessionSnapshot?.betHead ?? betHead;
  const lastAggressorSrc = sessionSnapshot?.lastAggressor ?? lastAggressor;
  const currentBetSrc = sessionSnapshot?.currentBet ?? currentBet;
  const dealerSeatSrc = sessionSnapshot?.dealerSeat ?? dealerIdx;
  const raiseStatsSrc = sessionSnapshot?.raiseStats ?? {
    raiseCountThisRound,
    raisePerRound,
    raisePerSeatRound,
  };

  const tablePhase = tournamentHeroBustTerminal
    ? "TABLE_FINISHED"
    : (adapterViewProps?.tablePhase ?? phaseSrc);
  const isTableActionPhase = tablePhase === "BET" || tablePhase === "DRAW";
  const normalizedGameVariant = normalizeAppVariantId(gameVariant);
  const layoutProfile = useMemo(
    () => getVariantLayoutProfile(normalizedGameVariant),
    [normalizedGameVariant],
  );
  const isSingleTableBadugi =
    mode !== "tournament-mtt" &&
    normalizedGameVariant === APP_VARIANT_IDS.BADUGI;
  const isSingleTableDrawLowball =
    mode !== "tournament-mtt" && isDrawLowballAppVariant(normalizedGameVariant);
  const isDrawLowballControllerGame = isDrawLowballAppVariant(
    normalizedGameVariant,
  );
  // Board/stud controllers are also authoritative for the hero table in an
  // MTT.  Excluding tournament mode here silently sent those variants through
  // the legacy Badugi deal path (no board-game blind posting or street state).
  const isSingleTableBoardGame =
    BOARD_APP_VARIANT_IDS.has(normalizedGameVariant) ||
    STUD_APP_VARIANT_IDS.has(normalizedGameVariant) ||
    DRAMAHA_APP_VARIANT_IDS.has(normalizedGameVariant);
  const isSingleTableStudGame = STUD_APP_VARIANT_IDS.has(
    normalizedGameVariant,
  );
  // Dramaha owns its deck and draw transition in both cash and the Hero's MTT
  // table. Sending tournament draws through the legacy Badugi deck can reject
  // a visible Hero action and silently auto-pat the seat.
  const isSingleTableDramaha = DRAMAHA_APP_VARIANT_IDS.has(
    normalizedGameVariant,
  );
  const isSingleTableControllerDrawGame =
    isSingleTableDrawLowball || isSingleTableDramaha;
  const isControllerDrivenSingleTable =
    isSingleTableBadugi || isSingleTableDrawLowball || isSingleTableBoardGame;
  const preferControllerActionActor = shouldPreferControllerActionActor({
    singleTableController: isControllerDrivenSingleTable,
    drawLowball: isDrawLowballControllerGame,
    badugi: normalizedGameVariant === APP_VARIANT_IDS.BADUGI,
  });
  const safeEngineState = engineState ?? {};
  const effectiveControllerSnapshot = resolveEffectiveControllerSnapshot({
    sessionController: sessionControllerRef.current,
    sessionState: sessionControllerStateRef.current,
    candidates: [
      controllerUiSnapshotState,
      controllerSnapshot,
      engineStateRef.current,
      safeEngineState,
    ],
    variantId: normalizedGameVariant,
    matchesVariant: snapshotVariantMatchesAppVariant,
  });
  const controllerActor =
    typeof effectiveControllerSnapshot?.currentActor === "number"
      ? effectiveControllerSnapshot.currentActor
      : typeof effectiveControllerSnapshot?.turn === "number"
        ? effectiveControllerSnapshot.turn
        : null;
  const controllerSnapshotTerminal =
    Boolean(effectiveControllerSnapshot?.lastHandResult) ||
    [
      "SHOWDOWN",
      "HAND_RESULT",
      "WAITING_NEXT_HAND",
      "COMPLETE",
      "TERMINAL",
    ].includes(
      String(
        effectiveControllerSnapshot?.phase ??
          effectiveControllerSnapshot?.street ??
          "",
      ).toUpperCase(),
    );
  const engineSnapshotActor =
    typeof safeEngineState?.metadata?.actingPlayerIndex === "number"
      ? safeEngineState.metadata.actingPlayerIndex
      : typeof safeEngineState?.currentActor === "number"
        ? safeEngineState.currentActor
        : typeof safeEngineState?.nextTurn === "number"
          ? safeEngineState.nextTurn
          : typeof safeEngineState?.turn === "number"
            ? safeEngineState.turn
            : null;
  const liveControllerTurn = controllerSnapshotTerminal
    ? null
    : isSingleTableControllerDrawGame && typeof controllerActor === "number"
      ? controllerActor
      : isSingleTableControllerDrawGame &&
          typeof engineSnapshotActor === "number"
        ? engineSnapshotActor
        : typeof controllerActor === "number"
          ? controllerActor
          : typeof turnSeatSrc === "number"
            ? turnSeatSrc
            : typeof turn === "number"
              ? turn
              : null;
  const snapshotTurn =
    preferControllerActionActor && typeof liveControllerTurn === "number"
      ? liveControllerTurn
      : typeof turnSeatSrc === "number"
        ? turnSeatSrc
        : typeof safeEngineState?.metadata?.actingPlayerIndex === "number"
          ? safeEngineState.metadata.actingPlayerIndex
          : typeof safeEngineState?.nextTurn === "number"
            ? safeEngineState.nextTurn
            : typeof safeEngineState?.turn === "number"
              ? safeEngineState.turn
              : typeof controllerActor === "number"
                ? controllerActor
                : turn;
  const rawControllerTurn =
    typeof snapshotTurn === "number" && !Number.isNaN(snapshotTurn)
      ? snapshotTurn
      : null;
  const controllerTurn = tournamentHeroBustTerminal
    ? null
    : isTableActionPhase
      ? resolveActionSeatWithFallback({
          phase: tablePhase,
          controllerTurn: rawControllerTurn,
          legacyTurn: turnSeatSrc,
          players: playersSrc,
        })
      : rawControllerTurn;
  const isMobileDevice = deviceProfile.isMobile;
  const layoutMode = isMobileDevice ? "mobile" : "desktop";
  const shouldUseDesktopCanvasScale = false;
  const desktopCanvasScale = useDesktopCanvasScale({
    enabled: shouldUseDesktopCanvasScale,
    baseWidth: DESKTOP_CANVAS_BASE_WIDTH,
    baseHeight: DESKTOP_CANVAS_BASE_HEIGHT,
  });
  // Every poker family shares the same responsive mobile table.
  const shouldGateOrientation = false;
  useEffect(() => {
    if (!shouldUseDesktopCanvasScale) {
      setDebugScale(1);
      return;
    }
    setDebugScale(desktopCanvasScale.scale);
  }, [shouldUseDesktopCanvasScale, desktopCanvasScale.scale]);
  const screenLabel = useMemo(() => {
    if (authIsAuthenticated === false) return "Auth";
    if (currentScreen === "title") return "Title";
    if (currentScreen === "menu") return "Menu";
    if (currentScreen === "settings") return "Settings";
    if (currentScreen === "career") return "Career";
    if (currentScreen === "tournamentHub") return "TournamentHub";
    if (currentScreen === "handHistory") return "HandHistory";
    if (currentScreen === "handReplay") return "Replay";
    if (currentScreen === "chinesePoker") return "ChinesePoker";
    return "Game";
  }, [authIsAuthenticated, currentScreen]);

  const seatPlayerIds = useMemo(() => {
    return (playersSrc ?? [])
      .map((player, idx) => {
        if (!player) return null;
        if (String(player.seatType ?? "").toUpperCase() === "EMPTY")
          return null;
        if (player.busted || player.seatOut || player.isBusted) return null;
        const playerId =
          player?.playerId ??
          player?.tournamentPlayerId ??
          (idx === 0 && authUserId != null
            ? `user-${authUserId}`
            : `seat-${idx}`);
        return playerId;
      })
      .filter(Boolean);
  }, [authUserId, playersSrc]);

  const seatPlayerIdsKey = seatPlayerIds.join(",");

  const stableSeatPlayerIds = useMemo(
    () => seatPlayerIds,
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [seatPlayerIdsKey],
  );

  const refreshSeatStats = useCallback(async () => {
    if (!authToken) return;
    const ids = [...new Set(stableSeatPlayerIds.filter(Boolean))];
    if (!ids.length) return;
    const results = await Promise.all(
      ids.map((playerId) =>
        fetchSeatStats({
          playerId,
          accessToken: authToken,
          tokenType: authTokenType,
          limitHands: 200,
        }),
      ),
    );
    const next = {};
    results.forEach((payload) => {
      if (payload?.player_id) {
        next[payload.player_id] = payload;
      }
    });
    if (Object.keys(next).length > 0) {
      setRemoteSeatStatsByPlayerId((prev) => ({
        ...prev,
        ...next,
      }));
    }
  }, [authToken, authTokenType, stableSeatPlayerIds]);

  useEffect(() => {
    if (!authToken) return undefined;
    let active = true;
    refreshSeatStats().catch((err) => {
      if (active) console.warn("[stats] fetch failed", err);
    });
    const interval = window.setInterval(() => {
      refreshSeatStats().catch((err) => {
        if (active) console.warn("[stats] periodic fetch failed", err);
      });
    }, 30000);
    return () => {
      active = false;
      window.clearInterval(interval);
    };
  }, [authToken, refreshSeatStats]);

  const seatViews = useMemo(() => {
    const seatCount = playersSrc.length || NUM_PLAYERS;

    // まずは常に「players ベースの seat 情報」を組み立てる
    const baseSeats = playersSrc.map((player, idx) => {
      const clone = player ? clonePlayerState(player) : {};
      const playerId =
        clone?.playerId ??
        clone?.tournamentPlayerId ??
        (idx === 0 && authUserId != null
          ? `user-${authUserId}`
          : `seat-${idx}`);
      const stats =
        mergedSeatStatsByPlayerId[playerId] ??
        mergedSeatStatsByPlayerId[`seat-${idx}`];
      const avatarUrl = clone?.avatarUrl ?? null;
      const avatar = clone?.avatar ?? avatarUrl ?? "default_avatar";
      return {
        ...clone,
        playerId,
        stats,
        avatar,
        avatarUrl,
        seatIndex: idx,
        label: getPositionName(idx, dealerSeatSrc, playersSrc),
        isDealer: idx === dealerSeatSrc,
        isSB: seatCount ? idx === (dealerSeatSrc + 1) % seatCount : false,
        isBB: seatCount ? idx === (dealerSeatSrc + 2) % seatCount : false,
        isHero: idx === 0,
        isTurn: false,
      };
    });

    const normalized = mergeSeatViewsForDisplay({
      baseSeats,
      adapterSeatViews: adapterViewProps?.seatViews ?? [],
      phase,
      variantId: normalizedGameVariant,
    });
    return normalized.map((seat, idx) => ({
      ...seat,
      isTurn: isTableActionPhase && idx === controllerTurn,
    }));
  }, [
    adapterViewProps?.seatViews,
    playersSrc,
    dealerSeatSrc,
    controllerTurn,
    isTableActionPhase,
    authUserId,
    mergedSeatStatsByPlayerId,
    phase,
    normalizedGameVariant,
  ]);

  const seatLabels = useMemo(
    () =>
      seatViews.map(
        (seat, idx) =>
          seat?.label ??
          getPositionName(
            typeof seat?.seatIndex === "number" ? seat.seatIndex : idx,
            dealerSeatSrc,
            seatViews,
          ),
      ),
    [seatViews, dealerSeatSrc],
  );
  const tableSeatViews = useMemo(
    () => compactTournamentSeatViews(seatViews, { isTournament }),
    [isTournament, seatViews],
  );
  const eliminatedRailEntries = useMemo(
    () =>
      isTournament
        ? buildTournamentEliminatedRailEntries(seatViews, { limit: 5, tournamentPlayers: tournamentStateRef.current?.players })
        : [],
    [isTournament, seatViews, tournamentHudState],
  );
  const hudInfo = adapterViewProps?.hudInfo ?? null;
  const controlsConfig = adapterViewProps?.controlsConfig ?? null;
  const controllerDealerIdx = controllerSnapshot?.dealerIdx ?? dealerIdx;
  const liveTournamentHudState = useMemo(() => {
    if (!isTournament || !tournamentHudState) return tournamentHudState;
    const state = tournamentStateRef.current;
    if (!state?.players || !Array.isArray(playersSrc))
      return tournamentHudState;

    // SOURCE OF TRUTH: tournamentStateRef is updated synchronously in
    // applyTournamentStateUpdate before the async React state updates fire.
    // Using it as the floor prevents the regression where a stale
    // tournamentHudState (e.g. 18) is returned after playersSrc has already
    // been refreshed to the new table composition with no stack-zero players.
    const confirmedRemaining = Number.isFinite(Number(state.playersRemaining))
      ? Math.max(0, Number(state.playersRemaining))
      : Number(tournamentHudState.playersRemaining);

    // Detect mid-hand busts: hero-table players whose stack has reached 0
    // but tournamentMTT hasn't yet processed the hand result.
    const pendingBustedIds = new Set(
      playersSrc
        .filter(
          (player) =>
            player?.tournamentPlayerId &&
            (player.seatOut ||
              player.isBusted ||
              Math.max(0, Number(player.stack) || 0) <= 0),
        )
        .map((player) => player.tournamentPlayerId),
    );
    const alreadyBusted = new Set(
      Object.values(state.players)
        .filter((player) => player?.busted)
        .map((player) => player.id),
    );
    const pendingCount = [...pendingBustedIds].filter(
      (id) => !alreadyBusted.has(id),
    ).length;

    const playersRemaining = Math.max(0, confirmedRemaining - pendingCount);

    if (
      playersRemaining === Number(tournamentHudState.playersRemaining) &&
      pendingCount === 0
    ) {
      return tournamentHudState;
    }

    const totalEntrants =
      tournamentHudState.totalEntrants ??
      tournamentHudState.totalPlayers ??
      state.totalPlayers ??
      0;
    const liveStacksById = new Map(
      playersSrc
        .filter((player) => player?.tournamentPlayerId)
        .map((player) => [
          player.tournamentPlayerId,
          Math.max(0, Number(player.stack) || 0),
        ]),
    );
    const totalChipsInPlay = Object.values(state.players).reduce(
      (sum, player) => {
        if (!player || player.busted || pendingBustedIds.has(player.id))
          return sum;
        return (
          sum +
          (liveStacksById.get(player.id) ??
            Math.max(0, Number(player.stack) || 0))
        );
      },
      0,
    );
    const averageStack =
      playersRemaining > 0
        ? Math.floor(totalChipsInPlay / playersRemaining)
        : null;
    return {
      ...tournamentHudState,
      playersRemaining,
      playersRemainingText: `Players Remaining: ${playersRemaining} / ${totalEntrants}`,
      averageStack,
    };
  }, [isTournament, playersSrc, tournamentHudState]);
  const tournamentHud =
    isTournament && liveTournamentHudState ? (
      <>
        <TournamentHUD
          {...liveTournamentHudState}
          levelEndsAt={tournamentStateRef.current?.levelEndsAt}
          language={language}
          compact
          placement="side"
          mobileCompact={isMobileDevice}
        />
        <TournamentBreakOverlay
          breakState={tournamentBreakState}
          onComplete={completeTournamentBreak}
        />
      </>
    ) : null;
  const [uiPerf, setUiPerf] = useState({
    loadTime: null,
    lastInteractionDuration: null,
    lastInteractionLabel: "",
  });
  const [locale] = useState(() => {
    if (typeof navigator === "undefined") return "en";
    return navigator.language ?? "en";
  });
  const performanceSupported =
    typeof window !== "undefined" && typeof performance !== "undefined";
  useEffect(() => {
    if (!performanceSupported) return undefined;
    const start = performance.now();
    const handleLoad = () => {
      setUiPerf((prev) => ({
        ...prev,
        loadTime: Math.round(performance.now() - start),
      }));
    };
    if (typeof document !== "undefined" && document.readyState === "complete") {
      handleLoad();
      return undefined;
    }
    window.addEventListener("load", handleLoad);
    return () => window.removeEventListener("load", handleLoad);
  }, [performanceSupported]);
  const ratingState = useRatingState();
  const rankInfo = useMemo(
    () => computeRankFromRating(ratingState.globalRating),
    [ratingState.globalRating],
  );
  const heroHistoryLimit = 4;
  const HERO_TRACKER_STORAGE_KEY = "badugi.heroTracker";

  const getHeroTrackerStorage = useCallback(() => {
    if (guestTrial) return null;
    if (typeof window === "undefined" || !window.localStorage) return null;
    return window.localStorage;
  }, [guestTrial]);

  function loadHeroTrackerState() {
    const storage = getHeroTrackerStorage();
    if (!storage) return null;
    try {
      const raw = storage.getItem(HERO_TRACKER_STORAGE_KEY);
      if (!raw) return null;
      return JSON.parse(raw);
    } catch (err) {
      console.warn("Failed to parse hero tracker state", err);
      return null;
    }
  }

  const persistHeroTrackerState = useCallback((state) => {
    const storage = getHeroTrackerStorage();
    if (!storage) return;
    try {
      if (state) {
        storage.setItem(HERO_TRACKER_STORAGE_KEY, JSON.stringify(state));
      } else {
        storage.removeItem(HERO_TRACKER_STORAGE_KEY);
      }
    } catch (err) {
      console.warn("Failed to persist hero tracker state", err);
    }
  }, [getHeroTrackerStorage]);

  const [heroTracker, setHeroTracker] = useState(
    () =>
      loadHeroTrackerState() ?? {
        wins: 0,
        losses: 0,
        draws: 0,
        streak: 0,
        lastOutcome: null,
        history: [],
        lastRatingDelta: 0,
      },
  );
  useEffect(() => {
    persistHeroTrackerState(heroTracker);
  }, [heroTracker, persistHeroTrackerState]);
  useEffect(() => {
    installHumanBenchmarkLogDevTools();
  }, []);
  const [handResultSummary, setHandResultSummary] = useState(null);
  const [handResultVisible, setHandResultVisible] = useState(false);
  const [cashOutSummary, setCashOutSummary] = useState(null);
  const [devTierOverride, setDevTierOverride] = useState(() =>
    loadAiTierOverride(),
  );
  const [cashTierChoice, setCashTierChoice] = useState(null);
  const cashAiTierConfig = useMemo(
    () =>
      resolveAiTierForGameContext({
        mode: "cash",
        devTierOverride,
        cashTierId: normalizedGameVariant === APP_VARIANT_IDS.BADUGI
          ? (cashTierChoice ?? new URLSearchParams(location.search).get("aiTier"))
          : null,
      }),
    [cashTierChoice, devTierOverride, location.search, normalizedGameVariant],
  );
  const [tournamentStageTierConfig, setTournamentStageTierConfig] = useState(
    () =>
      resolveAiTierForGameContext({
        mode: "tournament-mtt",
        config: DEFAULT_STORE_TOURNAMENT_CONFIG,
        tournamentSession: loadActiveTournamentSession(),
      }),
  );
  const tournamentAiTierConfig = useMemo(
    () =>
      devTierOverride
        ? getTierById(devTierOverride)
        : tournamentStageTierConfig,
    [devTierOverride, tournamentStageTierConfig],
  );
  const activeAiTierConfig = useMemo(
    () => (isTournament ? tournamentAiTierConfig : cashAiTierConfig),
    [cashAiTierConfig, isTournament, tournamentAiTierConfig],
  );
  const getAiDecisionContextForActor = useCallback(
    (actor = null) =>
      buildAiContext({
        variantId: normalizedGameVariant,
        tierConfig: activeAiTierConfig,
        opponentStats: {},
        personalityId: actor?.personalityId ?? "balanced",
        personality: actor?.personality ?? null,
      }),
    [activeAiTierConfig, normalizedGameVariant],
  );
  const [p2pCaptureEnabled, setP2pCaptureEnabled] = useState(() =>
    loadP2pCaptureFlag(),
  );
  const tierOptions = useMemo(
    () =>
      listTierIds().map((tierId) => ({
        id: tierId,
        label: getTierById(tierId)?.label ?? tierId,
      })),
    [],
  );

  const deckRef = useRef(null);

  useEffect(() => {
    if (engine?.getDeckManager) {
      const shared = engine.getDeckManager();
      if (shared) {
        deckRef.current = shared;
      }
      return;
    }
    if (!deckRef.current && gameDefinition?.createDeck) {
      deckRef.current = gameDefinition.createDeck();
    }
  }, [engine, gameDefinition]);

  const getDeckManager = useCallback(() => {
    if (engine?.getDeckManager) {
      const shared = engine.getDeckManager();
      if (shared && deckRef.current !== shared) {
        deckRef.current = shared;
      }
      return shared;
    }
    if (!deckRef.current && gameDefinition?.createDeck) {
      deckRef.current = gameDefinition.createDeck();
    }
    return deckRef.current;
  }, [engine, gameDefinition]);

  const buildSeatCardBuckets = useCallback((snapshot) => {
    const buckets = {};
    (snapshot ?? []).forEach((player, idx) => {
      buckets[`seat${idx}`] = player?.hand ?? [];
    });
    return buckets;
  }, []);

  const getDeckSnapshot = useCallback(() => {
    const deckManager = getDeckManager();
    if (deckManager && typeof deckManager.getState === "function") {
      const state = deckManager.getState();
      return {
        deck: state.deck ?? [],
        discard: state.discardPile ?? [],
        burn: state.burnPile ?? [],
      };
    }
    return { deck: [], discard: [], burn: [] };
  }, [getDeckManager]);

  const applyDeckSnapshot = useCallback(
    (payload = {}) => {
      const { deck, discard, burn } = getDeckSnapshot();
      return {
        ...payload,
        deck,
        discard,
        burn,
      };
    },
    [getDeckSnapshot],
  );

  const warnLegacySingleTablePath = (reason) => {
    if (process.env.NODE_ENV === "production") return;
    console.warn("[LEGACY][SINGLE-TABLE] Fallback path:", reason);
  };

  // Render-local legacy bridge; the consuming callback deliberately tracks its identity.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const syncLegacyFromControllerSnapshot = (
    snapshot,
    { seatIndex = null, scheduleAfterBet = false } = {},
  ) => {
    if (!snapshot || !Array.isArray(snapshot.players)) return null;
    const snapshotShape = assertNoHandShapeContamination({
      variantId: gameVariantRef.current ?? gameVariant,
      snapshot,
    });
    if (snapshotShape.status === "FAIL") {
      console.warn("[SNAPSHOT_REJECTED_HAND_SHAPE_MISMATCH]", {
        variantId: gameVariantRef.current ?? gameVariant,
        violations: snapshotShape.violations,
      });
      return null;
    }
    const sourcePlayers = (snapshot.players ?? []).map((player) => {
      if (!player || !Array.isArray(player.holeCards)) return player;
      return {
        ...player,
        hand: Array.isArray(player.hand) ? player.hand : [...player.holeCards],
        betThisRound: player.betThisRound ?? player.betThisStreet ?? 0,
        bet: player.bet ?? player.betThisStreet ?? 0,
        totalInvested: player.totalInvested ?? 0,
      };
    });
    const normalizedPlayers = setPlayerSnapshot(sourcePlayers);
    const snapshotNextTurn =
      typeof snapshot.nextTurn === "number"
        ? snapshot.nextTurn
        : typeof snapshot.turn === "number"
          ? snapshot.turn
          : typeof snapshot.currentActor === "number"
            ? snapshot.currentActor
            : typeof snapshot?.metadata?.actingPlayerIndex === "number"
              ? snapshot.metadata.actingPlayerIndex
              : null;
    const resolvedCurrentBet =
      typeof snapshot.currentBet === "number"
        ? snapshot.currentBet
        : (snapshot.metadata?.currentBet ?? currentBet);
    const resolvedBetHead =
      snapshot.betHead ?? snapshot.metadata?.betHead ?? betHead;
    const resolvedLastAggressor =
      snapshot.lastAggressor ??
      snapshot.metadata?.lastAggressor ??
      lastAggressor;
    const engineSnapshot = applyDeckSnapshot({
      ...snapshot,
      players: normalizedPlayers,
      nextTurn: snapshotNextTurn,
      turn: snapshotNextTurn,
      metadata: {
        ...(snapshot.metadata ?? {}),
        currentBet: resolvedCurrentBet,
        betHead: resolvedBetHead,
        lastAggressor: resolvedLastAggressor,
        actingPlayerIndex: snapshotNextTurn,
      },
    });
    const snapshotStreet = snapshot.street ?? snapshot.phase ?? null;
    if (!isSingleTableStudGame) {
      controllerStreetRef.current = null;
      studStreetPauseUntilRef.current = 0;
    } else if (snapshotStreet) {
      const previousStreet = controllerStreetRef.current;
      const hero = normalizedPlayers[0] ?? null;
      const heroCanStillAct =
        hero &&
        !hero.folded &&
        !hero.seatOut &&
        !hero.allIn &&
        (Number(hero.stack) || 0) > 0;
      const advancedVisibleStudStreet =
        ((previousStreet &&
          previousStreet !== snapshotStreet &&
          previousStreet !== "SHOWDOWN") ||
          !previousStreet) &&
        snapshotStreet !== "THIRD" &&
        snapshotStreet !== "SHOWDOWN";
      controllerStreetRef.current = snapshotStreet;
      if (
        advancedVisibleStudStreet &&
        heroCanStillAct &&
        typeof snapshotNextTurn === "number" &&
        snapshotNextTurn !== 0
      ) {
        studStreetPauseUntilRef.current = Math.max(
          studStreetPauseUntilRef.current,
          Date.now() + STUD_STREET_AUTOPLAY_PAUSE_MS,
        );
        setStudStreetPauseToken((token) => token + 1);
      }
    }
    syncEngineSnapshot(engineSnapshot);
    setControllerUiSnapshotState(engineSnapshot);
    if (typeof snapshotNextTurn === "number" || snapshotNextTurn === null) {
      setTurn(snapshotNextTurn);
    }
    bumpControllerSyncVersion((version) => version + 1);
    const shouldApplyControllerSnapshotDirectly =
      !isSingleTableBadugi ||
      Boolean(snapshot.phase || snapshot.street || snapshot.lastHandResult);
    if (shouldApplyControllerSnapshotDirectly) {
      setPots(
        Array.isArray(snapshot.pots)
          ? snapshot.pots.map((pot) => ({ ...pot }))
          : [],
      );
      setCurrentBet(resolvedCurrentBet ?? 0);
      setBetHead(resolvedBetHead ?? null);
      setLastAggressor(resolvedLastAggressor ?? null);
      setTurn(snapshotNextTurn);
      const drawResultSummary = snapshot.lastHandResult ?? null;
      if (drawResultSummary) {
        // Board/stud controllers settle their own showdown.  The legacy
        // tournament path used to advance the MTT only from the Badugi
        // showdown callback, so an NLH hand could finish visually while the
        // field, blind clock, and persisted tournament stayed on hand one.
        // The completion helper is hand-idempotent and is therefore safe if a
        // second legacy callback reports the same physical hand.
        applyHeroTournamentHandCompletion(normalizedPlayers);
        const showdownHandId =
          snapshot.metadata?.handId ??
          snapshot.handId ??
          handIdRef.current ??
          "unknown-hand";
        if (
          e2eLogEnabledRef.current &&
          shouldEmitE2EAction(`showdown:${showdownHandId}`)
        ) {
          const showdownRound = Number.isFinite(
            snapshot.drawRound ?? snapshot.drawRoundIndex,
          )
            ? (snapshot.drawRound ?? snapshot.drawRoundIndex)
            : drawRoundTracker.current;
          console.log(
            `[E2E-ACTION] handId=${showdownHandId} street=showdown streetRound=${showdownRound} phase=SHOWDOWN round=${showdownRound} seat=- name=TABLE action=Showdown stackBefore=? stackAfter=? betBefore=? betAfter=? hand= turn=null drawRound=${showdownRound} betRound=${betRoundTracker.current} metadata={}`,
          );
        }
        if (!handSavedRef.current) {
          finishHand({
            playersSnapshot: normalizedPlayers,
            summary:
              snapshot.metadata?.showdownSummary ??
              drawResultSummary.results ??
              [],
            totalPot:
              snapshot.metadata?.showdownTotal ??
              drawResultSummary.pot ??
              drawResultSummary.totalPot ??
              0,
            precomputedResult: drawResultSummary,
          });
        } else {
          setHandResultSummary(drawResultSummary);
          setHandResultVisible(true);
          setShowNextButton(true);
          setPhase("HAND_RESULT");
          updateShowdown({
            phase: "SHOWDOWN",
            players: normalizedPlayers,
            pots: Array.isArray(snapshot.pots) ? snapshot.pots : [],
            handResultVisible: true,
            handResultSummary: drawResultSummary,
            showNextButton: true,
          });
        }
      } else if (snapshot.phase) {
        setPhase(snapshot.phase);
      }
      if (Number.isFinite(snapshot.drawRound ?? snapshot.drawRoundIndex)) {
        const nextDrawRound = snapshot.drawRound ?? snapshot.drawRoundIndex;
        setDrawRoundValue(nextDrawRound);
        setBetRoundValue(snapshot.betRoundIndex ?? nextDrawRound);
      }
      updateAfterActionFromSnapshot(engineSnapshot);
      return { normalizedPlayers, engineSnapshot, nextTurn: snapshotNextTurn };
    }
    if (typeof seatIndex === "number") {
      const clonedForAfterBet = normalizedPlayers
        .map(clonePlayerState)
        .filter(Boolean);
      if (scheduleAfterBet) {
        setTimeout(
          () => afterBetActionWithSnapshot(clonedForAfterBet, seatIndex),
          0,
        );
      } else {
        afterBetActionWithSnapshot(clonedForAfterBet, seatIndex);
      }
    }
    return { normalizedPlayers, engineSnapshot, nextTurn: snapshotNextTurn };
  };

  const collectActiveCards = useCallback((snapshot) => {
    const cards = [];
    (snapshot ?? []).forEach((player) => {
      if (Array.isArray(player?.hand) && player.hand.length) {
        cards.push(...player.hand);
      }
    });
    return cards;
  }, []);

  const snapshotSeatHands = useCallback((snapshotPlayers) => {
    const source = Array.isArray(snapshotPlayers) ? snapshotPlayers : [];
    return source.map((player) =>
      Array.isArray(player?.hand) ? [...player.hand] : [],
    );
  }, []);

  const verifyDeckIntegrityOrThrow = useCallback(
    (contextLabel, seatSnapshot = null) => {
      const deckManager = getDeckManager();
      if (!deckManager || typeof deckManager.getState !== "function") return;
      const state = deckManager.getState();
      const seats = Array.isArray(seatSnapshot)
        ? seatSnapshot
        : (playersRef.current ?? []);
      const seatCards = seats.reduce(
        (sum, player) => sum + (player?.hand?.length ?? 0),
        0,
      );
      const deckCount = Array.isArray(state.deck) ? state.deck.length : 0;
      const discardCount = Array.isArray(state.discardPile)
        ? state.discardPile.length
        : 0;
      const burnCount = Array.isArray(state.burnPile)
        ? state.burnPile.length
        : 0;
      const total = deckCount + discardCount + burnCount + seatCards;
      if (total !== 52) {
        console.error("[DECK][INTEGRITY_FAIL][UI]", {
          context: contextLabel,
          total,
          deck: state.deck,
          discard: state.discardPile,
          burn: state.burnPile,
          seats: seats.map((player) => player?.hand ?? []),
        });
        throw new Error("Badugi deck integrity violated (ui)");
      }
    },
    [getDeckManager],
  );

  const buildNlhTableConfig = useCallback(
    (roster = players) => ({
      seats: roster.map((player, idx) => ({
        seatIndex: idx,
        playerId: player?.playerId ?? null,
        name: player?.name ?? `Seat ${idx + 1}`,
        avatar: player?.avatar ?? null,
        avatarUrl: player?.avatarUrl ?? null,
        cpuCharacterId: player?.cpuCharacterId ?? null,
        cpuStyle: player?.cpuStyle ?? null,
        tournamentPlayerId: player?.tournamentPlayerId ?? null,
        tournamentSeatIndex: player?.tournamentSeatIndex ?? null,
        stack: player?.stack ?? 0,
        seatOut: player?.seatOut ?? false,
      })),
      blinds: { sb: SB, bb: BB, ante: currentAnte },
    }),
    [players, SB, BB, currentAnte],
  );

  const ensureGameController = useCallback(() => {
    const variantId = normalizeAppVariantId(
      gameVariantRef.current ?? gameVariant,
    );
    const needsNew =
      !gameControllerRef.current || controllerVariantRef.current !== variantId;
    if (needsNew) {
      if (
        gameControllerRef.current ||
        sessionControllerRef.current ||
        controllerUiSnapshotState ||
        engineStateRef.current
      ) {
        try {
          gameControllerRef.current?.destroy?.();
          gameControllerRef.current?.dispose?.();
        } catch (error) {
          console.warn(
            "[RESET][CROSS_VARIANT] controller disposal failed",
            error,
          );
        }
        gameControllerRef.current = null;
        controllerVariantRef.current = null;
        controllerStreetRef.current = null;
        sessionControllerRef.current = null;
        sessionControllerStateRef.current = null;
        setControllerUiSnapshotState(null);
        engineStateRef.current = null;
        setEngineState(null);
      }
      gameControllerRef.current = createAppGameController({
        variantId,
        tableConfig: buildNlhTableConfig(),
        drawConfig: {
          seatConfig: Array.isArray(seatConfigRef.current)
            ? [...seatConfigRef.current]
            : [...DEFAULT_SEAT_TYPES],
          startingStack: startingStackRef.current ?? DEFAULT_STARTING_STACK,
          heroProfile,
          dealerIndex: dealerIdx,
          structure: { sb: SB, bb: BB, ante: currentAnte },
        },
        badugiConfig: {
          numSeats: NUM_PLAYERS,
          blindStructure: activeBlindStructure,
          lastStructureIndex,
          evaluateHand: evaluateBadugi,
        },
      });
      controllerVariantRef.current = variantId;
    } else if (variantId === APP_VARIANT_IDS.BADUGI) {
      gameControllerRef.current.updateConfig({
        blindStructure: activeBlindStructure,
        lastStructureIndex,
        evaluateHand: evaluateBadugi,
      });
    } else if (
      (BOARD_APP_VARIANT_IDS.has(variantId) ||
        STUD_APP_VARIANT_IDS.has(variantId) ||
        DRAMAHA_APP_VARIANT_IDS.has(variantId)) &&
      typeof gameControllerRef.current.updateTableConfig === "function"
    ) {
      gameControllerRef.current.updateTableConfig(buildNlhTableConfig());
    }
    return gameControllerRef.current;
  }, [
    gameVariant,
    buildNlhTableConfig,
    heroProfile,
    dealerIdx,
    SB,
    BB,
    currentAnte,
    activeBlindStructure,
    controllerUiSnapshotState,
    evaluateBadugi,
    lastStructureIndex,
  ]);

  const tryControllerBetAction = useCallback(
    ({ actionType, amount = 0, seatIndex = 0, metadata = {} }) => {
      const activeMode = modeRef.current ?? mode;
      const fallbackDrawController =
        activeMode !== "tournament-mtt" &&
        isDrawLowballControllerGame &&
        gameControllerRef.current?.applyAction
          ? gameControllerRef.current
          : null;
      const hasActionController = Boolean(
        (sessionControllerRef.current && sessionControllerStateRef.current) ||
        fallbackDrawController,
      );
      if (!isControllerDrivenSingleTable && !hasActionController) return null;
      const normalizedType =
        typeof actionType === "string" && actionType.length
          ? actionType.toLowerCase()
          : "call";
      if (isSingleTableBoardGame) {
        const controller = ensureGameController();
        if (!controller || typeof controller.applyPlayerAction !== "function")
          return null;
        const result = controller.applyPlayerAction({
          seatIndex,
          action: normalizedType,
          amount,
          metadata,
        });
        if (!result?.success) {
          return {
            rejected: true,
            code: result?.reason ?? "board-action-rejected",
            message: result?.reason ?? "action rejected",
            events: [],
          };
        }
        return {
          snapshot: controller.getSnapshot(),
          events: [],
        };
      }
      const usingFallbackDrawController =
        !sessionControllerRef.current && Boolean(fallbackDrawController);
      const controller = sessionControllerRef.current ?? fallbackDrawController;
      let controllerState =
        sessionControllerStateRef.current ??
        (usingFallbackDrawController
          ? (fallbackDrawController?._lastState ?? null)
          : null);
      if (!controller || !controllerState) {
        return {
          rejected: true,
          code: !controller
            ? "session-controller-missing"
            : "session-controller-state-missing",
          message: !controller
            ? "session controller is not available"
            : "session controller state is not available",
          events: [],
        };
      }
      if (
        activeMode === "tournament-mtt" &&
        !isDrawLowballControllerGame &&
        isTableActionPhase &&
        typeof controller.syncFromExternalState === "function"
      ) {
        const livePlayers = (playersRef.current ?? [])
          .map(clonePlayerState)
          .filter(Boolean);
        const livePots = (potsRef.current ?? []).map((pot) => ({ ...pot }));
        const liveActor =
          typeof controllerTurn === "number"
            ? controllerTurn
            : typeof turn === "number"
              ? turn
            : typeof engineStateRef.current?.currentActor === "number"
              ? engineStateRef.current.currentActor
              : typeof engineStateRef.current?.nextTurn === "number"
                ? engineStateRef.current.nextTurn
                : null;
        const liveCurrentBet = Math.max(
          Math.max(0, Number(currentBet) || 0),
          ...livePlayers.map((player) =>
            Math.max(
              0,
              Number(
                player?.betThisStreet ??
                  player?.betThisRound ??
                  player?.bet ??
                  0,
              ) || 0,
            ),
          ),
        );
        const sourceSnapshot = controller.getUiSnapshot(controllerState) ?? {};
        if (normalizedGameVariant === APP_VARIANT_IDS.BADUGI &&
            typeof controller.updateConfig === "function") {
          const levelIndex = Math.max(0, Number(sourceSnapshot.blindLevelIndex) || 0);
          const blindStructure = [...(controller.config?.blindStructure ?? [])];
          blindStructure[levelIndex] = {
            ...(blindStructure[levelIndex] ?? {}),
            sb: SB,
            bb: BB,
            ante: currentAnte,
          };
          controller.updateConfig({ betSize: BB, blindStructure });
        }
        const liveSnapshot = {
          ...sourceSnapshot,
          variantId: normalizedGameVariant,
          handId: handIdRef.current ?? sourceSnapshot.handId,
          phase,
          street: phase,
          players: livePlayers,
          pots: livePots,
          dealerIdx,
          dealerSeat: dealerIdx,
          currentBet: liveCurrentBet,
          drawRound,
          drawRoundIndex: drawRound,
          betRoundIndex,
          currentActor: liveActor,
          actingPlayerIndex: liveActor,
          nextTurn: liveActor,
          turn: liveActor,
          metadata: {
            ...(sourceSnapshot.metadata ?? {}),
            currentBet: liveCurrentBet,
            drawRoundIndex: drawRound,
            betRoundIndex,
            actingPlayerIndex: liveActor,
          },
        };
        const syncedState = controller.syncFromExternalState({
          snapshot: liveSnapshot,
          context: controllerState.context ?? null,
          handIndex: controllerState.handIndex ?? null,
        });
        if (syncedState) {
          controllerState = syncedState;
          sessionControllerStateRef.current = syncedState;
        }
      }
      try {
        const sanitizedMetadata = { ...(metadata ?? {}) };
        delete sanitizedMetadata.raiseCap;
        delete sanitizedMetadata.raiseCountThisRound;
        const actionPayload = {
          seatIndex,
          betSize,
          payload: {
            type:
              normalizedType.toUpperCase() === "DRAW" ? "DRAW" : normalizedType,
            amount,
            ...sanitizedMetadata,
          },
        };
        const result = controller.applyAction(controllerState, actionPayload);
        if (!result || !result.state) {
          return {
            rejected: true,
            code: "session-controller-no-state",
            message: "session controller returned no next state",
            events: Array.isArray(result?.events) ? result.events : [],
          };
        }
        const events = Array.isArray(result.events) ? result.events : [];
        const rejectionEvent = events.find(
          (event) => event?.type === "invalidAction" || event?.type === "error",
        );
        if (rejectionEvent) {
          return {
            rejected: true,
            code: rejectionEvent?.code ?? result?.code ?? null,
            message:
              rejectionEvent?.error ??
              rejectionEvent?.message ??
              "action rejected",
            events,
          };
        }
        sessionControllerStateRef.current = result.state;
        if (usingFallbackDrawController) {
          sessionControllerRef.current = controller;
          sessionControllerRef.current.__appVariantId = normalizedGameVariant;
          gameControllerRef.current = controller;
          controllerVariantRef.current = normalizedGameVariant;
        }
        const snapshot = controller.getUiSnapshot(result.state);
        if (snapshot) {
          updateAfterActionFromSnapshot(snapshot);
          if (normalizedType === "fold") {
            const foldedPlayer = Array.isArray(snapshot.players)
              ? snapshot.players[seatIndex]
              : null;
            logE2EEvent("FOLD", {
              seat: seatIndex,
              stackAfter:
                typeof foldedPlayer?.stack === "number"
                  ? foldedPlayer.stack
                  : null,
              hasFolded: true,
            });
          }
        }
        return {
          snapshot,
          actionSnapshot: result.actionSnapshot ?? snapshot,
          events,
        };
      } catch (error) {
        console.warn("[CTRL][BET] applyAction failed", error);
        return {
          rejected: true,
          code: "session-controller-exception",
          message: error?.message ?? "session controller applyAction failed",
          events: [],
        };
      }
    },
    // logE2EEvent is a hoisted diagnostic helper and intentionally stays outside
    // the dependency list to avoid changing the action callback's lifecycle.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [
      ensureGameController,
      isControllerDrivenSingleTable,
      isDrawLowballControllerGame,
      isSingleTableBoardGame,
      currentBet,
      dealerIdx,
      betSize,
      SB,
      BB,
      currentAnte,
      drawRound,
      betRoundIndex,
      mode,
      normalizedGameVariant,
      phase,
      controllerTurn,
      isTableActionPhase,
      turn,
      updateAfterActionFromSnapshot,
    ],
  );

  useEffect(() => {
    ensureGameController();
    const normalizedVariant = normalizeAppVariantId(gameVariant);
    if (
      normalizedVariant === APP_VARIANT_IDS.NLH ||
      normalizedVariant === APP_VARIANT_IDS.FLH ||
      STUD_APP_VARIANT_IDS.has(normalizedVariant)
    ) {
      ensureNLHUIAdapterRegistered();
    } else if (
      normalizedVariant === APP_VARIANT_IDS.PLO ||
      normalizedVariant === APP_VARIANT_IDS.PLO8 ||
      normalizedVariant === APP_VARIANT_IDS.FLO8 ||
      normalizedVariant === APP_VARIANT_IDS.BIG_O ||
      normalizedVariant === APP_VARIANT_IDS.FIVE_CARD_PLO
    ) {
      ensurePLOUIAdapterRegistered();
    } else if (DRAMAHA_APP_VARIANT_IDS.has(normalizedVariant)) {
      ensureDramahaUIAdaptersRegistered();
    } else if (isDrawLowballAppVariant(normalizedVariant)) {
      ensureDrawLowballUIAdaptersRegistered();
    } else {
      ensureBadugiUIAdapterRegistered({ gameDefinition });
    }
    const adapter = getGameUIAdapter(normalizedVariant) ?? null;
    setUIAdapterSelection((previous) =>
      previous?.variantId === normalizedVariant && previous.adapter === adapter
        ? previous
        : { variantId: normalizedVariant, adapter },
    );
  }, [ensureGameController, gameDefinition, gameVariant]);
  const setDrawRoundValue = useCallback((value) => {
    const previous = drawRoundTracker.current;
    const raw = typeof value === "function" ? value(previous) : value;
    const numeric = Number(raw);
    if (!Number.isFinite(numeric)) {
      console.warn(
        "[ROUND-TRACK] setDrawRoundValue called with non-finite value",
        value,
      );
      return previous;
    }
    const normalized = Math.min(Math.max(numeric, 0), MAX_DRAWS);
    drawRoundTracker.current = normalized;
    setDrawRound(normalized);
    console.debug(
      `[ROUND-TRACK] setDrawRoundValue ${normalized} (prev=${previous}, tracker=${drawRoundTracker.current})`,
    );
    return normalized;
  }, [MAX_DRAWS]);

  const setBetRoundValue = useCallback((value) => {
    const previous = betRoundTracker.current;
    const numeric = Number(value);
    if (!Number.isFinite(numeric)) {
      console.warn(
        "[ROUND-TRACK] setBetRoundValue called with non-finite value",
        value,
      );
      return previous;
    }
    const normalized = Math.min(Math.max(numeric, 0), MAX_DRAWS);
    betRoundTracker.current = normalized;
    setBetRoundIndex(normalized);
    console.debug(
      `[ROUND-TRACK] setBetRoundValue ${normalized} (prev=${previous}, tracker=${betRoundTracker.current})`,
    );
    return normalized;
  }, [MAX_DRAWS]);

  function getPhaseRoundLabel(targetPhase) {
    const drawIdx = Math.max(0, Number(drawRoundTracker.current) || 0);
    if (targetPhase === "DRAW") {
      return drawIdx * 2 + 1;
    }
    if (targetPhase === "SHOWDOWN") {
      return drawIdx * 2 + 2;
    }
    return drawIdx * 2;
  }

  function getStreetRound(targetPhase) {
    if (targetPhase === "DRAW" || targetPhase === "SHOWDOWN") {
      return Math.max(0, Number(drawRoundTracker.current) || 0);
    }
    return Math.max(0, Number(betRoundTracker.current) || 0);
  }

  function currentBetRoundIndex() {
    return Math.min(betRoundIndex, MAX_DRAWS);
  }

  const [transitioning, setTransitioning] = useState(false);
  const transitioningRef = useRef(transitioning);
  useEffect(() => {
    transitioningRef.current = transitioning;
  }, [transitioning]);
  const [showNextButton, setShowNextButton] = useState(false);

  const handSavedRef = useRef(false);
  const tournamentCompletedHandIdRef = useRef(null);
  const sentHandIdsRef = useRef(new Set());
  const handIdRef = useRef(null);
  const showdownTokenRef = useRef(0);
  const handStartStacksRef = useRef([]);
  const handHistoryRef = useRef(null);
  const handHistoryBufferRef = useRef([]);
  const currentHandHistoryRef = useRef(null);
  setHandHistoryAccessors({
    readCurrent: () => cloneHandHistory(handHistoryRef.current),
    readBuffer: () => {
      const memoryHands = Array.isArray(handHistoryBufferRef.current)
        ? handHistoryBufferRef.current
            .filter((entry) => entry != null)
            .map(cloneHandHistory)
        : [];
      return mergeHandHistoryLists(
        memoryHands,
        readPersistedHandHistory({ limit: 200 }),
      );
    },
    findById: (handId) => {
      if (!handId) return null;
      if (handHistoryRef.current?.handId === handId) {
        return cloneHandHistory(handHistoryRef.current);
      }
      const buffer = handHistoryBufferRef.current ?? [];
      const match = buffer.find((entry) => entry?.handId === handId);
      return match
        ? cloneHandHistory(match)
        : findPersistedHandHistoryById(handId);
    },
  });
  const appendCanonicalHandEvent = useCallback((event) => {
    if (!handHistoryRef.current || !event) return null;
    const payload = {
      ...event,
      timestamp: normalizeCanonicalEventTimestamp({
        events: handHistoryRef.current.events,
        startedAt: handHistoryRef.current.startedAt,
        timestamp: event.timestamp,
      }),
    };
    handHistoryRef.current.events.push(payload);
    return payload;
  }, []);
  const beginCanonicalHandHistory = useCallback(
    ({
      handId,
      handCount,
      tableId,
      buttonSeat,
      sbSeat,
      bbSeat,
      variantId = null,
      variantName = null,
      seatsSnapshot = [],
      startingStacksSnapshot = [],
    }) => {
      const seats = seatsSnapshot.map((player, seat) => ({
        seat,
        name: player?.name ?? `Seat ${seat}`,
        isHero: Boolean(player?.isHero) || seat === 0,
        initialStack: Math.max(
          0,
          Number.isFinite(startingStacksSnapshot?.[seat])
            ? startingStacksSnapshot[seat]
            : Number(player?.stack) || 0,
        ),
        initialHand: Array.isArray(player?.hand) ? [...player.hand] : [],
      }));
      const startedAt = Date.now();
      handHistoryRef.current = {
        replaySchemaVersion: 2,
        handId,
        handCount,
        tableId,
        variantId,
        variantName,
        buttonSeat,
        sbSeat,
        bbSeat,
        seats,
        startedAt,
        endedAt: null,
        events: [],
      };
      appendCanonicalHandEvent({ type: "HAND_START", timestamp: startedAt });
    },
    [appendCanonicalHandEvent],
  );
  const logPhaseTransition = useCallback(
    (fromPhase, toPhase) => {
      if (!toPhase) return;
      appendCanonicalHandEvent({
        type: "PHASE_TRANSITION",
        from: fromPhase ?? null,
        to: toPhase,
      });
    },
    [appendCanonicalHandEvent],
  );
  const logShowdownEvent = useCallback(() => {
    appendCanonicalHandEvent({ type: "SHOWDOWN" });
  }, [appendCanonicalHandEvent]);
  const finalizeCanonicalHandHistory = useCallback(
    ({
      winners = [],
      totalPot = 0,
      legacyRecord = null,
      playersSnapshot = [],
    } = {}) => {
      if (!handHistoryRef.current) return null;
      const normalizedWinners =
        Array.isArray(winners) && winners.length
          ? winners
              .map((entry) => ({
                seat: typeof entry?.seat === "number" ? entry.seat : null,
                amount: Math.max(0, Number(entry?.amount) || 0),
              }))
              .filter((entry) => entry.seat !== null)
          : (() => {
              const survivors = Array.isArray(playersSnapshot)
                ? playersSnapshot
                    .map((player, seat) => ({ player, seat }))
                    .filter(
                      ({ player }) =>
                        player &&
                        !player.folded &&
                        player.isActiveInGame !== false,
                    )
                : [];
              if (survivors.length === 1) {
                return [
                  {
                    seat: survivors[0].seat,
                    amount: Math.max(0, Number(totalPot) || 0),
                  },
                ];
              }
              return [];
            })();
      appendCanonicalHandEvent({
        type: "HAND_END",
        winners: normalizedWinners,
        totalPot: Math.max(0, Number(totalPot) || 0),
        finalStacks: Array.isArray(playersSnapshot)
          ? playersSnapshot.map((player, seat) => ({
              seat,
              stack: Math.max(0, Number(player?.stack) || 0),
            }))
          : [],
      });
      handHistoryRef.current.endedAt = Date.now();
      if (legacyRecord) {
        handHistoryRef.current.replaySchemaVersion =
          legacyRecord.replaySchemaVersion ?? handHistoryRef.current.replaySchemaVersion ?? 1;
        handHistoryRef.current.variantId =
          legacyRecord.variantId ?? handHistoryRef.current.variantId ?? null;
        handHistoryRef.current.variantName =
          legacyRecord.variantName ??
          handHistoryRef.current.variantName ??
          null;
        handHistoryRef.current.seats = Array.isArray(legacyRecord.seats)
          ? legacyRecord.seats.map((seat) => ({ ...seat }))
          : handHistoryRef.current.seats;
        handHistoryRef.current.pots = Array.isArray(legacyRecord.pots)
          ? legacyRecord.pots.map((pot) => ({ ...pot }))
          : [];
        handHistoryRef.current.uiSummary = legacyRecord.uiSummary
          ? { ...legacyRecord.uiSummary }
          : null;
      }
      const snapshot = cloneHandHistory(handHistoryRef.current);
      if (!snapshot) {
        console.warn(
          "[HAND_HISTORY] Failed to clone finalized record for buffer append",
        );
        return null;
      }
      const persistAsTournament =
        isTournament || modeRef.current === "tournament-mtt";
      const storedSnapshot = persistAsTournament
        ? {
            ...snapshot,
            tournamentId:
              tournamentStateRef.current?.config?.id ?? "active-mtt",
            tournamentRunId:
              tournamentStateRef.current?.tournamentRunId ?? null,
          }
        : snapshot;
      handHistoryBufferRef.current = [
        ...handHistoryBufferRef.current,
        storedSnapshot,
      ];
      try {
        if (persistAsTournament) {
          if (!guestTrial) saveTournamentHandHistory(storedSnapshot);
        } else {
          if (!guestTrial) saveHandHistory(storedSnapshot);
        }
      } catch (error) {
        console.warn("[HAND_HISTORY] Failed to persist finalized hand", error);
      }
      handHistoryRef.current = null;
      return storedSnapshot;
    },
    [appendCanonicalHandEvent, isTournament, guestTrial],
  );

  const forcedSeatActionsRef = useRef(new Map());
  const e2eDriverApiRef = useRef({});
  const e2eStaticMobileFixtureRef = useRef(false);
  const lastControllerActionFailureRef = useRef(null);

  const consoleLogBuffer = useRef([]);
  const consoleContextRef = useRef({
    phase: phaseSrc,
    drawRound: drawRoundSrc,
    betRoundIndex: betRoundIndexSrc,
    turn: turnSeatSrc,
  });
  const e2eLogEnabledRef = useRef(false);
  const recentE2eActionIdsRef = useRef(new Set());
  const recentE2eActionQueueRef = useRef([]);
  const MAX_RECENT_E2E_ACTIONS = 128;
  const lastPotSummaryRef = useRef([]);

  useEffect(() => {
    if (typeof window === "undefined") return undefined;
    const drainConsole = () => consoleLogBuffer.current.splice(0);
    const helperMethods = {
      simulateBust(seatIndex = 3) {
        setPlayers((prev) =>
          prev.map((player, idx) =>
            idx === seatIndex
              ? {
                  ...player,
                  stack: 0,
                  betThisRound: 0,
                  folded: true,
                  allIn: true,
                  isBusted: true,
                  seatOut: true,
                  hasActedThisRound: true,
                  lastAction: "BUSTED",
                }
              : player,
          ),
        );
      },
      setDealerIndex(next) {
        if (typeof next !== "number") return;
        const normalized = Math.max(
          0,
          Math.min(NUM_PLAYERS - 1, Math.floor(next)),
        );
        setDealerIdx(normalized);
      },
      getPhaseState() {
        const snapshot = (playersRef.current ?? []).map((player, idx) => {
          const seatIndex =
            typeof player?.seat === "number" ? player.seat : idx;
          return {
            seat: seatIndex,
            name: player?.name,
            stack: player?.stack,
            betThisRound: player?.betThisRound,
            totalInvested: player?.totalInvested ?? 0,
            lastAction: player?.lastAction,
            folded: Boolean(player?.folded),
            hasFolded: Boolean(player?.hasFolded),
            allIn: Boolean(player?.allIn),
            canDraw: player?.canDraw !== false,
            hasDrawn: Boolean(player?.hasDrawn),
            hasActedThisRound: Boolean(player?.hasActedThisRound),
            seatOut: Boolean(player?.seatOut),
            avatar: player?.avatar ?? null,
            avatarUrl: player?.avatarUrl ?? null,
            cpuCharacterId: player?.cpuCharacterId ?? null,
            cpuStyle: player?.cpuStyle ?? null,
            hand: Array.isArray(player?.hand) ? [...player.hand] : [],
          };
        });
        const snapshotPhase = handResultVisible ? "HAND_RESULT" : phase;
        const snapshotTurn = handResultVisible ? null : turn;
        return {
          phase: snapshotPhase,
          drawRound,
          betRoundIndex,
          betRound: betRoundIndex,
          turn: snapshotTurn,
          dealerIdx,
          handId: handIdRef.current,
          resultPot: handResultVisible
            ? handResultSummary?.pot ?? handResultSummary?.totalPot ?? null
            : null,
          players: snapshot,
        };
      },
      drainLogs: drainConsole,
      captureConsole: drainConsole,
    };

    const existing = window.__BADUGI_E2E__;
    const target = existing && typeof existing === "object" ? existing : {};
    Object.assign(target, helperMethods);
    window.__BADUGI_E2E__ = target;
    e2eLogEnabledRef.current = true;

    return () => {
      if (typeof window === "undefined") return;
      if (window.__BADUGI_E2E__ && window.__BADUGI_E2E__ === target) {
        Object.entries(helperMethods).forEach(([key, fn]) => {
          if (window.__BADUGI_E2E__?.[key] === fn) {
            delete window.__BADUGI_E2E__[key];
          }
        });
        if (Object.keys(window.__BADUGI_E2E__).length === 0) {
          delete window.__BADUGI_E2E__;
        }
      }
      e2eLogEnabledRef.current = false;
    };
  }, [phase, drawRound, betRoundIndex, turn, dealerIdx, handResultVisible, handResultSummary]);

  useEffect(() => {
    consoleContextRef.current = {
      phase: phaseSrc,
      drawRound: drawRoundSrc,
      betRoundIndex: betRoundIndexSrc,
      turn: turnSeatSrc,
    };
  }, [phaseSrc, drawRoundSrc, betRoundIndexSrc, turnSeatSrc]);

  useEffect(() => {
    const original = {
      log: console.log,
      warn: console.warn,
      error: console.error,
    };
    const formatConsoleEntry = (level, args) => {
      const context = consoleContextRef.current;
      const payload = args
        .map((arg) =>
          typeof arg === "object" ? JSON.stringify(arg) : `${arg}`,
        )
        .join(" ");
      return `[${level}] phase=${context.phase} drawRound=${context.drawRound} betRound=${context.betRoundIndex} turn=${context.turn} ${payload}`;
    };
    console.log = (...args) => {
      appendBoundedDiagnosticLog(consoleLogBuffer.current, formatConsoleEntry("LOG", args));
      original.log(...args);
    };
    console.warn = (...args) => {
      appendBoundedDiagnosticLog(consoleLogBuffer.current, formatConsoleEntry("WARN", args));
      original.warn(...args);
    };
    console.error = (...args) => {
      appendBoundedDiagnosticLog(consoleLogBuffer.current, formatConsoleEntry("ERROR", args));
      original.error(...args);
    };
    return () => {
      console.log = original.log;
      console.warn = original.warn;
      console.error = original.error;
    };
  }, []);

  const [debugMode, setDebugMode] = useState(false);
  const debugLog = useCallback((...args) => {
    if (debugMode) console.log(...args);
  }, [debugMode]);
  const debugLogRef = useRef(() => {});
  debugLogRef.current = debugLog;

  const raiseCountRef = useRef(raiseCountThisRound);
  useEffect(() => {
    raiseCountRef.current = raiseCountThisRound;
  }, [raiseCountThisRound]);

  const resolvingDrawRef = useRef(false);
  const scheduledFinishDrawRef = useRef(false);
  const autoProgressWatchdogRef = useRef({ key: null, at: 0 });
  const onnxInferencePendingRef = useRef(null);
  const autoDrawHelpersRef = useRef({});
  const forcedBetHelpersRef = useRef({});
  const customHandHelpersRef = useRef({});
  const goShowdownNowRef = useRef(() => {});
  // NOTE (G-11e): CPU draw actions run through this helper so DRAW phase always
  // advances via the canonical lifecycle. It returns true when it consumed the
  // acting seat (to avoid duplicate work in callers).
  // ANALYSIS: (C) 全員がAIでもここで順番に draw を実行し、全席 hasDrawn=true に
  //           なるまで finishDrawRound() を呼ばないため DRAW ラウンドは省略されない。
  const autoResolveCpuDrawIfNeeded = useCallback(async () => {
    if (phase !== "DRAW") return false;
    if (resolvingDrawRef.current) return false;
    resolvingDrawRef.current = true;
    const helpers = autoDrawHelpersRef.current;
    try {
      const basePlayers = playersRef.current ?? players;
      if (!Array.isArray(basePlayers) || basePlayers.length === 0) return false;
      const seatCount = basePlayers.length;
      const drawTurn =
        typeof controllerTurn === "number" && !Number.isNaN(controllerTurn)
          ? controllerTurn
          : turn;
      if (typeof drawTurn === "number" && drawTurn !== turn) {
        turnRef.current = drawTurn;
        setTurn(drawTurn);
      }
      const ensureNextSeat = () => {
        const fallback = helpers.findNextDrawActorSeat(basePlayers);
        if (fallback === null) {
          if (!transitioningRef.current && !transitioning) {
            if (scheduledFinishDrawRef.current) return true;
            scheduledFinishDrawRef.current = true;
            setTransitioning(true);
            setTimeout(() => {
              try {
                const freshSnapshot = playersRef.current ?? basePlayers;
                forceFinishRoundRef.current({
                  reason: "auto-draw-no-actor",
                  phaseOverride: "DRAW",
                  playersSnapshot: freshSnapshot,
                });
              } finally {
                scheduledFinishDrawRef.current = false;
                setTransitioning(false);
              }
            }, 50);
          }
          return true;
        }
        setTurn(fallback);
        return true;
      };
      if (
        !Number.isInteger(drawTurn) ||
        drawTurn < 0 ||
        drawTurn >= seatCount
      ) {
        return ensureNextSeat() || false;
      }
      const snapshot = basePlayers.map(clonePlayerState).filter(Boolean);
      if (
        drawTurn === 0 &&
        shouldWaitForHeroDrawTurn({ phase, turn: drawTurn, players: snapshot })
      ) {
        // Hero acts manually only while the hero is still an eligible draw actor.
        return false;
      }
      const currentSeat = snapshot[drawTurn];
      if (!currentSeat || !isSeatEligibleForDraw(currentSeat)) {
        const nxt = helpers.findNextDrawActorSeat(snapshot, drawTurn);
        if (nxt !== null) {
          setTurn(nxt);
        } else {
          forceFinishRoundRef.current({
            reason: "auto-draw-seat-missing",
            phaseOverride: "DRAW",
            playersSnapshot: snapshot,
          });
        }
        return true;
      }
      if (currentSeat.hasDrawn) {
        const nxt = helpers.findNextDrawActorSeat(snapshot, drawTurn + 1);
        if (nxt !== null) {
          setTurn(nxt);
        } else {
          forceFinishRoundRef.current({
            reason: "auto-draw-already-acted",
            phaseOverride: "DRAW",
            playersSnapshot: snapshot,
          });
        }
        return true;
      }
      const seatToAct = drawTurn;
      const me = snapshot[seatToAct]
        ? {
            ...snapshot[seatToAct],
            hand: Array.isArray(snapshot[seatToAct].hand)
              ? [...snapshot[seatToAct].hand]
              : [],
          }
        : null;
      if (!me) return false;
      // MTT draw tables share the controller's deck, just like hero draws.
      if (isDrawLowballControllerGame || isSingleTableDramaha) {
        const decisionStartedAt = Date.now();
        const controller = sessionControllerRef.current;
        const controllerState = sessionControllerStateRef.current;
        const cpuAction =
          typeof controller?.getCpuActionAsync === "function"
            ? await controller.getCpuActionAsync(controllerState, seatToAct, {
                tierConfig: activeAiTierConfig,
                personalityId: me?.personalityId ?? "balanced",
                personality: me?.personality ?? null,
              })
            : typeof controller?.getCpuAction === "function"
              ? controller.getCpuAction(controllerState, seatToAct, {
                  tierConfig: activeAiTierConfig,
                  personalityId: me?.personalityId ?? "balanced",
                  personality: me?.personality ?? null,
                })
              : null;
        const payload = cpuAction?.payload ??
          cpuAction ?? {
            type: "DRAW",
            discardIndexes: [],
            metadata: { inferenceTrace: buildNonModelDecisionTrace({
              variantId: gameVariantRef.current, tierId: activeAiTierConfig?.id ?? "standard",
              phase: "DRAW", reason: "default-stand-pat", startedAt: decisionStartedAt,
            }) },
          };
        const controllerOutcome = tryControllerBetAction({
          actionType: "draw",
          seatIndex: seatToAct,
          metadata: {
            ...payload,
            type: "DRAW",
            discardIndexes: Array.isArray(payload.discardIndexes)
              ? payload.discardIndexes
              : Array.isArray(payload.drawIndexes)
                ? payload.drawIndexes
                : [],
            drawRound,
          },
        });
        if (controllerOutcome?.snapshot) {
          const { actionPlayers, actorAfter, actionLabel, drawIndexes } =
            resolveControllerDrawHistory({
              outcome: controllerOutcome,
              seat: seatToAct,
              playerBefore: me,
              playersBefore: snapshot,
              payload,
            });
          helpers.logAction(seatToAct, actionLabel);
          helpers.recordActionToLog({
            phase: "DRAW",
            round: drawRound + 1,
            seat: seatToAct,
            playerState: actorAfter,
            // A final draw can advance the controller through settlement and
            // turn the returned UI player into an empty `Out` seat.  History
            // must preserve the submitted draw and the pre-settlement action
            // snapshot, not that later presentation state.
            type: actionLabel,
            stackBefore: me.stack,
            stackAfter: actorAfter.stack ?? me.stack,
            betBefore: me.betThisRound,
            betAfter: actorAfter.betThisRound ?? me.betThisRound,
            raiseCountTable: raiseCountThisRound,
            metadata: {
              ...(payload?.metadata ?? {}),
              ...payload,
              drawInfo: {
                drawCount: drawIndexes.length,
                drawIndexes,
                before: Array.isArray(me.hand) ? [...me.hand] : [],
                after: Array.isArray(actorAfter.hand)
                  ? [...actorAfter.hand]
                  : [],
              },
            },
            playersAfterSnapshot: actionPlayers,
          });
          helpers.syncLegacyFromControllerSnapshot(controllerOutcome.snapshot);
          return true;
        }
        if (controllerOutcome?.rejected) {
          if (process.env.NODE_ENV !== "production") console.warn(
            "[CTRL][DRAW] CPU controller draw rejected",
            {
              seat: seatToAct,
              code: controllerOutcome.code ?? null,
              message: controllerOutcome.message ?? "draw rejected",
            },
          );
          return false;
        }
      }
      const deckManager = helpers.getDeckManager();
      const drawEvaluator = helpers.evaluateBadugi(me.hand);
      const standardDrawDecision = computeDrawDecision({
        context: getAiDecisionContextForActor(me),
        evaluation: drawEvaluator,
        hand: me.hand,
      });
      const onnxTier = activeAiTierConfig?.id;
      const shouldUseOnnx = ["beginner", "standard", "pro"].includes(onnxTier);
      const drawDecisionStartedAt = Date.now();
      let drawInferenceTrace = null;
      let onnxDrawDecision = null;
      let onnxDrawTimedOut = false;
      let onnxDrawSelectionFailed = false;
      if (shouldUseOnnx) {
        const inferenceHandId = handIdRef.current;
        const pendingInference = {
          handId: inferenceHandId,
          phase: "DRAW",
          seatIndex: seatToAct,
        };
        if (
          matchesPendingOnnxInference(
            onnxInferencePendingRef.current,
            pendingInference,
          )
        ) {
          return true;
        }
        onnxInferencePendingRef.current = pendingInference;
        const drawLegalActions = ["beginner", "standard", "pro"].includes(onnxTier)
          ? ["draw_0", "draw_1", "draw_2", "draw_3", "draw_4"]
          : ["draw_0", "draw_1", "draw_2", "draw_3"];
        const observation = buildBadugiObservationPayload({
          state: {
            variantId: "D03",
            players: snapshot,
            phase: "DRAW",
            street: "DRAW",
            drawRoundIndex: drawRound,
            maxDrawRounds: MAX_DRAWS,
            currentBet: maxBetThisRound(snapshot),
            raiseCount: raiseCountThisRound,
            dealerIndex: dealerIdx,
            actingPlayerIndex: seatToAct,
            turn: seatToAct,
            pots: potsRef.current,
          },
          seatIndex: seatToAct,
          legalActions: drawLegalActions,
        });
        const inferenceResult = await runTracedOnnxInferenceWithDeadline(
          onnxTier === "beginner"
            ? inferBadugiBeginnerControllerV2Draw
            : onnxTier === "standard"
              ? inferBadugiStandardControllerV2Draw
              : onnxTier === "pro"
                ? inferBadugiProControllerV2Draw
                : inferDrawDecisionWithOnnx, {
            phase: "DRAW",
            variantId: "D03",
            tierId: onnxTier,
            characterId: me?.characterId ?? me?.cpuCharacterId ?? null,
            observation,
            legalActions: drawLegalActions,
            v2Controller: sessionControllerRef.current,
            v2State: sessionControllerStateRef.current,
            v2SeatIndex: seatToAct,
            v2Events: handHistoryRef.current?.events ?? [],
            v2Tournament: isTournament,
          },
        );
        if (onnxInferencePendingRef.current === pendingInference) {
          onnxInferencePendingRef.current = null;
        }
        if (inferenceResult.error) {
          console.warn("[ONNX] draw inference failed before fallback", inferenceResult.error);
        }
        drawInferenceTrace = inferenceResult.inferenceTrace;
        onnxDrawDecision = inferenceResult.decision;
        onnxDrawTimedOut = inferenceResult.timedOut;
        if (onnxDrawDecision) {
          try {
            onnxDrawDecision = {
              ...onnxDrawDecision,
              discardIndexes: (["beginner", "standard", "pro"].includes(onnxTier)
                ? selectBadugiControllerDrawIndexesV2Draft
                : selectBadugiTrainingDiscardIndexes)(
                me.hand,
                onnxDrawDecision.drawCount,
              ),
            };
          } catch (error) {
            console.warn("[ONNX] invalid Badugi draw card selection", error);
            onnxDrawSelectionFailed = true;
            onnxDrawDecision = null;
            drawInferenceTrace = {
              ...drawInferenceTrace,
              usedModelId: null,
              status: "fallback",
              reason: "draw-card-selection-invalid",
            };
          }
        }
        const liveSeat = playersRef.current?.[seatToAct];
        if (
          phaseRef.current !== "DRAW" ||
          handIdRef.current !== inferenceHandId ||
          turnRef.current !== seatToAct ||
          !liveSeat ||
          liveSeat.hasDrawn
        ) {
          return true;
        }
      }
      const aiDrawDecision =
        activeAiTierConfig?.id === "pro" && !shouldUseOnnx
          ? chooseProAction({
              variantId: "D03",
              family: "badugi",
              snapshot: {
                phase: "DRAW",
                street: "DRAW",
                drawRoundIndex: drawRound,
                maxDiscardCount: me.hand.length,
                players: [{ ...me }],
                actingPlayerIndex: 0,
              },
              legalActions: [
                { type: "DRAW", minDiscard: 0, maxDiscard: me.hand.length },
              ],
              standardAction: {
                type: "DRAW",
                discardIndexes: standardDrawDecision?.discardIndexes ?? [],
                confidence: 0.55,
                reason: standardDrawDecision?.source ?? "policy-router",
              },
              context: {
                actor: me,
                personalityId: me?.personalityId ?? "balanced",
                personality: me?.personality ?? null,
              },
            })
          : onnxDrawDecision
            ? {
                ...standardDrawDecision,
                ...onnxDrawDecision,
                source: "onnx",
              }
            : shouldUseOnnx
              ? {
                  ...standardDrawDecision,
                  source: "onnx-fallback",
                  tierId: onnxTier,
                  fallbackReason: onnxDrawTimedOut
                    ? "ONNX_INFERENCE_TIMEOUT"
                    : onnxDrawSelectionFailed
                      ? "ONNX_DRAW_CARD_SELECTION_INVALID"
                      : "ONNX_INFERENCE_UNAVAILABLE",
                }
              : standardDrawDecision;
      const fallbackDrawCount = npcAutoDrawCount(drawEvaluator);
      const requestedDrawCount = Number.isInteger(aiDrawDecision?.drawCount)
        ? aiDrawDecision.drawCount
        : Array.isArray(aiDrawDecision?.discardIndexes)
          ? aiDrawDecision.discardIndexes.length
          : fallbackDrawCount;
      const discardIndexes = Array.isArray(aiDrawDecision?.discardIndexes)
        ? aiDrawDecision.discardIndexes
            .filter(
              (index) =>
                Number.isInteger(index) && index >= 0 && index < me.hand.length,
            )
            .slice(0, requestedDrawCount)
        : [];
      for (
        let fallbackIndex = 0;
        discardIndexes.length < requestedDrawCount &&
        fallbackIndex < me.hand.length;
        fallbackIndex += 1
      ) {
        if (!discardIndexes.includes(fallbackIndex)) {
          discardIndexes.push(fallbackIndex);
        }
      }
      const drawCount = discardIndexes.length;
      const replacedCards = [];
      const oldHand = [...me.hand];
      const npcActiveCards = helpers.collectActiveCards(snapshot);
      const drawableDeckForAssert = Array.isArray(deckManager?.deck)
        ? deckManager.deck.filter((card) => !npcActiveCards.includes(card))
        : deckManager?.deck;
      const deckBefore =
        typeof deckManager?.snapshot === "function"
          ? deckManager.snapshot()
          : null;
      if (debugMode && deckBefore) {
        console.debug("[DRAW][AUTO][BEFORE]", {
          seat: seatToAct,
          drawCount,
          deck: deckBefore,
          hand: [...oldHand],
        });
      }
      try {
        assertNoDuplicateCards(`[DRAW][AUTO seat=${seatToAct}][BEFORE]`, {
          deck: drawableDeckForAssert,
          discard: deckManager?.discardPile,
          burn: deckManager?.burnPile,
          ...helpers.buildSeatCardBuckets(snapshot),
        });
      } catch (err) {
        console.error(err);
        throw err;
      }
      const newHand = [...me.hand];
      discardIndexes.forEach((cardIndex) => {
        const activeCardsForDraw = helpers.collectActiveCards(snapshot);
        if (Array.isArray(deckManager?.deck)) {
          deckManager.deck = deckManager.deck.filter(
            (card) => !activeCardsForDraw.includes(card),
          );
        }
        let drawn =
          deckManager?.draw?.(1, { activeCards: activeCardsForDraw }) ?? [];
        if (!drawn.length) {
          helpers.recycleFoldedAndDiscardsBeforeCurrent(snapshot, seatToAct);
          const recycledActiveCards = helpers.collectActiveCards(snapshot);
          if (Array.isArray(deckManager?.deck)) {
            deckManager.deck = deckManager.deck.filter(
              (card) => !recycledActiveCards.includes(card),
            );
          }
          drawn =
            deckManager?.draw?.(1, {
              activeCards: recycledActiveCards,
            }) ?? [];
        }
        if (!drawn.length) return;
        const outgoing = newHand[cardIndex];
        deckManager?.discard?.([outgoing]);
        newHand[cardIndex] = drawn[0];
        replacedCards.push({
          index: cardIndex,
          oldCard: outgoing,
          newCard: drawn[0],
        });
      });
      me.hand = newHand;
      me.hasDrawn = true;
      me.hasActedThisRound = true;
      me.lastDrawCount = drawCount;
      me.lastAction = drawCount === 0 ? "Pat" : `DRAW(${drawCount})`;
      snapshot[seatToAct] = me;
      if (debugMode) {
        console.debug("[DRAW][AUTO][ACTION]", {
          seat: seatToAct,
          drawCount,
          replacedCards,
          before: oldHand,
          after: [...newHand],
        });
      }
      try {
        const activeCardsAfterDraw = helpers.collectActiveCards(snapshot);
        const drawableDeckAfterDraw = Array.isArray(deckManager?.deck)
          ? deckManager.deck.filter(
              (card) => !activeCardsAfterDraw.includes(card),
            )
          : deckManager?.deck;
        assertNoDuplicateCards(`[DRAW][AUTO seat=${seatToAct}][AFTER]`, {
          deck: drawableDeckAfterDraw,
          discard: deckManager?.discardPile,
          burn: deckManager?.burnPile,
          ...helpers.buildSeatCardBuckets(snapshot),
        });
      } catch (err) {
        console.error(err);
        throw err;
      }
      const npcControllerMetadata = {
        drawCount,
        replacedCards: replacedCards.map((entry) => ({ ...entry })),
        handAfter: [...me.hand],
        drawIndexes: replacedCards.map((entry) => entry.index),
        drawRound,
        actionLabel: me.lastAction,
        inferenceTrace: drawInferenceTrace ?? buildNonModelDecisionTrace({
          variantId: "D03", tierId: onnxTier, phase: "DRAW",
          reason: onnxTier === "pro" ? "pro-overlay" : "policy-router", startedAt: drawDecisionStartedAt,
        }),
        decisionSource: aiDrawDecision?.source ?? "npcAutoDrawCount",
        tierId: aiDrawDecision?.tierId ?? activeAiTierConfig?.id,
        modelId: aiDrawDecision?.modelId ?? null,
        fallbackReason: aiDrawDecision?.fallbackReason ?? null,
        rlRequestSent: shouldUseOnnx,
        rlResponseValid: Boolean(onnxDrawDecision),
        ...buildBadugiValueTelemetryFields({
          hand: oldHand,
          phase: "DRAW",
          drawRound,
          betRound: betRoundIndex,
          legalActions: ["DRAW"],
          drawCount,
          activeOpponents: snapshot.filter(
            (player, seatIndex) =>
              seatIndex !== seatToAct && player && !isFoldedOrOut(player),
          ).length,
        }),
      };
      const controllerOutcome = tryControllerBetAction({
        actionType: "draw",
        seatIndex: seatToAct,
        metadata: npcControllerMetadata,
      });
      if (controllerOutcome?.snapshot) {
        const controllerPlayers = controllerOutcome.snapshot.players ?? [];
        const { actionPlayers, actorAfter, actionLabel } =
          resolveControllerDrawHistory({
            outcome: controllerOutcome,
            seat: seatToAct,
            playerBefore: me,
            playersBefore: snapshot,
            payload: { drawIndexes: npcControllerMetadata.drawIndexes },
          });
        helpers.logAction(seatToAct, actionLabel);
        helpers.recordActionToLog({
          phase: "DRAW",
          round: drawRound + 1,
          seat: seatToAct,
          playerState: actorAfter,
          type: actionLabel,
          stackBefore: actorAfter.stack,
          stackAfter: actorAfter.stack,
          betBefore: actorAfter.betThisRound,
          betAfter: actorAfter.betThisRound,
          raiseCountTable: raiseCountThisRound,
          metadata: { drawInfo: npcControllerMetadata },
          playersAfterSnapshot: actionPlayers,
        });
        const legacyFanout = helpers.syncLegacyFromControllerSnapshot(
          controllerOutcome.snapshot,
        );
        const normalizedPlayers =
          legacyFanout?.normalizedPlayers ?? controllerPlayers;
        const nextSeat =
          legacyFanout?.nextTurn ??
          (typeof controllerOutcome.snapshot.turn === "number"
            ? controllerOutcome.snapshot.turn
            : typeof controllerOutcome.snapshot.nextTurn === "number"
              ? controllerOutcome.snapshot.nextTurn
              : null);
        if (nextSeat !== null && nextSeat !== undefined) {
          if (debugMode) {
            console.debug("[DRAW][AUTO][NEXT]", {
              from: seatToAct,
              to: nextSeat,
            });
          }
          setTurn(nextSeat);
        } else if (
          !transitioningRef.current &&
          !scheduledFinishDrawRef.current
        ) {
          scheduledFinishDrawRef.current = true;
          setTimeout(() => {
            try {
              forceFinishRoundRef.current({
                reason: "auto-draw-controller-finish",
                phaseOverride: "DRAW",
                playersSnapshot: playersRef.current ?? normalizedPlayers,
              });
            } finally {
              scheduledFinishDrawRef.current = false;
            }
          }, 50);
        }
        return true;
      }
      const nextAfter = helpers.findNextDrawActorSeat(snapshot, seatToAct + 1);
      const safeTurnForDraw =
        typeof nextAfter === "number" ? nextAfter : seatToAct;
      helpers.setPlayerSnapshot(snapshot);
      const snapshotAfter = helpers.applyDeckSnapshot({
        players: snapshot,
        pots,
        nextTurn: safeTurnForDraw,
        turn: safeTurnForDraw,
        metadata: {
          currentBet,
          betHead,
          lastAggressor,
          actingPlayerIndex: safeTurnForDraw,
        },
      });
      helpers.syncEngineSnapshot(snapshotAfter);
      helpers.logAction(seatToAct, me.lastAction);
      helpers.recordActionToLog({
        phase: "DRAW",
        round: drawRound + 1,
        seat: seatToAct,
        playerState: me,
        type: me.lastAction,
        stackBefore: me.stack,
        stackAfter: me.stack,
        betBefore: me.betThisRound,
        betAfter: me.betThisRound,
        raiseCountTable: raiseCountThisRound,
        metadata: { drawInfo: npcControllerMetadata },
      });
      if (debugMode) {
        console.debug("[DRAW][AUTO][NEXT]", { from: seatToAct, to: nextAfter });
      }
      if (nextAfter !== null) {
        setTurn(nextAfter);
      } else if (!transitioningRef.current) {
        if (scheduledFinishDrawRef.current) return true;
        scheduledFinishDrawRef.current = true;
        setTimeout(() => {
          try {
            forceFinishRoundRef.current({
              reason: "auto-draw-finished",
              phaseOverride: "DRAW",
              playersSnapshot: playersRef.current ?? snapshot,
            });
          } finally {
            scheduledFinishDrawRef.current = false;
          }
        }, 50);
      }
      return true;
    } finally {
      resolvingDrawRef.current = false;
    }
  }, [
    phase,
    players,
    turn,
    transitioning,
    drawRound,
    MAX_DRAWS,
    dealerIdx,
    debugMode,
    raiseCountThisRound,
    pots,
    currentBet,
    betHead,
    betRoundIndex,
    lastAggressor,
    getAiDecisionContextForActor,
    activeAiTierConfig,
    isDrawLowballControllerGame,
    isTournament,
    isSingleTableDramaha,
    controllerTurn,
    tryControllerBetAction,
  ]);

  // === TRACE HELPER (debug only) ===
  function trace(tag, extra = {}) {
    const now = new Date().toISOString().split("T")[1].split(".")[0];
    const hand = handIdRef?.current ?? "-";
    const phaseLabel = phase ?? "-";
    console.log(`[TRACE ${now}] [HAND ${hand}] [${phaseLabel}] ${tag}`, extra);
  }

  const sanitizePlayerSnapshotForVariant = useCallback(
    (snapshot, variantId = gameVariantRef.current ?? gameVariant) => {
      if (!Array.isArray(snapshot)) return [];
      return snapshot
        .map((player) => {
          const cloned = clonePlayerState(player);
          if (!cloned) return null;
          return sanitizeSeatHandShapeForVariant(cloned, variantId);
        })
        .filter(Boolean);
    },
    [gameVariant],
  );

  function setPlayerSnapshot(snap) {
    const normalized = sanitizePlayerSnapshotForVariant(snap);
    // Action handlers intentionally read playersRef so consecutive controller
    // transitions do not wait for a React render.  Keep that authoritative
    // snapshot in lockstep with the rendered state; otherwise a late DRAW
    // action can be followed by another transition built from the stale
    // pre-draw players and leave the hero action permanently visible.
    playersRef.current = normalized;
    setPlayers(normalized);
    return normalized;
  }

  function positionName(index, dealer = dealerSeatSrc) {
    return getPositionName(index, dealer, playersSrc);
  }

  const sbIndex = (d = dealerSeatSrc) => (d + 1) % NUM_PLAYERS; // SB
  const orderFromSB = (d = dealerSeatSrc) =>
    Array.from(
      { length: NUM_PLAYERS },
      (_, k) => (sbIndex(d) + k) % NUM_PLAYERS,
    );
  const findNextDrawActorSeat = useCallback(
    (snap, startIdx = null) => {
      if (!Array.isArray(snap) || snap.length === 0) return null;
      const base =
        typeof startIdx === "number"
          ? startIdx
          : (dealerSeatSrc + 1) % NUM_PLAYERS;
      const seat = findNextDrawActorSeatHelper(snap, base);
      if (debugMode) {
        console.log("[DRAW][NEXT_ACTOR]", { base, seat });
      }
      return typeof seat === "number" ? seat : null;
    },
    [dealerSeatSrc, debugMode, NUM_PLAYERS],
  );
  autoDrawHelpersRef.current = {
    applyDeckSnapshot,
    buildSeatCardBuckets,
    collectActiveCards,
    evaluateBadugi,
    findNextDrawActorSeat,
    getDeckManager,
    logAction,
    recordActionToLog,
    recycleFoldedAndDiscardsBeforeCurrent,
    setPlayerSnapshot,
    syncEngineSnapshot,
    syncLegacyFromControllerSnapshot,
  };

  function shiftAggressorsAfterFold(snap, foldIdx) {
    if (!Array.isArray(snap) || typeof foldIdx !== "number") return;
    // フォールドしたプレイヤが最後のアグレッサーだった場合のみ、
    // 次の生きているプレイヤをアグレッサーとして引き継ぐ。
    if (lastAggressor === foldIdx) {
      const nextSeat = nextAliveFrom(snap, foldIdx);
      setLastAggressor(nextSeat ?? null);
    }
  }

  useEffect(() => {
    if (!debugMode) return;
    console.table(
      players.map((p, i) => ({
        seat: i,
        name: p.name,
        folded: p.folded ? "Y" : "",
        drawn: p.hasDrawn ? "Y" : "",
        stack: p.stack,
        bet: p.betThisRound,
        allIn: p.allIn ? "Y" : "",
        lastAction: p.lastAction || "",
      })),
    );
  }, [players, dealerIdx, debugMode]);

  // ======== DEBUG LOGGER (helpers) ========
  const actionSeqRef = useRef(0);

  function betRoundNo(value = betRoundIndexSrc) {
    return Math.min(value, MAX_DRAWS);
  }

  function phaseTagLocal(currentPhase = phaseSrc) {
    if (currentPhase === "BET") return `BET#${betRoundNo()}`;
    if (currentPhase === "DRAW") return `DRAW#${drawRoundSrc + 1}`;
    return "SHOWDOWN";
  }
  const phaseTagLocalRef = useRef(() => "SHOWDOWN");
  phaseTagLocalRef.current = phaseTagLocal;

  function logState(tag, snap = playersSrc) {
    if (!debugMode) return;
    const head = `[${phaseTagLocal()}] ${tag} (turn=${turnSeatSrc}, betHead=${betHeadSrc}, lastAgg=${lastAggressorSrc}, currentBet=${currentBetSrc})`;
    console.groupCollapsed(head);
    try {
      console.table(
        snap.map((p, i) => ({
          i,
          name: p.name,
          act: p.lastAction || "",
          folded: p.folded ? "Y" : "",
          allIn: p.allIn ? "Y" : "",
          stack: p.stack,
          betThisRound: p.betThisRound,
          drawn: p.hasDrawn ? "Y" : "",
        })),
      );
      console.log("pots:", potsSrc, "totalPot:", totalPotForDisplay);
      const potNow = (potsSrc || []).reduce((s, p) => s + (p.amount || 0), 0);
      console.log("pots:", potsSrc, "totalPotNow:", potNow);
    } finally {
      console.groupEnd();
    }
  }

  function logAction(i, type, payload = {}) {
    if (!debugMode) return;
    const seq = ++actionSeqRef.current;
    const nm = playersSrc[i]?.name ?? `P${i}`;
    const pos = positionName(i);
    console.log(
      `[${phaseTagLocal()}][#${seq}] ${nm} (${pos}) -> ${type}`,
      payload,
    );
    const hand = Array.isArray(playersSrc[i]?.hand)
      ? playersSrc[i].hand.join(" ")
      : "";
    console.log(
      `[HANDSTATE] phase=${phaseTagLocal()} turn=${turnSeatSrc} seat=${i} hand=${hand} folded=${playersSrc[i]?.folded} stack=${playersSrc[i]?.stack}`,
    );
  }

  // NOTE (G-10): forceFinishCurrentRound handles healthy BET endings, while this
  // helper wipes the entire table when the flow becomes unrecoverable.
  const resetTableStateToSafeDefaults = useCallback(
    ({
      reason = "manual-reset",
      preserveHandCount = true,
      navigateTo = null,
      destroyControllers = false,
    } = {}) => {
      console.warn("[RESET][G-10] resetting table state", {
        reason,
        navigateTo,
      });
      if (destroyControllers) {
        try {
          gameControllerRef.current?.destroy?.();
          gameControllerRef.current?.dispose?.();
        } catch (err) {
          console.warn(
            "[RESET][CROSS_VARIANT] controller disposal failed",
            err,
          );
        }
        gameControllerRef.current = null;
        controllerVariantRef.current = null;
        controllerStreetRef.current = null;
        sessionControllerRef.current = null;
        sessionControllerStateRef.current = null;
        setControllerUiSnapshotState(null);
      }
      dealingRef.current = false;
      transitioningRef.current = false;
      forcedSeatActionsRef.current = new Map();
      recentE2eActionIdsRef.current.clear();
      recentE2eActionQueueRef.current = [];
      e2eLogEnabledRef.current = false;
      handSavedRef.current = false;
      handStartStacksRef.current = [];
      if (!preserveHandCount) {
        handCountRef.current = 0;
      }
      if (!preserveHandCount || destroyControllers) {
        handHistoryBufferRef.current = [];
        handHistoryRef.current = null;
        currentHandHistoryRef.current = null;
      }
      lastPotSummaryRef.current = [];
      tableMetadataRef.current = {};
      handIdRef.current = null;
      drawRoundTracker.current = 0;
      betRoundTracker.current = 0;
      setDrawRoundValue(0);
      setBetRoundValue(0);
      setRaiseCountThisRound(0);
      setRaisePerRound([0, 0, 0, 0]);
      setRaisePerSeatRound(
        Array(NUM_PLAYERS)
          .fill(0)
          .map(() => [0, 0, 0, 0]),
      );
      setActionLog([]);
      setTransitioning(false);
      setShowNextButton(false);
      setHandResultVisible(false);
      setHandResultSummary(null);
      setPots([]);
      potsRef.current = [];
      setCurrentBet(0);
      setBetHead(null);
      setLastAggressor(null);
      setDealerIdx(0);
      setTurn(-1);
      setPhase(SAFE_RESET_PHASE);
      const safeSeatConfig = Array.isArray(seatConfigRef.current)
        ? [...seatConfigRef.current]
        : Array.from({ length: NUM_PLAYERS }, () => "CPU");
      const safePlayers = applyHeroProfile(
        buildPlayersFromSeatTypes(
          safeSeatConfig,
          startingStackRef.current ?? DEFAULT_STARTING_STACK,
          heroProfile,
        ),
        heroProfile,
      );
      setPlayers(safePlayers);
      playersRef.current = safePlayers;
      engineStateRef.current = null;
      setEngineState(null);
      if (
        !destroyControllers &&
        gameControllerRef.current &&
        typeof gameControllerRef.current.syncExternalState === "function"
      ) {
        try {
          gameControllerRef.current.syncExternalState({
            players: safePlayers,
            phase: SAFE_RESET_PHASE,
            betHead: null,
            lastAggressorIdx: null,
            currentBet: 0,
            nextTurn: null,
            metadata: { currentBet: 0, betHead: null, actingPlayerIndex: null },
          });
        } catch (err) {
          console.warn("[RESET][G-10] controller sync failed", err);
        }
      }
      if (typeof navigateTo === "string") {
        setCurrentScreen(navigateTo);
      }
    },
    [
      buildPlayersFromSeatTypes,
      heroProfile,
      setBetRoundValue,
      setCurrentScreen,
      setDrawRoundValue,
    ],
  );

  const handleFatalTableError = useCallback(
    (reason, context = {}) => {
      console.error("[G-10][FATAL]", reason, context);
      resetTableStateToSafeDefaults({
        reason,
        ...(context.resetOptions ?? {}),
      });
    },
    [resetTableStateToSafeDefaults],
  );

  const findNextDrawActorSeatRef = useRef(findNextDrawActorSeat);
  findNextDrawActorSeatRef.current = findNextDrawActorSeat;
  const forceFinishRoundRef = useRef(forceFinishRound);
  forceFinishRoundRef.current = forceFinishRound;

  useEffect(() => {
    if (phase !== "BET" && phase !== "DRAW") return;
    // A blind-all-in can settle during hand creation, before this render's
    // stale BET effect runs. The recovery refusal is not a fatal table error.
    if (isSettledTournamentHand({
      mode: modeRef.current, handId: handIdRef.current,
      completedHandId: tournamentCompletedHandIdRef.current,
      isFinished: tournamentStateRef.current?.isFinished,
    })) return;
    if (transitioningRef.current) return;
    const roster = playersRef.current ?? players;
    const seatCount = Array.isArray(roster) ? roster.length : 0;
    if (seatCount === 0) return;
    if (phase === "BET") {
      const currentRoundBet = Math.max(
        Number(currentBet) || 0,
        maxBetThisRound(roster),
      );
      const closure = analyzeBetSnapshot({
        players: roster,
        actedIndex: Number.isInteger(turn) ? turn : dealerIdx,
        dealerIdx,
        drawRound: drawRoundTracker.current,
        betHead,
        lastAggressorIdx: lastAggressor,
      });
      if (
        closure?.shouldAdvance ||
        isBetRoundComplete({ players: roster, currentBet: currentRoundBet })
      ) {
        const handled = forceFinishRoundRef.current({
          reason: "bet-closed-guard",
          phaseOverride: "BET",
          playersSnapshot: roster,
        });
        if (!handled) {
          handleFatalTableError("bet-closed-guard", { phase, turn, seatCount });
        }
        return;
      }
    }
    if (phase === "DRAW" && !isSeatEligibleForDraw(roster[turn])) {
      const drawFallback = findNextDrawActorSeatRef.current(
        roster,
        Number.isInteger(turn) ? turn + 1 : null,
      );
      if (typeof drawFallback === "number") {
        setTurn(drawFallback);
        return;
      }
      const handled = forceFinishRoundRef.current({
        reason: "draw-closed-guard",
        phaseOverride: "DRAW",
        playersSnapshot: roster,
      });
      if (!handled) {
        handleFatalTableError("draw-closed-guard", {
          phase,
          turn,
          seatCount,
        });
      }
      return;
    }
    if (!Number.isInteger(turn) || turn < 0 || turn >= seatCount) {
      if (phase === "DRAW") {
        const drawFallback = findNextDrawActorSeatRef.current(roster);
        if (typeof drawFallback === "number") {
          setTurn(drawFallback);
          return;
        }
      } else {
        const betFallback = firstBetterAfterBlinds(roster, dealerIdx);
        if (typeof betFallback === "number") {
          setTurn(betFallback);
          return;
        }
      }
      const handled = forceFinishRoundRef.current({
        reason: "acting-seat-out-of-range",
        phaseOverride: phase,
        playersSnapshot: roster,
      });
      if (!handled) {
        handleFatalTableError("acting-seat-out-of-range", {
          phase,
          turn,
          seatCount,
        });
      }
    }
  }, [
    phase,
    turn,
    players,
    dealerIdx,
    currentBet,
    betHead,
    lastAggressor,
    transitioning,
    handleFatalTableError,
  ]);
  function emitE2EActionTrace(entry, playerSnapshot) {
    if (!e2eLogEnabledRef.current) return;
    const seatIdx = typeof entry.seat === "number" ? entry.seat : null;
    const handId = handIdRef.current ?? "unknown-hand";
    const phaseForStreet = entry.phase ?? phase;
    const street =
      entry.street ??
      (phaseForStreet === "DRAW"
        ? "draw"
        : phaseForStreet === "SHOWDOWN"
          ? "showdown"
          : "bet");
    const seatState =
      playerSnapshot ??
      (seatIdx !== null ? playersRef.current?.[seatIdx] : null);
    const normalizedTraceAction = String(entry.action ?? "").toLowerCase();
    const isFoldedSeatBookkeeping = ["fold", "out"].includes(
      normalizedTraceAction,
    );
    if (
      seatState &&
      (seatState.folded || seatState.hasFolded) &&
      !isFoldedSeatBookkeeping
    ) {
      logE2EError("folded seat acted", {
        seat: seatIdx,
        action: entry.action,
        round: entry.round,
        street,
      });
      handleFatalTableError("folded-seat-acted", {
        seat: seatIdx,
        action: entry.action,
      });
      return;
    }
    const hand = Array.isArray(seatState?.hand) ? seatState.hand.join(" ") : "";
    const metaString =
      entry.metadata && Object.keys(entry.metadata).length
        ? JSON.stringify(entry.metadata)
        : "{}";
    const stackBefore =
      entry.stackBefore ??
      (seatState && typeof seatState.stack === "number"
        ? seatState.stack
        : "?");
    const stackAfter =
      entry.stackAfter ??
      (seatState && typeof seatState.stack === "number"
        ? seatState.stack
        : "?");
    const betBefore =
      entry.betBefore ??
      (seatState && typeof seatState.betThisRound === "number"
        ? seatState.betThisRound
        : "?");
    const betAfter =
      entry.betAfter ??
      (seatState && typeof seatState.betThisRound === "number"
        ? seatState.betThisRound
        : "?");
    const logDrawRound = entry.drawRound ?? drawRoundTracker.current;
    const logBetRound = entry.betRound ?? betRoundTracker.current;
    const streetRound =
      typeof entry.streetRound === "number"
        ? entry.streetRound
        : street === "draw" || street === "showdown"
          ? logDrawRound
          : logBetRound;
    console.log(
      `[E2E-ACTION] handId=${handId} street=${street} streetRound=${streetRound} phase=${entry.phase} round=${entry.round} seat=${seatIdx ?? "-"} name=${entry.seatName} action=${entry.action} stackBefore=${stackBefore} stackAfter=${stackAfter} betBefore=${betBefore} betAfter=${betAfter} hand=${hand} turn=${turn} drawRound=${logDrawRound} betRound=${logBetRound} metadata=${metaString}`,
    );
    const drawInfo = entry.metadata?.drawInfo;
    if (drawInfo) {
      const replaced = Array.isArray(drawInfo.replacedCards)
        ? drawInfo.replacedCards
            .map(
              (change) =>
                `${change.oldCard ?? "?"}->${change.newCard ?? "?"}@idx${change.index}`,
            )
            .join(", ")
        : "";
      const before = Array.isArray(drawInfo.before)
        ? drawInfo.before.join(" ")
        : "";
      const after = Array.isArray(drawInfo.after)
        ? drawInfo.after.join(" ")
        : "";
      console.log(
        `[E2E-DRAW] seat=${seatIdx ?? "-"} drawCount=${drawInfo.drawCount ?? "?"} replaced=[${replaced}] before=[${before}] after=[${after}]`,
      );
    }
  }
  function logE2EError(message, extra = {}) {
    const payload = {
      handId: handIdRef.current ?? "unknown-hand",
      phase,
      drawRound,
      betRound: betRoundIndex,
      turn,
      ...extra,
    };
    console.error(`[E2E-ERROR] ${message}`, payload);
  }
  function logE2ESkip(seat, reason) {
    const roster = playersRef.current ?? players;
    const seatCount = Array.isArray(roster) ? roster.length : 0;
    if (seat == null || Number.isNaN(seat) || seat < 0 || seat >= seatCount) {
      const aliveSeats = Array.isArray(roster)
        ? roster.filter((p) => !isFoldedOrOut(p)).length
        : 0;
      if (aliveSeats === 0) {
        console.warn(
          `[E2E-SKIP] seat=${seat ?? "null"} reason=${reason} hand=${
            handIdRef.current ?? "unknown"
          } phase=${phase} drawRound=${drawRound} betRound=${betRoundIndex}`,
        );
      }
      return;
    }
    console.warn(
      `[E2E-SKIP] seat=${seat} reason=${reason} hand=${handIdRef.current ?? "unknown"} phase=${phase} drawRound=${drawRound} betRound=${betRoundIndex}`,
    );
  }
  function logE2EEvent(tag, details = {}) {
    const context = {
      handId: handIdRef.current ?? "unknown-hand",
      phase,
      drawRound,
      betRound: betRoundIndex,
      turn,
      street:
        phase === "DRAW" ? "draw" : phase === "SHOWDOWN" ? "showdown" : "bet",
      streetRound:
        phase === "DRAW" || phase === "SHOWDOWN"
          ? Math.max(0, Number(drawRoundTracker.current) || 0)
          : Math.max(0, Number(betRoundTracker.current) || 0),
      ...details,
    };
    const seatLabel =
      typeof details.seat === "number" ? ` seat=${details.seat}` : "";
    const fields = Object.entries(context)
      .filter(
        ([, value]) =>
          value == null ||
          ["string", "number", "boolean"].includes(typeof value),
      )
      .map(([key, value]) => `${key}=${value ?? "null"}`)
      .join(" ");
    console.log(`[E2E-EVENT] ${tag}${seatLabel} ${fields}`, context);
  }
  function ensureSeatCanAct(seat, context) {
    const roster = playersRef.current ?? players;
    const seatCount = Array.isArray(roster) ? roster.length : 0;
    if (seat == null || Number.isNaN(seat) || seat < 0 || seat >= seatCount) {
      logE2EError("invalid seat before action", { seat, context });
      return false;
    }
    const player = roster[seat];
    const controllerActionSeat = !preferControllerActionActor
      ? null
      : resolveSessionPreferredActor({
          sessionController: sessionControllerRef.current,
          sessionState: sessionControllerStateRef.current,
          gameController: gameControllerRef.current,
          preferSession: preferControllerActionActor,
          warn:
            process.env.NODE_ENV !== "production"
              ? (...args) => console.warn(...args)
              : undefined,
        });
    // Tournament rebalancing can update the canonical/controller actor before
    // the legacy `turn` state catches up. Controls are rendered from
    // `controllerTurn`, so the click guard must use that same source or a
    // visible Hero DRAW button can be rejected forever on a later hand.
    const expectedTurn =
      isTableActionPhase && typeof controllerTurn === "number"
        ? controllerTurn
        : typeof controllerActionSeat === "number"
          ? controllerActionSeat
          : turn;
    if (expectedTurn !== seat) {
      logE2EError("turn mismatch before action", {
        seat,
        context,
        expectedTurn,
        legacyTurn: turn,
        controllerActionSeat,
      });
      return false;
    }
    if (!player || isFoldedOrOut(player)) {
      logE2EError("player not active before action", {
        seat,
        context,
        hasFolded: player?.hasFolded,
        folded: player?.folded,
      });
      logE2ESkip(seat, "folded");
      return false;
    }
    if (phase === "DRAW" && !isSeatEligibleForDraw(player)) {
      logE2EError("player not eligible to draw before action", {
        seat,
        context,
        isBusted: player?.isBusted,
        seatOut: player?.seatOut,
        allIn: player?.allIn,
      });
      logE2ESkip(seat, "draw-ineligible");
      return false;
    }
    if (
      phase === "BET" &&
      (player.allIn || Math.max(0, Number(player.stack) || 0) <= 0)
    ) {
      logE2EError("player not eligible to bet before action", {
        seat,
        context,
        allIn: player?.allIn,
        stack: player?.stack,
      });
      logE2ESkip(seat, "bet-ineligible");
      return false;
    }
    console.assert(
      player.hasFolded !== true,
      `Invariant violated: player.hasFolded already true before action seat=${seat} context=${context}`,
    );
    return true;
  }
  function normalizeHandHistoryType(label) {
    if (!label) return "action";
    const lower = label.toLowerCase();
    if (lower.includes("all-in")) return "all-in";
    if (lower.startsWith("raise")) return "raise";
    if (lower.startsWith("bet")) return "bet";
    if (lower.startsWith("call")) return "call";
    if (lower.startsWith("check")) return "check";
    if (lower.startsWith("fold")) return "fold";
    if (lower.startsWith("draw")) return "draw";
    if (lower.startsWith("collect")) return "collect";
    if (lower.startsWith("ante")) return "ante";
    if (lower.startsWith("blind")) return "blind";
    return lower.trim() || "action";
  }

  function recordActionToLog({
    phase: phaseOverride,
    round,
    seat,
    seatName,
    type,
    stackBefore,
    stackAfter,
    betBefore,
    betAfter,
    raiseCountTable,
    potAfter,
    playerState,
    metadata,
    drawInfo,
    extra,
    playersAfterSnapshot,
  }) {
    const idx = typeof seat === "number" ? seat : null;
    const sourcePlayers = playersRef.current ?? players;
    const controllerPlayersAfter = (() => {
      if (!isControllerDrivenSingleTable) return null;
      try {
        const snapshot = gameControllerRef.current?.getSnapshot?.();
        return Array.isArray(snapshot?.players) ? snapshot.players : null;
      } catch {
        return null;
      }
    })();
    const seatSnapshot = playerState
      ? clonePlayerState(playerState)
      : idx !== null
        ? clonePlayerState(sourcePlayers?.[idx])
        : null;
    const phaseLabel = phaseOverride ?? phase;
    const phaseSnapshot = phase;
    const resolvedDrawRound =
      typeof drawRound === "number" ? drawRound : drawRoundTracker.current;
    const resolvedBetRound = betRoundTracker.current;
    const resolvedRound = round ?? getPhaseRoundLabel(phaseLabel);
    const resolvedStreetRound = getStreetRound(phaseLabel);
    const nextActionId =
      metadata?.actionId ??
      `${handIdRef.current ?? "unknown"}|${phaseLabel}|${resolvedRound}|${seat ?? "table"}|${type}|${Math.round(
        stackBefore ?? 0,
      )}|${Math.round(stackAfter ?? 0)}`;
    const mergedMeta = {
      ...(metadata || {}),
      actionId: nextActionId,
    };
    const normalizedActionLabel = String(type ?? "").toLowerCase();
    const isDrawAction =
      normalizedActionLabel.includes("draw") ||
      normalizedActionLabel.includes("pat");
    const sourceDrawInfo = drawInfo ?? metadata?.drawInfo;
    const normalizedDrawInfo = sourceDrawInfo && isDrawAction
      ? {
          ...sourceDrawInfo,
          replacedCards: Array.isArray(sourceDrawInfo.replacedCards)
            ? sourceDrawInfo.replacedCards.map((entry) => ({
                index: entry?.index ?? null,
                oldCard: entry?.oldCard,
                newCard: entry?.newCard,
              }))
            : sourceDrawInfo.replacedCards,
          before: Array.isArray(sourceDrawInfo.before)
            ? [...sourceDrawInfo.before]
            : sourceDrawInfo.before,
          after: Array.isArray(sourceDrawInfo.after)
            ? [...sourceDrawInfo.after]
            : sourceDrawInfo.after,
        }
      : undefined;
    if (normalizedDrawInfo) {
      const beforeCards = Array.isArray(normalizedDrawInfo.before)
        ? normalizedDrawInfo.before
        : [];
      const afterCards = Array.isArray(normalizedDrawInfo.after)
        ? normalizedDrawInfo.after
        : Array.isArray(normalizedDrawInfo.handAfter)
          ? normalizedDrawInfo.handAfter
          : [];
      const drawIndexes = Array.isArray(normalizedDrawInfo.drawIndexes)
        ? normalizedDrawInfo.drawIndexes.filter((index) => Number.isInteger(index))
        : [];
      const drawIndexSet = new Set(drawIndexes);
      if (!Array.isArray(normalizedDrawInfo.replacedCards)) {
        normalizedDrawInfo.replacedCards = drawIndexes.map((index) => ({
          index,
          oldCard: beforeCards[index],
          newCard: afterCards[index],
        }));
      }
      if (!Array.isArray(normalizedDrawInfo.keptCards)) {
        normalizedDrawInfo.keptCards = beforeCards.filter(
          (_card, index) => !drawIndexSet.has(index),
        );
      }
    }
    if (normalizedDrawInfo) mergedMeta.drawInfo = normalizedDrawInfo;
    if (extra && typeof extra === "object") {
      mergedMeta.extra = { ...extra };
    }

    const resolvedStackBefore =
      typeof stackBefore === "number"
        ? stackBefore
        : seatSnapshot && typeof seatSnapshot.stack === "number"
          ? seatSnapshot.stack
          : null;
    const resolvedStackAfter =
      typeof stackAfter === "number"
        ? stackAfter
        : seatSnapshot && typeof seatSnapshot.stack === "number"
          ? seatSnapshot.stack
          : null;
    const resolvedBetBefore =
      typeof betBefore === "number"
        ? betBefore
        : seatSnapshot && typeof seatSnapshot.betThisRound === "number"
          ? seatSnapshot.betThisRound
          : 0;
    const resolvedBetAfter =
      typeof betAfter === "number"
        ? betAfter
        : seatSnapshot && typeof seatSnapshot.betThisRound === "number"
          ? seatSnapshot.betThisRound
          : 0;
    const resolvedIsForced =
      typeof metadata?.isForced === "boolean"
        ? metadata.isForced
        : normalizedActionLabel.includes("blind") ||
          normalizedActionLabel.includes("ante");
    const resolvedPaid =
      Number.isFinite(resolvedStackBefore) &&
      Number.isFinite(resolvedStackAfter)
        ? Math.max(0, (resolvedStackBefore ?? 0) - (resolvedStackAfter ?? 0))
        : Number.isFinite(metadata?.paid)
          ? metadata.paid
          : Math.max(0, (resolvedBetAfter ?? 0) - (resolvedBetBefore ?? 0));
    const resolvedHandId =
      handIdRef.current ?? currentHandHistoryRef.current?.handId ??
      metadata?.handId ?? null;
    const resolvedToCall = Number.isFinite(metadata?.toCall)
      ? metadata.toCall
      : null;
    const cpuDecisionTelemetry = buildCpuDecisionTelemetry({
      sessionId: getMobileQaSessionId(),
      mode: isTournament ? "tournament" : "cash",
      variantId: normalizedGameVariant,
      actorSeat: idx,
      seatSnapshot,
      phase: phaseLabel,
      drawRound: resolvedDrawRound,
      betRound: resolvedBetRound,
      actionType: type,
      metadata: { ...mergedMeta, handId: resolvedHandId },
      toCall: resolvedToCall,
      currentBet,
      pot: potAfter ?? totalPotRef.current,
      stack: resolvedStackAfter ?? resolvedStackBefore ?? seatSnapshot?.stack,
      canRaise: Number.isFinite(raiseCountTable) ? raiseCountTable < 4 : null,
      aiTier: activeAiTierConfig?.id,
      cpuPolicy: activeAiTierConfig?.id,
    });
    const persistedMeta = mergeCpuDecisionTelemetry(
      mergedMeta,
      cpuDecisionTelemetry,
    );
    if (cpuDecisionTelemetry?.cpuDecision) {
      recordBrowserCpuDecisionTrace(cpuDecisionTelemetry.cpuDecision);
    }

    console.assert(
      typeof resolvedStackBefore === "number" &&
        typeof resolvedStackAfter === "number",
      "[LOG] stack values missing for action",
      {
        seat: idx,
        type,
        phase: phaseLabel,
        resolvedStackBefore,
        resolvedStackAfter,
      },
    );

    const nextEntry = {
      handId: resolvedHandId,
      playerId:
        seatSnapshot?.playerId ??
        seatSnapshot?.tournamentPlayerId ??
        (idx !== null ? `seat-${idx}` : null),
      phase: phaseLabel,
      phaseSnapshot,
      round: resolvedRound,
      street: phaseLabel,
      streetRound: resolvedStreetRound,
      seat: idx,
      seatName:
        seatName ??
        seatSnapshot?.name ??
        (idx === null ? "TABLE" : `Seat ${idx}`),
      positionLabel:
        idx !== null
          ? positionName(
              idx,
              dealerSeatSrc,
              playersRef.current?.length ?? NUM_PLAYERS,
            )
          : null,
      action: type,
      stackBefore: resolvedStackBefore,
      stackAfter: resolvedStackAfter,
      betBefore: resolvedBetBefore,
      betAfter: resolvedBetAfter,
      paid: resolvedPaid,
      isForced: resolvedIsForced,
      toCall: resolvedToCall,
      potAfter: potAfter ?? totalPotRef.current,
      raiseCountTable,
      metadata: Object.keys(persistedMeta).length ? persistedMeta : undefined,
      drawRound: resolvedDrawRound,
      betRound: resolvedBetRound,
      ts: Date.now(),
    };
    let historyAction = null;
    let canonicalActionMetadata = nextEntry.metadata;
    if (idx !== null && currentHandHistoryRef.current) {
      const historyType = normalizeHandHistoryType(type);
      // The controller can reset betThisRound when this action closes a round.
      // Stack movement still records the chips actually paid by this action.
      const amountDelta = resolvedPaid;
      const totalInvestedValue =
        seatSnapshot?.totalInvested ??
        playerState?.totalInvested ??
        sourcePlayers?.[idx]?.totalInvested ??
        resolvedBetAfter ??
        0;
      const betInfo = normalizedDrawInfo
        ? null
        : {
            before: Array.isArray(seatSnapshot?.hand)
              ? [...seatSnapshot.hand]
              : Array.isArray(seatSnapshot?.holeCards)
                ? [...seatSnapshot.holeCards]
              : Array.isArray(playerState?.hand)
                ? [...playerState.hand]
                : Array.isArray(playerState?.holeCards)
                  ? [...playerState.holeCards]
                : undefined,
            toCall: resolvedToCall ?? 0,
            raiseCountTable: Number.isFinite(raiseCountTable)
              ? raiseCountTable
              : 0,
            capReached: Number.isFinite(raiseCountTable)
              ? raiseCountTable >= 4
              : false,
            canRaise:
              Number.isFinite(raiseCountTable) &&
              raiseCountTable < 4 &&
              (seatSnapshot?.allIn ?? playerState?.allIn) !== true,
          };
      const historyMetadata = normalizedDrawInfo
        ? { drawInfo: normalizedDrawInfo, drawRound: resolvedDrawRound, ...decisionProvenanceForHistory(persistedMeta) }
        : { betInfo, ...decisionProvenanceForHistory(persistedMeta) };
      canonicalActionMetadata = historyMetadata;
      historyAction = appendHandHistoryAction({
        seat: idx,
        street: phaseLabel,
        type: historyType,
        amount: amountDelta,
        totalInvested: totalInvestedValue,
        metadata: historyMetadata,
        userId: authUserIdRef.current,
      });
      if (historyType === "fold") {
        updateHandHistorySeat(idx, { finalAction: "fold" });
      }
    }
    if (idx !== null) {
      const replayPlayersAfter = (
        playersAfterSnapshot ?? controllerPlayersAfter ?? sourcePlayers ?? []
      ).map((player, seat) => {
        const resolvedPlayer = seat === idx && seatSnapshot ? seatSnapshot : player;
        const resolvedHand = Array.isArray(resolvedPlayer?.hand)
          ? resolvedPlayer.hand
          : Array.isArray(resolvedPlayer?.holeCards)
            ? resolvedPlayer.holeCards
            : [];
        return {
          seat,
          stack: Math.max(0, Number(resolvedPlayer?.stack) || 0),
          betThisRound: Math.max(0, Number(resolvedPlayer?.betThisRound) || 0),
          totalInvested: Math.max(0, Number(resolvedPlayer?.totalInvested) || 0),
          folded: Boolean(resolvedPlayer?.folded ?? resolvedPlayer?.hasFolded),
          allIn: Boolean(resolvedPlayer?.allIn),
          hand: [...resolvedHand],
        };
      });
      const replayPotAfter = Number.isFinite(potAfter)
        ? potAfter
        : replayPlayersAfter.reduce(
            (sum, player) => sum + Math.max(0, Number(player.totalInvested) || 0),
            0,
          );
      if (normalizedDrawInfo) {
        appendCanonicalHandEvent({
          type: "DRAW_ACTION",
          seat: idx,
          drawRoundIndex: drawRoundTracker.current,
          betRoundIndex: betRoundTracker.current,
          actionSeq: historyAction?.seq ?? null,
          drawCount: normalizedDrawInfo.drawCount ?? 0,
          discarded: Array.isArray(normalizedDrawInfo.drawIndexes)
            ? normalizedDrawInfo.drawIndexes.filter((val) =>
                Number.isInteger(val),
              )
            : [],
          before: Array.isArray(normalizedDrawInfo.before)
            ? [...normalizedDrawInfo.before]
            : undefined,
          after: Array.isArray(normalizedDrawInfo.after)
            ? [...normalizedDrawInfo.after]
            : Array.isArray(normalizedDrawInfo.handAfter)
              ? [...normalizedDrawInfo.handAfter]
              : undefined,
          replacedCards: Array.isArray(normalizedDrawInfo.replacedCards)
            ? normalizedDrawInfo.replacedCards.map((entry) => ({ ...entry }))
            : [],
          stackBefore: resolvedStackBefore,
          stackAfter: resolvedStackAfter,
          potAfter: replayPotAfter,
          playersAfter: replayPlayersAfter,
        });
      } else {
        const normalizedType = normalizeHandHistoryType(type);
        const amountDelta = resolvedPaid;
        appendCanonicalHandEvent({
          type: "BET_ACTION",
          seat: idx,
          drawRoundIndex: drawRoundTracker.current,
          betRoundIndex: betRoundTracker.current,
          action: normalizedType,
          actionSeq: historyAction?.seq ?? null,
          amount: amountDelta,
          stackBefore: resolvedStackBefore,
          stackAfter: resolvedStackAfter,
          betBefore: resolvedBetBefore,
          betAfter: resolvedBetAfter,
          potAfter: replayPotAfter,
          playersAfter: replayPlayersAfter,
          metadata: canonicalActionMetadata,
        });
      }
    }
    setActionLog((prev) => [...prev, nextEntry]);
    if (nextEntry.handId) {
      enqueueBadugiActions([nextEntry]);
    }
    if (shouldEmitE2EAction(nextActionId)) {
      emitE2EActionTrace(nextEntry, seatSnapshot);
    }
  }
  function shouldEmitE2EAction(actionId) {
    const recent = recentE2eActionIdsRef.current;
    if (recent.has(actionId)) return false;
    recent.add(actionId);
    recentE2eActionQueueRef.current.push(actionId);
    if (recentE2eActionQueueRef.current.length > MAX_RECENT_E2E_ACTIONS) {
      const oldest = recentE2eActionQueueRef.current.shift();
      if (oldest) recent.delete(oldest);
    }
    return true;
  }
  forcedBetHelpersRef.current = {
    afterBetActionWithSnapshot,
    currentBetRoundIndex,
    emitE2EActionTrace,
    ensureSeatCanAct,
    evaluateBadugi,
    logAction,
    logE2ESkip,
    recordActionToLog,
    shiftAggressorsAfterFold,
    syncLegacyFromControllerSnapshot,
    tryControllerBetAction,
  };

  const applyForcedBetAction = useCallback(
    (seat, payload = {}) => {
      if (phase !== "BET") return false;
      const helpers = forcedBetHelpersRef.current;
      const roster = playersRef.current;
      if (!Array.isArray(roster) || seat < 0 || seat >= roster.length)
        return false;
      const snap = roster.map(clonePlayerState).filter(Boolean);
      const seatBefore = snap[seat] ? { ...snap[seat] } : null;
      const forcedCurrentBet = snap.reduce(
        (max, player) => Math.max(max, Number(player?.betThisRound) || 0),
        0,
      );
      const forcedToCall = Math.max(
        0,
        forcedCurrentBet - Math.max(0, Number(seatBefore?.betThisRound) || 0),
      );
      const useBadugiMttController =
        normalizedGameVariant === APP_VARIANT_IDS.BADUGI &&
        modeRef.current === "tournament-mtt" &&
        Boolean(sessionControllerRef.current && sessionControllerStateRef.current);
      if (isControllerDrivenSingleTable || isDrawLowballControllerGame ||
          useBadugiMttController) {
        const actionType = payload?.type ?? "call";
        const callAmount =
          String(actionType).toLowerCase() === "call" && payload?.amount == null
            ? forcedToCall
            : (payload?.amount ?? 0);
        const controllerOutcome = helpers.tryControllerBetAction({
          actionType,
          amount: callAmount,
          seatIndex: seat,
          metadata: payload,
        });
        if (controllerOutcome?.snapshot) {
          const actionPlayers =
            controllerOutcome.actionSnapshot?.players ??
            controllerOutcome.snapshot.players ??
            [];
          const actorAfter =
            actionPlayers[seat] ?? seatBefore;
          helpers.logAction(
            seat,
            actorAfter?.lastAction ?? payload?.type ?? "call",
            {
              forced: true,
            },
          );
          helpers.recordActionToLog({
            phase: "BET",
            round: helpers.currentBetRoundIndex(),
            seat,
            playerState: actorAfter,
            type: actorAfter?.lastAction ?? payload?.type ?? "call",
            stackBefore: seatBefore?.stack ?? actorAfter?.stack ?? 0,
            stackAfter: actorAfter?.stack ?? seatBefore?.stack ?? 0,
            betBefore: seatBefore?.betThisRound ?? 0,
            betAfter: actorAfter?.betThisRound ?? seatBefore?.betThisRound ?? 0,
            raiseCountTable: raiseCountThisRound,
            // Preserve the policy/tier decision envelope through the
            // controller bridge. Without it, controller-backed CPU actions
            // are persisted as unattributed "unknown" decisions.
            metadata: {
              ...(payload?.metadata ?? {}),
              ...payload,
              toCall: forcedToCall,
            },
            playersAfterSnapshot: actionPlayers,
          });
          forcedSeatActionsRef.current.delete(seat);
          helpers.syncLegacyFromControllerSnapshot(controllerOutcome.snapshot, {
            seatIndex: seat,
          });
          lastControllerActionFailureRef.current = null;
          return true;
        }
        if (controllerOutcome?.rejected) {
          lastControllerActionFailureRef.current = {
            seat,
            payload,
            code: controllerOutcome.code ?? "controller-action-rejected",
            message: controllerOutcome.message ?? "action rejected",
            events: Array.isArray(controllerOutcome.events)
              ? controllerOutcome.events : [],
          };
          const isForcedInstantFold =
            payload?.__forceInstant === true &&
            String(actionType).toLowerCase() === "fold";
          if (!isForcedInstantFold || isDrawLowballControllerGame ||
              useBadugiMttController) {
            forcedSeatActionsRef.current.delete(seat);
            return false;
          }
          warnLegacySingleTablePath(
            `forced instant fold fallback seat=${seat} code=${controllerOutcome.code ?? "unknown"}`,
          );
        }
        if (isDrawLowballControllerGame || useBadugiMttController) return false;
        if (isSingleTableBadugi) {
          warnLegacySingleTablePath(`forced-bet fallback seat=${seat}`);
        }
      }
      const controller = ensureGameController();
      const result =
        typeof controller?.applyPlayerAction === "function"
          ? controller.applyPlayerAction({
              seatIndex: seat,
              payload,
              // Badugi's legacy controller accepts the base blind and applies
              // the larger fixed-limit unit on later streets itself.
              betSize:
                normalizedGameVariant === APP_VARIANT_IDS.BADUGI ? BB : betSize,
              players: snap,
            })
          : applyForcedBetActionSnapshot({
              players: snap,
              seat,
              payload,
              betSize,
            });
      if (!result.success) {
        lastControllerActionFailureRef.current = {
          seat,
          payload,
          code: result.code ?? result.reason ?? "legacy-action-rejected",
          message: result.error ?? result.reason ?? "legacy action rejected",
          events: [],
        };
        forcedSeatActionsRef.current.delete(seat);
        return false;
      }

      const {
        updatedPlayers,
        actor,
        actionLabel,
        raiseApplied,
        stackBefore,
        stackAfter,
        betBefore,
        betAfter,
      } = result;

      playersRef.current = updatedPlayers;
      forcedSeatActionsRef.current.delete(seat);

      helpers.logAction(seat, actionLabel, { forced: true });
      helpers.recordActionToLog({
        phase: "BET",
        round: helpers.currentBetRoundIndex(),
        seat,
        playerState: actor,
        type: actor.lastAction,
        stackBefore,
        stackAfter,
        betBefore,
        betAfter,
        raiseCountTable: raiseCountThisRound,
        metadata: {
          ...(payload?.metadata ?? {}),
          ...payload,
          toCall: forcedToCall,
        },
      });

      if (actor.folded) {
        helpers.shiftAggressorsAfterFold(updatedPlayers, seat);
      } else if (raiseApplied) {
        setRaiseCountThisRound((count) => count + 1);
        setBetHead(seat);
        setLastAggressor(seat);
      }

      helpers.afterBetActionWithSnapshot(updatedPlayers, seat);
      lastControllerActionFailureRef.current = null;
      return true;
    },
    [
      phase,
      betSize,
      BB,
      normalizedGameVariant,
      raiseCountThisRound,
      setBetHead,
      setLastAggressor,
      ensureGameController,
      isControllerDrivenSingleTable,
      isDrawLowballControllerGame,
      isSingleTableBadugi,
    ],
  );

  customHandHelpersRef.current = {
    applyDeckSnapshot,
    syncEngineSnapshot,
  };

  const applyCustomHands = useCallback(
    (overrides = []) => {
      if (!Array.isArray(overrides) || overrides.length === 0) return;
      const helpers = customHandHelpersRef.current;
      setPlayers((prev) => {
        if (!Array.isArray(prev) || prev.length === 0) return prev;
        const snap = prev.map(clonePlayerState).filter(Boolean);
        let mutated = false;
        let hasTotalInvestedOverride = false;
        overrides.forEach(
          ({
            seat,
            cards,
            totalInvested,
            betThisRound: betOverride,
            stack,
            allIn,
          }) => {
            if (
              typeof seat !== "number" ||
              seat < 0 ||
              seat >= snap.length ||
              !Array.isArray(cards) ||
              cards.length === 0
            ) {
              return;
            }
            const normalizedHand = cards.map((card) =>
              String(card).toUpperCase(),
            );
            snap[seat] = {
              ...snap[seat],
              hand: normalizedHand,
              folded: false,
              hasFolded: false,
              allIn: Boolean(allIn),
            };
            if (typeof totalInvested === "number") {
              snap[seat].totalInvested = Math.max(0, totalInvested);
              hasTotalInvestedOverride = true;
              if (typeof betOverride !== "number") {
                snap[seat].betThisRound = 0;
              }
            }
            if (typeof betOverride === "number") {
              snap[seat].betThisRound = Math.max(0, betOverride);
            }
            if (typeof stack === "number") {
              snap[seat].stack = Math.max(0, stack);
            }
            mutated = true;
          },
        );
        if (!mutated) return prev;
        const nextPots = hasTotalInvestedOverride
          ? buildSidePots(snap)
          : Array.isArray(pots)
            ? pots.map((pot) => ({ ...pot }))
            : [];
        if (hasTotalInvestedOverride) {
          setPots(nextPots.map((pot) => ({ ...pot })));
        }
        const forcedSnapshot = helpers.applyDeckSnapshot({
          players: snap,
          pots: nextPots,
          nextTurn: turn,
          turn,
          metadata: {
            currentBet,
            betHead,
            lastAggressor,
            actingPlayerIndex: turn,
          },
        });
        if (isSingleTableBadugi) {
          const controllerSnapshot = {
            ...forcedSnapshot,
            phase,
            players: snap.map(clonePlayerState).filter(Boolean),
            pots: nextPots.map((pot) => ({ ...pot })),
            currentBet,
            betHead,
            lastAggressor,
            nextTurn: turn,
            turn,
            metadata: {
              ...(forcedSnapshot.metadata ?? {}),
              currentBet,
              betHead,
              lastAggressor,
              actingPlayerIndex: turn,
            },
          };
          if (sessionControllerStateRef.current) {
            sessionControllerStateRef.current = {
              ...sessionControllerStateRef.current,
              snapshot: controllerSnapshot,
            };
          }
          const sessionController = sessionControllerRef.current;
          if (sessionController?.legacy?.state) {
            sessionController.legacy.state.players =
              controllerSnapshot.players.map(clonePlayerState);
            sessionController.legacy.state.pots = controllerSnapshot.pots.map(
              (pot) => ({ ...pot }),
            );
            sessionController.legacy.state.phase = phase;
            sessionController.legacy.state.currentBet = currentBet;
            sessionController.legacy.state.betHead = betHead;
            sessionController.legacy.state.lastAggressorIdx = lastAggressor;
            sessionController.legacy.state.nextTurn = turn;
            sessionController.legacy.state.turn = turn;
            sessionController.legacy.state.metadata = {
              ...(sessionController.legacy.state.metadata ?? {}),
              ...(controllerSnapshot.metadata ?? {}),
            };
          }
        }
        helpers.syncEngineSnapshot(forcedSnapshot);
        return snap;
      });
    },
    [
      pots,
      currentBet,
      betHead,
      lastAggressor,
      turn,
      phase,
      isSingleTableBadugi,
    ],
  );

  const queueForcedSeatAction = useCallback(
    (seat, payload = {}) => {
      if (typeof seat !== "number") return;
      forcedSeatActionsRef.current = queueForcedSeatActionMap(
        forcedSeatActionsRef.current,
        seat,
        payload,
      );
      if (phase === "BET") {
        applyForcedBetAction(seat, payload);
      }
    },
    [phase, applyForcedBetAction],
  );

  const forceSequentialFolds = useCallback(
    (seats = []) => {
      const helpers = forcedBetHelpersRef.current;
      forcedSeatActionsRef.current = forceSequentialFoldsMap(
        forcedSeatActionsRef.current,
        seats,
      );
      if (phase === "BET") {
        const list = Array.isArray(seats) ? seats : [seats];
        list.forEach((seat) => {
          applyForcedBetAction(seat, { type: "fold", __forceInstant: true });
          const seatState = playersRef.current?.[seat] ?? null;
          helpers.emitE2EActionTrace?.(
            {
              phase: "BET",
              round:
                helpers.currentBetRoundIndex?.() ?? betRoundTracker.current,
              seat,
              seatName: seatState?.name ?? `Seat ${seat}`,
              action: "Fold",
              stackBefore: seatState?.stack ?? 0,
              stackAfter: seatState?.stack ?? 0,
              betBefore: seatState?.betThisRound ?? 0,
              betAfter: seatState?.betThisRound ?? 0,
              metadata: { forcedSequentialFold: true },
            },
            seatState,
          );
        });
      }
    },
    [phase, applyForcedBetAction],
  );

  const forceAllInAction = useCallback(
    (seat, amount) => {
      forcedSeatActionsRef.current = forceAllInActionMap(
        forcedSeatActionsRef.current,
        seat,
        amount,
      );
      if (phase === "BET") {
        applyForcedBetAction(seat, {
          type: "all-in",
          amount,
          __forceInstant: true,
        });
      }
    },
    [phase, applyForcedBetAction],
  );

  const setupFixedLimitCapFixtureForTest = useCallback(
    ({
      street = isSingleTableStudGame ? "FOURTH" : "FLOP",
      currentBet: requestedCurrentBet = isSingleTableStudGame ? 40 : 80,
      heroBet: requestedHeroBet = null,
    } = {}) => {
      const raiseCap = 4;
      const currentBetValue = Math.max(0, Number(requestedCurrentBet) || 0);
      const heroBetValue =
        requestedHeroBet === null || requestedHeroBet === undefined
          ? Math.max(0, currentBetValue - 20)
          : Math.max(0, Number(requestedHeroBet) || 0);
      const normalizedVariant = normalizeAppVariantId(
        gameVariantRef.current ?? gameVariant,
      );
      const sessionController =
        !isSingleTableBoardGame &&
        isControllerBackedAppVariant(normalizedVariant)
          ? ensureSessionController()
          : null;
      if (sessionController && sessionControllerStateRef.current) {
        const sourceState = sessionControllerStateRef.current;
        const sourceEngine = sourceState.engineState ?? null;
        const sourceSnapshot =
          sourceState.snapshot ??
          (typeof sessionController.getUiSnapshot === "function"
            ? sessionController.getUiSnapshot(sourceState)
            : null);
        const sourcePlayers =
          sourceEngine?.players ?? sourceSnapshot?.players ?? [];
        const capPlayers = sourcePlayers.map((player, seatIndex) => {
          const betThisRound = seatIndex === 0 ? heroBetValue : currentBetValue;
          return {
            ...player,
            folded: false,
            hasFolded: false,
            sittingOut: false,
            seatOut: false,
            allIn: false,
            stack: Math.max(
              0,
              Number(player?.stack ?? startingStackRef.current ?? 1000) -
                betThisRound,
            ),
            totalInvested: betThisRound,
            bet: betThisRound,
            betThisRound,
            betThisStreet: betThisRound,
            hasActedThisRound: seatIndex !== 0,
            hasActedThisStreet: seatIndex !== 0,
            lastAction: seatIndex === 0 ? null : "Call",
          };
        });
        const metadata = {
          ...(sourceEngine?.metadata ?? sourceSnapshot?.metadata ?? {}),
          currentBet: currentBetValue,
          raiseCap,
          raiseCountThisRound: raiseCap,
          potAmount: capPlayers.reduce(
            (sum, player) =>
              sum +
              Math.max(0, Number(player?.bet ?? player?.betThisRound) || 0),
            0,
          ),
        };
        let nextState = null;
        if (sourceEngine) {
          const nextEngineState = {
            ...sourceEngine,
            street: "BET",
            phase: "BET",
            actingPlayerIndex: 0,
            currentBet: currentBetValue,
            players: capPlayers,
            metadata,
          };
          const nextSnapshot = sessionController.getUiSnapshot(nextEngineState);
          nextState = {
            ...sourceState,
            engineState: nextEngineState,
            snapshot: nextSnapshot,
            lastEvents: [],
          };
        } else if (
          typeof sessionController.syncFromExternalState === "function"
        ) {
          const nextSnapshot = {
            ...(sourceSnapshot ?? {}),
            phase: "BET",
            street: "BET",
            turn: 0,
            nextTurn: 0,
            actingPlayerIndex: 0,
            currentBet: currentBetValue,
            raiseCap,
            raiseCountThisRound: raiseCap,
            players: capPlayers,
            metadata,
          };
          nextState = sessionController.syncFromExternalState({
            snapshot: nextSnapshot,
            context: sourceState.context ?? null,
            handIndex: sourceState.handIndex ?? 0,
          });
        }
        const nextSnapshot = nextState
          ? sessionController.getUiSnapshot(nextState)
          : null;
        if (nextState && nextSnapshot) {
          sessionControllerStateRef.current = nextState;
          resetForNewHandFromSnapshot(nextSnapshot);
          playersRef.current = nextSnapshot.players ?? capPlayers;
          setPlayers(playersRef.current);
          setRaiseCountThisRound(raiseCap);
          setCurrentBet(currentBetValue);
          setPhase("BET");
          setTurn(0);
          return nextSnapshot;
        }
      }
      const controller = ensureGameController();
      if (
        !controller ||
        !controller.state ||
        typeof controller.getSnapshot !== "function"
      ) {
        return null;
      }
      if (typeof controller.startNewHand === "function") {
        controller.startNewHand();
      }
      controller.raiseCountThisStreet = raiseCap;
      controller.state.raiseCountThisRound = raiseCap;
      controller.state.raiseCap = raiseCap;
      controller.state.street = street;
      controller.state.phase = "BET";
      controller.state.currentBet = currentBetValue;
      controller.state.currentActor = 0;
      controller.state.turn = 0;
      controller.state.betHead = controller.state.betHead ?? null;
      controller.state.lastAggressor = controller.state.lastAggressor ?? null;
      if (
        Array.isArray(controller.state.boardCards) &&
        !isSingleTableStudGame
      ) {
        controller.state.boardCards =
          street === "FLOP" ? ["2C", "7D", "9H"] : controller.state.boardCards;
      }
      controller.state.players = (controller.state.players ?? []).map(
        (player, seatIndex) => {
          const betThisStreet =
            seatIndex === 0 ? heroBetValue : currentBetValue;
          const stackBase = Math.max(0, 1000 - betThisStreet);
          return {
            ...player,
            folded: false,
            seatOut: false,
            allIn: false,
            stack: stackBase,
            totalInvested: betThisStreet,
            betThisStreet,
            betThisRound: betThisStreet,
            bet: betThisStreet,
            hasActedThisStreet: seatIndex !== 0,
            hasActedThisRound: seatIndex !== 0,
            lastAction: seatIndex === 0 ? null : "Call",
          };
        },
      );
      const snapshot = controller.getSnapshot();
      const fixtureSnapshot = {
        ...snapshot,
        raiseStats: {
          raiseCountThisRound: raiseCap,
          raisePerRound: [raiseCap, 0, 0, 0],
          raisePerSeatRound: Array(NUM_PLAYERS)
            .fill(0)
            .map(() => [0, 0, 0, 0]),
        },
      };
      syncLegacyFromControllerSnapshot(fixtureSnapshot, { seatIndex: 0 });
      setRaiseCountThisRound(raiseCap);
      setCurrentBet(currentBetValue);
      setPhase("BET");
      setTurn(0);
      return fixtureSnapshot;
    },
    [
      ensureGameController,
      ensureSessionController,
      gameVariant,
      isSingleTableBoardGame,
      isSingleTableStudGame,
      resetForNewHandFromSnapshot,
      syncLegacyFromControllerSnapshot,
    ],
  );

  const resolveHandImmediately = useCallback(() => {
    const roster = playersRef.current;
    if (!Array.isArray(roster) || roster.length === 0) return;
    const snapshot = roster.map(clonePlayerState).filter(Boolean);
    goShowdownNowRef.current(snapshot, { force: true, bypassEngine: true });
  }, []);

  const handleTierOverrideChange = (event) => {
    const nextTier = event.target.value || null;
    const stored = persistAiTierOverride(nextTier);
    setDevTierOverride(stored);
  };

  const clearTierOverride = () => {
    persistAiTierOverride(null);
    setDevTierOverride(null);
  };

  const toggleP2pCapture = () => {
    const next = persistP2pCaptureFlag(!p2pCaptureEnabled);
    setP2pCaptureEnabled(next);
  };

  const handleExportP2pMatches = () => {
    exportP2PMatchesAsJSONL();
  };

  function recordHeroTracker(record, outcome, ratingAfter, ratingDelta) {
    if (!outcome) return;
    setHeroTracker((prev) => {
      const entry = {
        id: record.handId,
        ts: record.ts,
        outcome: outcome.label,
        resultValue: outcome.value,
        pot: record.pot,
        stack: record.players?.[0]?.stack ?? 0,
        ratingAfter: ratingAfter?.globalRating ?? ratingState.globalRating,
        ratingDelta: typeof ratingDelta === "number" ? ratingDelta : 0,
      };
      const nextHistory = [entry, ...prev.history].slice(0, heroHistoryLimit);
      const nextStreak =
        outcome.value === 1
          ? prev.streak >= 0
            ? prev.streak + 1
            : 1
          : outcome.value === 0
            ? prev.streak <= 0
              ? prev.streak - 1
              : -1
            : 0;
      return {
        ...prev,
        wins: prev.wins + (outcome.value === 1 ? 1 : 0),
        losses: prev.losses + (outcome.value === 0 ? 1 : 0),
        draws: prev.draws + (outcome.value === 0.5 ? 1 : 0),
        streak: nextStreak,
        lastOutcome: outcome.label,
        history: nextHistory,
        lastRatingDelta:
          typeof ratingDelta === "number" ? ratingDelta : prev.lastRatingDelta,
      };
    });
  }

  /* --- utils --- */
  const CASH_CPU_RESEAT_HAND_DELAY = 10;

  const isCashCpuLifecycleEnabled = useCallback(() => {
    const activeMode = modeRef.current ?? mode;
    const activeVariant = normalizeAppVariantId(
      gameVariantRef.current ?? gameVariant,
    );
    return (
      activeMode !== "tournament-mtt" &&
      (activeVariant === APP_VARIANT_IDS.BADUGI ||
        isDrawLowballAppVariant(activeVariant))
    );
  }, [gameVariant, mode]);

  function isCashCpuSeat(player, seatType, idx) {
    return (
      idx !== 0 &&
      String(seatType ?? player?.seatType ?? "").toUpperCase() === "CPU"
    );
  }

  function markCashCpuBustsForShowdown(roster = []) {
    if (!isCashCpuLifecycleEnabled()) return roster;
    return roster.map((player, idx) => {
      if (!player) return player;
      const seatType = player.seatType ?? seatConfigRef.current?.[idx];
      if (!isCashCpuSeat(player, seatType, idx)) return player;
      if (Number(player.stack) <= 0 || player.isBusted || player.seatOut) {
        return markCashCpuOut(player, handCountRef.current);
      }
      return player;
    });
  }

  const buildCashNextHandSnapshot = useCallback(
    (snapshot = [], { forcePlayableTable = false } = {}) => {
      const configuredPlayers = applyHeroProfile(
        buildPlayersFromSeatTypes(
          seatConfigRef.current,
          startingStackRef.current ?? DEFAULT_STARTING_STACK,
          heroProfile,
        ),
        heroProfile,
      );
      const source =
        Array.isArray(snapshot) && snapshot.length
          ? snapshot
          : configuredPlayers;
      const rebuyStack = startingStackRef.current ?? DEFAULT_STARTING_STACK;

      const nextPlayers = configuredPlayers.map((baseline, idx) => {
        const player = source[idx] ? clonePlayerState(source[idx]) : baseline;
        const seatType =
          player?.seatType ??
          baseline?.seatType ??
          seatConfigRef.current?.[idx];
        const isEmptySeat = String(seatType ?? "").toUpperCase() === "EMPTY";
        if (isEmptySeat) {
          return {
            ...baseline,
            ...player,
            seatType,
            stack: 0,
            folded: true,
            hasFolded: true,
            allIn: false,
            isBusted: true,
            seatOut: true,
            hand: [],
            selected: [],
            showHand: false,
            betThisRound: 0,
            totalInvested: 0,
            lastAction: "",
          };
        }

        const isCpuSeat = isCashCpuSeat(player, seatType, idx);
        const existingBustHandIndex =
          typeof player?.bustHandIndex === "number"
            ? player.bustHandIndex
            : handCountRef.current;
        const shouldKeepCpuOut =
          isCashCpuLifecycleEnabled() &&
          isCpuSeat &&
          (player?.seatOut || player?.isBusted || Number(player?.stack) <= 0);
        if (shouldKeepCpuOut) {
          const handsSinceBust =
            (handCountRef.current + 1) - existingBustHandIndex;
          if (handsSinceBust < CASH_CPU_RESEAT_HAND_DELAY) {
            return markCashCpuOut(
              {
                ...baseline,
                ...player,
                seatType,
              },
              existingBustHandIndex,
            );
          }
          const reseatStack = getCashCpuReseatStack(player, baseline, rebuyStack);
          return {
            ...baseline,
            seatType,
            stack: reseatStack,
            initialStack: reseatStack,
            hand: [],
            cards: [],
            selected: [],
            folded: false,
            hasFolded: false,
            allIn: false,
            isBusted: false,
            busted: false,
            seatOut: false,
            hasActedThisRound: false,
            hasDrawn: false,
            canDraw: false,
            bet: 0,
            betThisRound: 0,
            totalInvested: 0,
            lastDrawCount: null,
            lastAction: "",
            bustHandIndex: null,
            showHand: false,
          };
        }

        const stack =
          Number.isFinite(player?.stack) && player.stack > 0
            ? player.stack
            : rebuyStack;
        const isHeroSeat =
          idx === 0 && String(seatType ?? "").toUpperCase() === "HUMAN";
        return {
          ...baseline,
          ...player,
          seatType,
          stack,
          hand: [],
          selected: [],
          folded: false,
          hasFolded: false,
          allIn: false,
          isBusted: false,
          seatOut: false,
          hasActedThisRound: false,
          betThisRound: 0,
          totalInvested: 0,
          lastAction: "",
          hasDrawn: false,
          lastDrawCount: null,
          showHand: isHeroSeat,
        };
      });

      if (forcePlayableTable && !canContinueGame(nextPlayers)) {
        const cpuSeat = nextPlayers.findIndex((player, idx) => {
          const seatType = player?.seatType ?? seatConfigRef.current?.[idx];
          return isCashCpuSeat(player, seatType, idx);
        });
        if (cpuSeat >= 0) {
          const baseline = configuredPlayers[cpuSeat] ?? {};
          const player = nextPlayers[cpuSeat] ?? baseline;
          const reseatStack = getCashCpuReseatStack(player, baseline, rebuyStack);
          nextPlayers[cpuSeat] = {
            ...baseline,
            ...player,
            stack: reseatStack,
            initialStack: reseatStack,
            hand: [],
            cards: [],
            selected: [],
            folded: false,
            hasFolded: false,
            allIn: false,
            isBusted: false,
            busted: false,
            seatOut: false,
            hasActedThisRound: false,
            hasDrawn: false,
            canDraw: false,
            bet: 0,
            betThisRound: 0,
            totalInvested: 0,
            lastDrawCount: null,
            lastAction: "",
            bustHandIndex: null,
            showHand: false,
          };
        }
      }

      return nextPlayers;
    },
    [buildPlayersFromSeatTypes, heroProfile, isCashCpuLifecycleEnabled],
  );

  const buildTournamentEntrants = useCallback(
    (config) => {
      const explicitTotalPlayers = Number(config?.totalPlayers);
      const totalPlayersForConfig =
        Number.isFinite(explicitTotalPlayers) && explicitTotalPlayers > 0
          ? Math.trunc(explicitTotalPlayers)
          : Math.max(1, Number(config?.tables) || 1) *
            Math.max(1, Number(config?.seatsPerTable) || NUM_PLAYERS);
      return Array.from({ length: totalPlayersForConfig }, (_, idx) => {
        if (idx === 0) {
          const storedUsername = readStoredAuthIdentity().username;
          return {
            id: HERO_TOURNAMENT_PLAYER_ID,
            name: resolveHeroPlayerName(heroProfile?.name, storedUsername),
          };
        }
        const cpuCharacter = getCpuCharacterForIndex(idx);
        const opponent = getTournamentOpponentForSeat(
          config?.stageId ?? "store",
          idx - 1,
        );
        const personalityLabel =
          opponent?.personality?.label ?? opponent?.personalityId ?? "Balanced";
        return {
          id: `cpu-${idx}`,
          name: opponent?.displayName ?? opponent?.name ?? cpuCharacter.name,
          cpuCharacterId: cpuCharacter.id,
          cpuStyle: opponent?.personalityId ?? cpuCharacter.style,
          avatarUrl: cpuCharacter.avatarUrl,
          opponentProfileId: opponent?.id ?? null,
          opponentTitle: opponent?.title ?? null,
          titleBadge: opponent?.title ?? null,
          tierId: opponent?.tierId ?? null,
          personalityId: opponent?.personalityId ?? "balanced",
          personality: opponent?.personality ?? null,
          personalityBadge: personalityLabel,
          avatarId: opponent?.avatarId ?? null,
          flavorText: opponent?.flavorText ?? null,
          traits: Array.isArray(opponent?.traits) ? [...opponent.traits] : [],
        };
      });
    },
    [heroProfile],
  );

  const hydrateHeroTableFromTournamentState = useCallback(
    (state) => {
      if (!state) return null;
      const heroId = heroTournamentPlayerIdRef.current;
      const heroPlayer = state.players?.[heroId];
      if (!heroPlayer || !heroPlayer.tableId) return null;
      const table = state.tables.find((t) => t.tableId === heroPlayer.tableId);
      if (!table) return null;
      const seats = table.seats ?? [];
      if (!seats.length) return null;
      const heroSeatIdx = seats.findIndex((seat) => seat.playerId === heroId);
      const rotationStart = heroSeatIdx >= 0 ? heroSeatIdx : 0;
      const orderedSeats = Array.from({ length: seats.length }, (_, offset) => {
        const seat = seats[(rotationStart + offset) % seats.length];
        return seat ?? { seatIndex: offset, playerId: null };
      });
      const seatMapping = orderedSeats.map((seat) =>
        typeof seat?.seatIndex === "number" ? seat.seatIndex : null,
      );
      const basePlayers = buildPlayersFromSeatTypes(
        seatConfigRef.current,
        state.config?.startingStack ?? DEFAULT_STARTING_STACK,
        heroProfile,
      );
      const tablePlayers = basePlayers.map((player, idx) => {
        const seat = orderedSeats[idx];
        if (!seat?.playerId) {
          return {
            ...player,
            name: `(Empty Seat ${seat?.seatIndex ?? idx + 1})`,
            stack: 0,
            folded: true,
            hasFolded: true,
            seatOut: true,
            isBusted: true,
            tournamentPlayerId: null,
            tournamentSeatIndex: seat?.seatIndex ?? idx,
          };
        }
        const linkedPlayer = state.players[seat.playerId];
        return {
          ...player,
          name: linkedPlayer?.name ?? player.name,
          cpuCharacterId:
            linkedPlayer?.cpuCharacterId ?? player.cpuCharacterId ?? null,
          cpuStyle: linkedPlayer?.cpuStyle ?? player.cpuStyle ?? null,
          opponentProfileId:
            linkedPlayer?.opponentProfileId ?? player.opponentProfileId ?? null,
          opponentTitle:
            linkedPlayer?.opponentTitle ??
            linkedPlayer?.titleBadge ??
            player.opponentTitle ??
            player.titleBadge ??
            null,
          titleBadge:
            linkedPlayer?.titleBadge ??
            linkedPlayer?.opponentTitle ??
            player.titleBadge ??
            player.opponentTitle ??
            null,
          tierId: linkedPlayer?.tierId ?? player.tierId ?? null,
          personalityId:
            linkedPlayer?.personalityId ?? player.personalityId ?? "balanced",
          personality:
            linkedPlayer?.personality ?? player.personality ?? null,
          personalityBadge:
            linkedPlayer?.personalityBadge ??
            player.personalityBadge ??
            linkedPlayer?.personality?.label ??
            player.personality?.label ??
            null,
          avatarId: linkedPlayer?.avatarId ?? player.avatarId ?? null,
          flavorText: linkedPlayer?.flavorText ?? player.flavorText ?? null,
          traits: Array.isArray(linkedPlayer?.traits)
            ? [...linkedPlayer.traits]
            : Array.isArray(player.traits)
              ? [...player.traits]
              : [],
          avatarUrl: linkedPlayer?.avatarUrl ?? player.avatarUrl ?? null,
          avatar:
            linkedPlayer?.avatarUrl ??
            player.avatar ??
            player.avatarUrl ??
            "default_avatar",
          stack: linkedPlayer?.stack ?? 0,
          seatOut: !!linkedPlayer?.busted,
          isBusted: !!linkedPlayer?.busted,
          folded: !!linkedPlayer?.busted,
          hasFolded: !!linkedPlayer?.busted,
          tournamentPlayerId: linkedPlayer?.id ?? null,
          tournamentSeatIndex: seat.seatIndex,
        };
      });
      return {
        tablePlayers,
        seatMapping,
        tableId: table.tableId,
        heroSeatIndex: heroSeatIdx,
      };
    },
    [buildPlayersFromSeatTypes, heroProfile],
  );

  function buildTournamentHandSummaryFromPlayers(playersSnapshot) {
    if (
      !playersSnapshot ||
      !heroSeatMapRef.current.length ||
      !heroTableIdRef.current
    ) {
      return null;
    }
    const startingStacks = handStartingStacksRef.current ?? {};
    const seatResults = playersSnapshot
      .map((player, idx) => {
        if (!player?.tournamentPlayerId) return null;
        const seatIndex = heroSeatMapRef.current[idx];
        if (typeof seatIndex !== "number") return null;
        return {
          seatIndex,
          playerId: player.tournamentPlayerId,
          stack: Math.max(0, Number(player.stack) || 0),
          startingStack: Math.max(
            0,
            Number.isFinite(Number(startingStacks[player.tournamentPlayerId]))
              ? Number(startingStacks[player.tournamentPlayerId])
              : Number(player.stack) || 0,
          ),
        };
      })
      .filter(Boolean);
    if (!seatResults.length) return null;
    return {
      handId: handIdRef.current ?? null,
      seatResults,
    };
  }

  function getTournamentOpponentProfileIds(state, { heroTableOnly = false } = {}) {
    const heroId = heroTournamentPlayerIdRef.current;
    return selectTournamentOpponentProfileIds(state, {
      heroId,
      heroTableOnly,
      tableId: heroTableOnly
        ? state?.players?.[heroId]?.tableId ?? heroTableIdRef.current ?? null
        : null,
    });
  }

  const recordHeroHandForReplay = useCallback((tableId, summary) => {
    if (!summary) return;
    appendTournamentReplayHand({
      handId: summary.handId ?? `hero-${Date.now()}`,
      tableId,
      seatResults: summary.seatResults,
      source: "hero",
    });
  }, []);

  const recordCpuHandForReplay = useCallback((handPacket) => {
    if (!handPacket) return;
    appendTournamentReplayHand({
      handId:
        handPacket.handId ??
        `cpu-${handPacket.tableId ?? "unknown"}-${handPacket.handIndex ?? Date.now()}`,
      tableId: handPacket.tableId ?? null,
      seatResults: handPacket.seatResults,
      source: "cpu",
      meta: { handIndex: handPacket.handIndex ?? null },
    });
  }, []);

  const applyTournamentStateUpdate = useCallback(
    (nextState, { hydrate = true, suppressResultOverlay = false } = {}) => {
      if (!nextState) return;
      const previousState = tournamentStateRef.current;
      const prevRemaining = previousState?.playersRemaining ?? "?";
      const nextRemaining = nextState.playersRemaining ?? "?";
      const alivePlayers = Object.values(nextState.players ?? {}).filter(
        (p) => !p?.busted,
      ).length;
      if (prevRemaining !== nextRemaining) {
        debugLog("[MTT][COUNT]", {
          playersRemaining: nextRemaining,
          totalPlayers: nextState.totalPlayers ?? "?",
          alivePlayers,
          prev: prevRemaining,
          delta: typeof prevRemaining === "number" && typeof nextRemaining === "number"
            ? nextRemaining - prevRemaining
            : "n/a",
        });
      }
      tournamentStateRef.current = nextState;
      if (!nextState.config?.practiceOnly) recordRivalHandPlayed(
        getTournamentOpponentProfileIds(nextState, { heroTableOnly: true }),
      );
      const levelChanged =
        typeof previousState?.levelIndex === "number" &&
        previousState.levelIndex !== nextState.levelIndex;
      if (levelChanged) {
        handleVariantRotationTrigger("level");
        if (Number.isFinite(nextState.levelIndex)) {
          setBlindLevelIndex(nextState.levelIndex);
          // The completed hand closes the previous level. The next level has
          // no dealt hand yet; startNextHand advances this display to H1.
          setHandsInLevel(0);
          handsInLevelRef.current = 0;
        }
        const completedLevelNumber = Number(previousState.levelIndex) + 1;
        if (
          !nextState.isFinished &&
          shouldStartTournamentBreak(nextState.config, completedLevelNumber)
        ) {
          updateTournamentBreakState({
            afterLevel: completedLevelNumber,
            durationMinutes: nextState.config.breakDurationMinutes,
            endsAt:
              Date.now() +
              Math.max(1, Number(nextState.config.breakDurationMinutes) || 1) *
                60_000,
          });
        }
      }
      // RC-1 FIX: always sync the ref to tournamentMTT authority
      // regardless of whether level actually changed this call.
      // blindLevelIndexRef.current is used by applyActualBlindDisplayToHud;
      // if stale when levelChanged=false, HUD shows old blinds.
      if (Number.isFinite(nextState.levelIndex)) {
        blindLevelIndexRef.current = nextState.levelIndex;
      }
      const heroPlayer = nextState.players?.[heroTournamentPlayerIdRef.current];
      heroTableIdRef.current = heroPlayer?.tableId ?? null;
      heroTableMetaRef.current = {
        tableId: heroPlayer?.tableId ?? null,
        seatIndex: heroPlayer?.seatIndex ?? null,
      };
      const hudPayload = buildTournamentHudPayload({
        state: nextState,
        heroPlayer,
        heroTableId: heroPlayer?.tableId ?? heroTableIdRef.current ?? null,
        fallbackSeatsPerTable: nextState.config?.seatsPerTable ?? NUM_PLAYERS,
      });
      if (hudPayload) {
        hudPayload.handsPlayedThisLevel = resolveHandsPlayedThisLevel(
          hudPayload.handsPlayedThisLevel,
          handsInLevelRef.current,
        );
        const currentLevelDef = getCurrentLevel(nextState);
        hudPayload.handsThisLevel =
          hudPayload.handsThisLevel ?? currentLevelDef?.handsThisLevel ?? null;
        hudPayload.nextBreakLabel = formatTournamentBreakLabel(
          nextState.config,
          nextState.levelIndex,
        );
        hudPayload.breakState = tournamentBreakStateRef.current;
      }
      const hudLevelIndex = Number.isFinite(nextState.levelIndex)
        ? nextState.levelIndex
        : blindLevelIndexRef.current;
      const displayHudPayload = applyActualBlindDisplayToHud(hudPayload, {
        blindStructure: activeBlindStructure,
        blindLevelIndex: hudLevelIndex,
      });
      const attachedHudPayload = attachVariantLabels(displayHudPayload);
      setTournamentHudState(attachedHudPayload);
      if (nextState.isFinished) {
        retirePersistedTournament();
      } else {
        persistTournamentSnapshot({
          tournamentState: nextState,
          heroPlayerId: heroTournamentPlayerIdRef.current,
          hud: attachedHudPayload,
          variantId: gameVariantRef.current,
        });
      }
      if (hydrate) {
        const hydration = hydrateHeroTableFromTournamentState(nextState);
        if (hydration) {
          const prevTableId = heroRenderTableIdRef.current;
          heroSeatMapRef.current = hydration.seatMapping;
          heroTableIdRef.current = hydration.tableId;
          playersRef.current = hydration.tablePlayers;
          setPlayers(hydration.tablePlayers);
          heroRenderTableIdRef.current = hydration.tableId;
          if (
            prevTableId &&
            hydration.tableId &&
            prevTableId !== hydration.tableId
          ) {
            triggerHeroTableAnimation();
          }
        }
      }
      const publishHeroBustOverlay = (finalState, heroPlayerSnapshot) => {
        if (!finalState || !heroPlayerSnapshot) return;
        const placements = buildTournamentPlacements(finalState);
        const heroPlacement = placements.find(
          (entry) => entry.id === heroPlayerSnapshot.id,
        ) ?? {
          id: heroPlayerSnapshot.id,
          place: heroPlayerSnapshot.finishPlace ?? placements.length + 1,
          name: heroPlayerSnapshot.name ?? heroProfile.name ?? "You",
          stack: heroPlayerSnapshot.stack ?? 0,
          payout: heroPlayerSnapshot.payout ?? 0,
        };
        const inMoneyPlacements = placements.filter(
          (entry) => (entry.payout ?? 0) > 0,
        );
        setHeroBustSummary({
          title: finalState?.config?.name ?? "Tournament Results",
          hero: heroPlacement,
          inMoney: inMoneyPlacements,
        });
        setHeroBustOverlayVisible(true);
        setTournamentOverlayVisible(false);
      };
      const parkHeroBustTable = (heroPlayerSnapshot) => {
        const heroPlayerId =
          heroPlayerSnapshot?.id ?? heroTournamentPlayerIdRef.current;
        const tableFinishedPlayers = (playersRef.current ?? []).map(
          (player) => {
            const isHero =
              player?.tournamentPlayerId === heroPlayerId ||
              player?.id === heroPlayerId;
            return {
              ...player,
              isTurn: false,
              ...(isHero
                ? {
                    stack: 0,
                    folded: true,
                    hasFolded: true,
                    seatOut: true,
                    isBusted: true,
                    lastAction: "Out",
                  }
                : null),
            };
          },
        );
        playersRef.current = tableFinishedPlayers;
        setPlayers(tableFinishedPlayers);
        setTurn(null);
        setPhase("TABLE_FINISHED");
        phaseRef.current = "TABLE_FINISHED";
        setShowNextButton(false);
        setHandResultVisible(false);
        updateShowdownRef.current({
          phase: "TABLE_FINISHED",
          handResultVisible: false,
          showNextButton: false,
        });
        const tableFinishedSnapshot = engineStateRef.current
          ? {
              ...engineStateRef.current,
              phase: "TABLE_FINISHED",
              players: tableFinishedPlayers,
              currentActor: null,
              nextTurn: null,
              turn: null,
              metadata: {
                ...(engineStateRef.current.metadata ?? {}),
                actingPlayerIndex: null,
              },
            }
          : null;
        engineStateRef.current = tableFinishedSnapshot;
        setEngineState(tableFinishedSnapshot);
        setControllerUiSnapshotState(tableFinishedSnapshot);
      };

      if (nextState.isFinished) {
        if (DEBUG_TOURNAMENT) {
          logMTT("PLACEMENT", {
            event: "ui-finish",
            championId: nextState.championId,
          });
        }
        computePayouts(nextState);
        const placements = buildTournamentPlacements(nextState);
        if (nextState.config?.multiGame) recordMultiGameResult(nextState, placements);
        const inMemoryTournamentHands = Array.isArray(
          handHistoryBufferRef.current,
        )
          ? handHistoryBufferRef.current.filter(Boolean)
          : [];
        const tournamentHands = nextState.tournamentRunId
          ? mergeHandHistoryLists(
              inMemoryTournamentHands,
              readPersistedHandHistory({ limit: 2_000 }),
            ).filter(
              (hand) => hand?.tournamentRunId === nextState.tournamentRunId,
            )
          : inMemoryTournamentHands;
        const heroPlayerSnapshot =
          nextState.players?.[heroTournamentPlayerIdRef.current] ?? null;
        if (heroPlayerSnapshot?.finishPlace && !nextState.config?.multiGame && !nextState.config?.practiceOnly) {
          const resultKey = [
            nextState.config?.id ?? "active-mtt",
            heroPlayerSnapshot.id ?? heroTournamentPlayerIdRef.current,
            heroPlayerSnapshot.finishPlace,
            nextState.championId ?? "no-champion",
          ].join(":");
          if (tournamentProgressRecordedRef.current !== resultKey) {
            const tournamentResultCompletedAt = Date.now();
            const tournamentResultVariant =
              nextState.config?.gameVariant ?? "badugi";
            const tournamentResultStageId =
              nextState.config?.stageId ?? "store";
            const tournamentResultPlacement = heroPlayerSnapshot.finishPlace;
            const tournamentResultPrize = Math.max(
              0,
              Number(heroPlayerSnapshot.payout) || 0,
            );
            const tournamentResultId =
              nextState.config?.id ?? nextState.id ?? "active-mtt";
            applyTournamentResult({
              variant: tournamentResultVariant,
              stageId: tournamentResultStageId,
              placement: tournamentResultPlacement,
              prize: tournamentResultPrize,
              reason: "mtt-finished",
              tournamentId: tournamentResultId,
            });
            try {
              recordConsolidatedTournamentResult({
                variant: tournamentResultVariant,
                stageId: tournamentResultStageId,
                finishPlace: tournamentResultPlacement,
                prize: tournamentResultPrize,
                tournamentId: tournamentResultId,
                completedAt: tournamentResultCompletedAt,
                finalTables: tournamentResultPlacement <= 6 ? 1 : 0,
                headsUps: tournamentResultPlacement <= 2 ? 1 : 0,
              });
              detectLegacyProgressDrift();
            } catch (error) {
              console.warn("[TD1][V2_WRITE_FAILED]", error);
            }
            recordRivalTournamentResult(
              getTournamentOpponentProfileIds(nextState),
              nextState.championId === heroTournamentPlayerIdRef.current,
            );
            tournamentProgressRecordedRef.current = resultKey;
          }
        }
        const reviewContract = buildTournamentReviewContract({
          language,
          tournament: {
            ...(nextState.config ?? {}),
            tournamentId: nextState.config?.id ?? nextState.id ?? "active-mtt",
            championId: nextState.championId ?? null,
            heroNet:
              typeof heroPlayerSnapshot?.payout === "number" ||
              typeof nextState.config?.buyIn === "number"
                ? (Number(heroPlayerSnapshot?.payout) || 0) -
                  (Number(nextState.config?.buyIn ?? nextState.config?.entryFee ?? nextState.config?.entry) || 0)
                : null,
          },
          hands: tournamentHands,
          placements,
          heroSeat: 0,
          heroPlayerId: heroTournamentPlayerIdRef.current,
          hasAuth: authIsAuthenticated === true,
        });
        setTournamentPlacements(placements);
        setTournamentTitle(nextState?.config?.name ?? "Tournament Results");
        setTournamentReview(reviewContract);
        setShowNextButton(false);
        setHandResultVisible(false);
        finalizeTournamentReplay(nextState, placements);
        if (!suppressResultOverlay) {
          setTournamentOverlayVisible(true);
        } else {
          setTournamentOverlayVisible(false);
        }
      }

      const heroPlayerSnapshot =
        nextState.players?.[heroTournamentPlayerIdRef.current];
      if (heroBustHandledRef.current && heroPlayerSnapshot?.busted) {
        parkHeroBustTable(heroPlayerSnapshot);
      }
      if (!heroBustHandledRef.current && heroPlayerSnapshot?.busted) {
        heroBustHandledRef.current = true;
        parkHeroBustTable(heroPlayerSnapshot);
        if (DEBUG_TOURNAMENT) {
          logMTT("PLACEMENT", {
            event: "hero-bust-detected",
            playerId: heroPlayerSnapshot.id,
          });
        }
        publishHeroBustOverlay(nextState, heroPlayerSnapshot);
        const forwardPromise =
          fastForwardMTTCompleteRef.current?.({
            suppressResultOverlay: true,
          }) ?? null;
        if (forwardPromise) {
          forwardPromise.then((finalState) => {
            if (!finalState) return;
            publishHeroBustOverlay(finalState, {
              id: heroPlayerSnapshot.id ?? heroTournamentPlayerIdRef.current,
              finishPlace: heroPlayerSnapshot.finishPlace,
              name: heroPlayerSnapshot.name,
              stack: heroPlayerSnapshot.stack,
              payout: heroPlayerSnapshot.payout,
            });
          });
        }
      }
    },
    [
      attachVariantLabels,
      activeBlindStructure,
      handleVariantRotationTrigger,
      hydrateHeroTableFromTournamentState,
      heroProfile,
      setHandResultVisible,
      setPlayers,
      setShowNextButton,
      setTournamentHudState,
      setTournamentOverlayVisible,
      setTournamentPlacements,
      setTournamentReview,
      setTournamentTitle,
      triggerHeroTableAnimation,
      authIsAuthenticated,
      language,
      debugLog,
      persistTournamentSnapshot,
      retirePersistedTournament,
      updateTournamentBreakState,
    ],
  );

  function getTournamentHudSnapshot() {
    const state = tournamentStateRef.current;
    if (!state) return null;
    const heroPlayer = state.players?.[heroTournamentPlayerIdRef.current];
    const tablesActive = Array.isArray(state.tables)
      ? state.tables.filter((table) => table.isActive).length
      : 0;
    const config = state.config ?? {};
    const startingStackValue = Math.max(0, Number(config.startingStack) || 0);
    const totalPlayers = state.totalPlayers ?? 0;
    const playersRemaining = state.playersRemaining ?? 0;
    const totalChips = startingStackValue * Math.max(0, totalPlayers);
    const prizePoolTotal =
      config.multiGame ? 0 : Math.max(0, Number(config.prizePoolTotal) || 0) || totalChips;
    const averageStack =
      playersRemaining > 0
        ? Math.floor(totalChips / playersRemaining)
        : null;
    const levelInfo = getCurrentLevel(state);
    const currentLevelNumber =
      typeof levelInfo?.levelIndex === "number"
        ? levelInfo.levelIndex
        : (state.levelIndex ?? 0) + 1;
    const levelsList = Array.isArray(config.levels) ? config.levels : [];
    let nextLevelInfo = null;
    if (levelsList.length) {
      if (typeof levelInfo?.levelIndex === "number") {
        nextLevelInfo =
          levelsList.find(
            (lvl) => lvl.levelIndex === levelInfo.levelIndex + 1,
          ) ?? null;
      }
      if (!nextLevelInfo) {
        const fallbackIndex =
          typeof currentLevelNumber === "number" ? currentLevelNumber : 0;
        nextLevelInfo =
          levelsList.find((lvl) => lvl.levelIndex === fallbackIndex + 1) ??
          levelsList[fallbackIndex] ??
          null;
      }
    }
    const payoutList = Array.isArray(config.payouts) ? config.payouts : [];
    const rewardMap = new Map(
      (Array.isArray(config.rewards) ? config.rewards : []).map((reward) => [
        reward.place,
        Math.max(0, Number(reward.amount) || 0),
      ]),
    );
    const payoutBreakdown = payoutList.slice(0, 3).map((entry, idx) => {
      const percent = typeof entry.percent === "number" ? entry.percent : null;
      const amount =
        rewardMap.get(entry.place ?? idx + 1) ??
        (percent != null ? Math.floor((percent / 100) * prizePoolTotal) : null);
      return {
        place: entry.place ?? idx + 1,
        percent,
        amount,
      };
    });
    while (payoutBreakdown.length < 3) {
      payoutBreakdown.push({
        place: payoutBreakdown.length + 1,
        percent: null,
        amount: null,
      });
    }
    const baseHud =
      applyActualBlindDisplayToHud(
        buildTournamentHudPayload({
          state,
          heroPlayer,
          heroTableId: heroPlayer?.tableId ?? heroTableIdRef.current ?? null,
          fallbackSeatsPerTable: state.config?.seatsPerTable ?? NUM_PLAYERS,
        }),
        {
          blindStructure: activeBlindStructure,
          blindLevelIndex: blindLevelIndexRef.current,
        },
      ) ?? {};
    const handsProgress = resolveHandsPlayedThisLevel(
      baseHud.handsPlayedThisLevel,
      handsInLevelRef.current,
    );
    return {
      ...baseHud,
      playersRemaining,
      totalPlayers,
      totalEntrants: totalPlayers,
      tablesActive,
      isFinished: Boolean(state.isFinished),
      championId: state.championId ?? null,
      overlayVisible: tournamentOverlayVisible,
      heroTableId: heroPlayer?.tableId ?? null,
      heroSeatIndex:
        typeof heroPlayer?.seatIndex === "number" ? heroPlayer.seatIndex : null,
      heroBusted: Boolean(heroPlayer?.busted),
      heroFinishPlace: heroPlayer?.finishPlace ?? null,
      finishOrderCount: Array.isArray(state.finishOrder)
        ? state.finishOrder.length
        : 0,
      abstractHandCounter: Number(state.abstractHandCounter) || 0,
      levelEvents: (state.events ?? [])
        .filter((event) => event?.type === "LEVEL_ADVANCED")
        .map((event) => ({
          fromLevel: event.fromLevel,
          toLevel: event.toLevel,
          playersRemaining: event.playersRemaining,
        })),
      milestoneEvents: (state.events ?? [])
        .filter((event) =>
          [
            "MONEY_BUBBLE",
            "FINAL_TABLE",
            "TOP_THREE",
            "HEADS_UP",
          ].includes(event?.type),
        )
        .map((event) => event.type),
      currentVariantLabel:
        tournamentHudState?.currentVariantLabel ??
        baseHud.currentVariantLabel ??
        null,
      nextVariantLabel:
        tournamentHudState?.nextVariantLabel ??
        baseHud.nextVariantLabel ??
        null,
      tournamentName: config.name ?? null,
      prizePoolTotal,
      averageStack,
      payoutBreakdown,
      currentLevelNumber: baseHud.currentLevelNumber ?? currentLevelNumber,
      currentBlinds: baseHud.currentBlinds ?? {
        sb: levelInfo?.smallBlind ?? null,
        bb: levelInfo?.bigBlind ?? null,
        ante: levelInfo?.ante ?? null,
      },
      nextLevelBlinds: baseHud.nextLevelBlinds ?? (nextLevelInfo
        ? {
            sb: nextLevelInfo.smallBlind ?? null,
            bb: nextLevelInfo.bigBlind ?? null,
            ante: nextLevelInfo.ante ?? null,
          }
        : null),
      startingStack: startingStackValue,
      handsPlayedThisLevel: handsProgress,
      handsThisLevel: baseHud.handsThisLevel ?? levelInfo?.handsThisLevel ?? null,
      nextBreakLabel: formatTournamentBreakLabel(
        config,
        state.levelIndex ?? blindLevelIndexRef.current,
      ),
      breakState: tournamentBreakStateRef.current,
    };
  }
  const getTournamentHudSnapshotRef = useRef(() => null);
  getTournamentHudSnapshotRef.current = getTournamentHudSnapshot;

  function handleSeatTypeChange(index, nextType) {
    if (index === 0) return; // Seat 0 must remain the human hero.
    setSeatConfig((prev) => {
      if (!Array.isArray(prev) || prev[index] === nextType) return prev;
      const updated = [...prev];
      updated[index] = nextType;
      seatConfigRef.current = updated;
      return updated;
    });
  }

  function rotateSeatConfigOnce(direction = 1) {
    setSeatConfig((prev) => {
      const rotated = rotateSeatBlueprint(prev, direction);
      seatConfigRef.current = rotated;
      return rotated;
    });
  }

  function consumeSeatConfigForHand(shouldRotate) {
    const blueprint = seatConfigRef.current;
    if (!shouldRotate) return [...blueprint];
    const rotated = rotateSeatBlueprint(blueprint, 1);
    seatConfigRef.current = rotated;
    setSeatConfig(rotated);
    return rotated;
  }

  function handleStartingStackChange(value) {
    const parsed = Number(value);
    if (Number.isNaN(parsed)) return;
    const normalized = Math.max(0, Math.floor(parsed));
    setStartingStack(normalized);
  }

  function resetSeatConfigToDefault() {
    const reset = [...DEFAULT_SEAT_TYPES];
    seatConfigRef.current = reset;
    setSeatConfig(reset);
  }

  const fallbackTotalPot = useMemo(() => {
    const settled = potsSrc.reduce((acc, p) => acc + (p.amount || 0), 0);
    const onStreet = playersSrc.reduce(
      (acc, p) => acc + (p.betThisRound || 0),
      0,
    );
    return settled + onStreet;
  }, [potsSrc, playersSrc]);
  const totalPotForDisplay =
    adapterViewProps?.potView?.total ??
    (Number.isFinite(controllerSnapshot?.pot) ? controllerSnapshot.pot : fallbackTotalPot);

  const totalPotRef = useRef(0);
  useEffect(() => {
    totalPotRef.current = totalPotForDisplay;
  }, [totalPotForDisplay]);

  function applyHeroTournamentHandCompletion(playersSnapshot) {
    // Public-menu tournament entry changes mode in the same render cycle that
    // creates the first table controller. Controller callbacks may therefore
    // retain the previous cash-mode render value; the ref is the authoritative
    // live mode for every subsequent hand completion.
    if (modeRef.current !== "tournament-mtt" || !tournamentStateRef.current) return null;
    const completedHandId = handIdRef.current;
    if (
      completedHandId &&
      tournamentCompletedHandIdRef.current === completedHandId
    ) {
      return tournamentStateRef.current;
    }
    const tournamentSummary =
      buildTournamentHandSummaryFromPlayers(playersSnapshot);
    if (!tournamentSummary) return null;
    // Mark before updating React/tournament state. Both the controller and the
    // legacy showdown callback can report the same physical hand in one tick.
    // Advancing blinds/eliminations twice is never valid.
    tournamentCompletedHandIdRef.current = completedHandId;
    const tableId = heroTableIdRef.current ?? heroTableMetaRef.current.tableId;
    recordHeroHandForReplay(tableId, tournamentSummary);
    let nextState = onTableHandCompleted(
      tournamentStateRef.current,
      tableId,
      tournamentSummary,
    );
    if (!nextState.isFinished) {
      nextState = simulateBackgroundTables(nextState, tableId, {
        maxHandsPerTable: 1,
        onHandSimulated: recordCpuHandForReplay,
      });
    }
    applyTournamentStateUpdate(nextState);
    return nextState;
  }

  function goShowdownNow(playersSnap, options = {}) {
    if (modeRef.current === "tournament-mtt" && tournamentStateRef.current?.isFinished) return;
    debugLog("[SHOWDOWN] goShowdownNow (All-in shortcut) called");
    if (tableMetadataRef.current?.endTimestamp) {
      return;
    }
    const forceShowdown = options.force === true;
    const bypassEngine = options.bypassEngine === true;

    const active = playersSnap.filter((p) => !isFoldedOrOut(p));
    if (active.length === 0) return;
    if (!forceShowdown && active.length > 1 && drawRound < MAX_DRAWS) {
      debugLog(
        "[SHOWDOWN] skipping early showdown because multiple players remain",
      );
      return;
    }

    if (
      !bypassEngine &&
      engine &&
      handleEngineShowdown(drawRound, {
        playersOverride: Array.isArray(playersSnap) ? playersSnap : null,
        potsOverride: Array.isArray(pots) ? pots : null,
      })
    ) {
      return;
    }

    const { pots: settledPots, clearedPlayers } = settleStreetToPots(
      playersSnap,
      pots,
    );
    const workingPlayers =
      Array.isArray(clearedPlayers) && clearedPlayers.length
        ? clearedPlayers
        : playersSnap.map(clonePlayerState).filter(Boolean);
    const activeSeats = workingPlayers
      .map((p, seatIdx) => (!isFoldedOrOut(p) ? seatIdx : null))
      .filter((seatIdx) => seatIdx !== null);
    const allPots =
      settledPots && settledPots.length > 0
        ? settledPots
        : [
            {
              amount: 0,
              eligible: activeSeats,
            },
          ];

    console.log("[SHOWDOWN] === RESULTS (BADUGI) ===");
    const newStacks = workingPlayers.map((p) => p.stack);
    const showdownSummary = [];
    const evaluateHandSafely = (hand = []) => {
      try {
        return evaluateBadugi(hand);
      } catch (error) {
        console.warn("[SHOWDOWN] hand evaluation fallback", {
          variant: gameVariantRef.current,
          error: error?.message ?? String(error),
        });
        return null;
      }
    };
    const resolveWinnersSafely = (eligiblePlayers = []) => {
      try {
        const winners = getWinnersByBadugi(eligiblePlayers);
        if (Array.isArray(winners) && winners.length > 0) {
          return winners;
        }
      } catch (error) {
        console.warn("[SHOWDOWN] winner resolution fallback", {
          variant: gameVariantRef.current,
          error: error?.message ?? String(error),
        });
      }
      return eligiblePlayers.length > 0 ? [eligiblePlayers[0]] : [];
    };

    allPots.forEach((pot, potIdx) => {
      const eligiblePlayers = pot.eligible
        .map((i) => ({
          seat: i,
          name: workingPlayers[i]?.name,
          hand: workingPlayers[i]?.hand,
        }))
        .filter(
          (p) =>
            !isFoldedOrOut(workingPlayers[p.seat]) &&
            workingPlayers[p.seat]?.isActiveInGame !== false,
        );

      if (eligiblePlayers.length === 0) {
        showdownSummary.push({
          potIndex: potIdx,
          potAmount: pot.amount ?? 0,
          payouts: [],
        });
        return;
      }

      const winners = resolveWinnersSafely(eligiblePlayers);
      const evaluationBySeat = new Map(
        winners.map((entry) => [
          typeof entry.seat === "number" ? entry.seat : entry.seatIndex,
          entry,
        ]),
      );
      const share = Math.floor(pot.amount / winners.length);
      let remainder = pot.amount % winners.length;
      const payouts = [];

      for (const w of winners) {
        const idx = w.seat ?? playersSnap.findIndex((p) => p.name === w.name);
        if (idx >= 0) {
          const stackBefore = newStacks[idx];
          let payout = share;
          if (remainder > 0) {
            payout += 1;
            remainder -= 1;
          }
          newStacks[idx] += payout;
          payouts.push({
            seat: idx,
            name: workingPlayers[idx]?.name ?? w.name,
            payout,
            stackBefore,
            stackAfter: newStacks[idx],
            hand: workingPlayers[idx]?.hand ?? [],
            evaluation:
              evaluationBySeat.get(idx)?.evaluation ??
              evaluateHandSafely(workingPlayers[idx]?.hand ?? []),
          });
          recordActionToLog({
            phase: "SHOWDOWN",
            round: drawRound + 1,
            seat: idx,
            seatName: workingPlayers[idx]?.name ?? w.name,
            playerState: {
              ...workingPlayers[idx],
              stack: newStacks[idx],
              betThisRound: 0,
            },
            type: `Collect ${payout}`,
            stackBefore,
            stackAfter: newStacks[idx],
            betBefore: workingPlayers[idx]?.betThisRound ?? 0,
            betAfter: 0,
            potAfter: 0,
            metadata: {
              potIndex: potIdx,
              potAmount: pot.amount,
              payout,
              winners: winners.map((win) => win.name),
            },
          });
        }
      }

      console.log(
        `[SHOWDOWN] Pot#${potIdx}: ${pot.amount} -> ${winners
          .map((w) => w.name)
          .join(", ")}`,
      );

      showdownSummary.push({
        potIndex: potIdx,
        potAmount: pot.amount ?? 0,
        payouts: payouts.map((entry) => ({ ...entry })),
        eligible: Array.isArray(pot.eligible) ? [...pot.eligible] : [],
      });
    });

    const totalPotAmount = allPots.reduce(
      (sum, pot) => sum + (pot.amount || 0),
      0,
    );
    if (debugMode) {
      console.log("[CHECK][SHOWDOWN_BALANCE]", {
        stacksAtStartOfHand: handStartStacksRef.current,
        stacksBeforeShowdown: workingPlayers.map((p) => p.stack),
        newStacksAfterShowdown: newStacks,
        potList: allPots,
        totalPot: totalPotAmount,
      });
    }

    const updated = markCashCpuBustsForShowdown(
      workingPlayers.map((p, i) => ({
        ...p,
        stack: newStacks[i],
        showHand: true,
        result: p.folded ? "FOLD" : "SHOW",
        isBusted: newStacks[i] <= 0,
      })),
    );

    console.log(
      "[SHOWDOWN] DETAILS ->",
      updated.map((player, seat) => ({
        seat,
        name: player.name,
        hand: Array.isArray(player.hand) ? player.hand.join(" ") : "",
        result: player.result,
        stack: player.stack,
        isBusted: player.isBusted,
      })),
    );
    const potSnapshot = showdownSummary.map((pot, potIdx) => ({
      potIndex: pot.potIndex ?? potIdx,
      amount: pot.potAmount ?? 0,
      eligible: Array.isArray(pot.eligible) ? [...pot.eligible] : [],
      winners: (pot.payouts ?? []).map((entry) => ({
        seat: entry.seat ?? entry.seatIndex,
        name: entry.name,
        payout: entry.payout,
        hand: Array.isArray(entry.hand) ? entry.hand.join(" ") : "",
        evaluation: entry.evaluation,
        activeCards: entry.evaluation?.activeCards ?? [],
        deadCards: entry.evaluation?.deadCards ?? [],
      })),
    }));
    console.log("[SHOWDOWN] POT SUMMARY ->", potSnapshot);
    lastPotSummaryRef.current = potSnapshot.map((entry) => ({
      potIndex: entry.potIndex,
      amount: entry.amount,
      eligible: [...entry.eligible],
      winners: entry.winners.map((winner) => ({ ...winner })),
    }));

    setPots([]);
    setPlayers(updated);
    setPhase("SHOWDOWN");
    finishHand({
      playersSnapshot: updated,
      summary: showdownSummary,
      totalPot: totalPotAmount,
    });

    const totalPot = totalPotAmount;
    if (!handSavedRef.current) {
      trySaveHandOnce({
        playersSnap: updated,
        dealerIdx,
        pots: allPots,
        potOverride: totalPot,
      });
    }

    console.log("[SHOWDOWN] === STACKS AFTER ===");
    updated.forEach((p) => {
      if (p.folded) return;
      const ev = evaluateHandSafely(p.hand);
      const rankLabel = ev?.rankType ?? "UNKNOWN";
      const rankValues =
        ev?.ranks && ev.ranks.length > 0 ? ev.ranks.join("-") : "-";
      console.log(
        `Seat ${p.name}: ${(p.hand ?? []).join(" ")} | type=${rankLabel} ranks=${rankValues}`,
      );
    });
    applyHeroTournamentHandCompletion(updated);
    triggerRotationAndRefreshHud("hand");
    console.log("[SHOWDOWN] Waiting for Next Hand button...");
  }
  goShowdownNowRef.current = goShowdownNow;

  const checkIfOneLeftThenEnd = useCallback(
    (snapOpt) => {
      const base =
        Array.isArray(snapOpt) && snapOpt.length > 0
          ? snapOpt
          : (playersRef.current ?? players);
      if (hasSingleShowdownContender(base)) {
        const showdownSnap = base.map(clonePlayerState).filter(Boolean);
        // A fold-to-one result has no showdown decision left for the engine.
        // Resolve it directly so a stale variant engine cannot re-award the pot.
        goShowdownNowRef.current(showdownSnap, {
          force: true,
          bypassEngine: true,
        });
        return true;
      }
      return false;
    },
    [players],
  );

  const dealingRef = useRef(false);
  const pendingNextHandRetryRef = useRef(null);
  const startNextHandRef = useRef(() => {});

  const resetTournamentState = useCallback(() => {
    tournamentStateRef.current = null;
    heroSeatMapRef.current = [];
    heroTableIdRef.current = null;
    heroTableMetaRef.current = { tableId: null, seatIndex: null };
    heroTournamentPlayerIdRef.current = HERO_TOURNAMENT_PLAYER_ID;
    heroRenderTableIdRef.current = null;
    heroBustHandledRef.current = false;
    tournamentProgressRecordedRef.current = null;
    setTournamentHudState(null);
    setTournamentBlindStructure(
      getBlindStructureForTournamentConfig(DEFAULT_STORE_TOURNAMENT_CONFIG),
    );
    setTournamentPlacements([]);
    setTournamentReview(null);
    updateTournamentBreakState(null);
    setTournamentOverlayVisible(false);
    setHeroBustSummary(null);
    setHeroBustOverlayVisible(false);
    setHeroTableAnimating(false);
    resetTournamentReplay();
    initializeVariantRotation({
      rotation: [gameVariantRef.current ?? DEFAULT_GAME_VARIANT],
      policy: "fixed",
      initialVariant: gameVariantRef.current ?? DEFAULT_GAME_VARIANT,
    });
  }, [initializeVariantRotation, updateTournamentBreakState]);

  const startTournamentMTT = useCallback(
    (configOverride = DEFAULT_STORE_TOURNAMENT_CONFIG) => {
      const baseConfig = {
        ...DEFAULT_STORE_TOURNAMENT_CONFIG,
        ...configOverride,
      };
      const overridesCapacity =
        Object.prototype.hasOwnProperty.call(configOverride, "tables") ||
        Object.prototype.hasOwnProperty.call(configOverride, "seatsPerTable");
      const overridesTotalPlayers = Object.prototype.hasOwnProperty.call(
        configOverride,
        "totalPlayers",
      );
      if (overridesCapacity && !overridesTotalPlayers) {
        baseConfig.totalPlayers =
          Math.max(1, Number(baseConfig.tables) || 1) *
          Math.max(1, Number(baseConfig.seatsPerTable) || NUM_PLAYERS);
      }
      const activeTournamentSession = loadActiveTournamentSession();
      const stageId = resolveTournamentStageId({
        config: baseConfig,
        tournamentSession: activeTournamentSession ?? tournamentSession,
      });
      const resolvedTournamentTier = resolveAiTierForGameContext({
        mode: "tournament-mtt",
        config: { ...baseConfig, stageId },
        tournamentSession: activeTournamentSession ?? tournamentSession,
      });
      const config = {
        ...baseConfig,
        stageId,
        aiTierId: resolvedTournamentTier?.id,
      };
      setTournamentStageTierConfig(resolvedTournamentTier);
      const normalizedRotation =
        Array.isArray(config.gameRotation) && config.gameRotation.length
          ? config.gameRotation.map((variant) =>
              normalizeAppVariantId(variant, DEFAULT_GAME_VARIANT),
            )
          : [
              normalizeAppVariantId(
                config.gameVariant ?? DEFAULT_GAME_VARIANT,
                DEFAULT_GAME_VARIANT,
              ),
            ];
      const initialTournamentVariant = normalizeAppVariantId(
        config.gameVariant ?? normalizedRotation[0] ?? DEFAULT_GAME_VARIANT,
        DEFAULT_GAME_VARIANT,
      );
      resetTableStateToSafeDefaults({
        reason: "start-tournament-hard-reset",
        preserveHandCount: false,
        destroyControllers: true,
      });
      gameVariantRef.current = initialTournamentVariant;
      setGameVariant(initialTournamentVariant);
      resetTournamentState();
      const initialBlindStructure = getBlindStructureForTournamentConfig(config);
      setTournamentBlindStructure(initialBlindStructure);
      initTournamentReplay(config);
      const entrants = buildTournamentEntrants(config);
      recordRivalTournamentMet(
        entrants
          .map((entrant) => entrant.opponentProfileId)
          .filter(Boolean),
      );
      const tournamentState = createMTTTournamentState(config, entrants);
      tournamentStateRef.current = tournamentState;
      heroTournamentPlayerIdRef.current =
        entrants[0]?.id ?? HERO_TOURNAMENT_PLAYER_ID;
      const hydration = hydrateHeroTableFromTournamentState(tournamentState);
      if (hydration) {
        const sanitizedTablePlayers = sanitizePlayerSnapshotForVariant(
          hydration.tablePlayers,
          initialTournamentVariant,
        );
        heroSeatMapRef.current = hydration.seatMapping;
        heroTableIdRef.current = hydration.tableId;
        playersRef.current = sanitizedTablePlayers;
        setPlayers(sanitizedTablePlayers);
        heroRenderTableIdRef.current = hydration.tableId;
      }
      const heroPlayer =
        tournamentState.players?.[heroTournamentPlayerIdRef.current];
      heroTableIdRef.current = heroPlayer?.tableId ?? null;
      heroTableMetaRef.current = {
        tableId: heroPlayer?.tableId ?? null,
        seatIndex: heroPlayer?.seatIndex ?? null,
      };
      const hudPayload = buildTournamentHudPayload({
        state: tournamentState,
        heroPlayer,
        heroTableId: heroPlayer?.tableId ?? heroTableIdRef.current ?? null,
        fallbackSeatsPerTable:
          tournamentState.config?.seatsPerTable ?? NUM_PLAYERS,
      });
      if (hudPayload) {
        hudPayload.handsPlayedThisLevel = resolveHandsPlayedThisLevel(
          hudPayload.handsPlayedThisLevel,
          handsInLevelRef.current,
        );
        const currentLevelDef = getCurrentLevel(tournamentState);
        hudPayload.handsThisLevel =
          hudPayload.handsThisLevel ?? currentLevelDef?.handsThisLevel ?? null;
        hudPayload.nextBreakLabel = formatTournamentBreakLabel(config, 0);
        hudPayload.breakState = null;
      }
      initializeVariantRotation({
        rotation: normalizedRotation,
        policy: config.rotationPolicy ?? "fixed",
        initialVariant: initialTournamentVariant,
      });
      const displayHudPayload = applyActualBlindDisplayToHud(hudPayload, {
        blindStructure: initialBlindStructure,
        blindLevelIndex: 0,
      });
      const attachedInitialHudPayload = attachVariantLabels(displayHudPayload);
      setTournamentHudState(attachedInitialHudPayload);
      persistTournamentSnapshot({
        tournamentState,
        heroPlayerId: heroTournamentPlayerIdRef.current,
        hud: attachedInitialHudPayload,
        variantId: initialTournamentVariant,
      });
      setTournamentTitle(config?.name ?? "Tournament Results");
      handStartingStacksRef.current = {};
      modeRef.current = "tournament-mtt";
      setMode("tournament-mtt");
      setStartingStack(config.startingStack);
      startingStackRef.current = config.startingStack;
      setShowNextButton(false);
      setHandResultVisible(false);
      setPhase("BET");
      setDrawRoundValue(0);
      setBetRoundValue(0);
      setHandsInLevel(0);
      handsInLevelRef.current = 0;
      setBlindLevelIndex(0);
      blindLevelIndexRef.current = 0;
      resetSeatConfigToDefault();
      resetHandHistoryRecord();
      handHistoryBufferRef.current = [];
      handHistoryRef.current = null;
      currentHandHistoryRef.current = null;
      handSavedRef.current = false;
      resetInitialButtonState();
      const deckManager = getDeckManager();
      deckManager?.reset();
      const initialTournamentPlayers = hydration
        ? sanitizePlayerSnapshotForVariant(
            hydration.tablePlayers,
            initialTournamentVariant,
          )
        : null;
      // Entering from the public menu starts from a cash-mode render. Let the
      // tournament mode/reset commit before constructing the first controller;
      // otherwise that controller retains cash-mode completion callbacks and
      // only the first hand advances the MTT blind counter.
      window.setTimeout(() => {
        // Profile/HUD updates replace the immutable state before this callback.
        // Only a different tournament run (or leaving it) cancels the deal.
        if (tournamentStateRef.current?.tournamentRunId !== tournamentState.tournamentRunId) return;
        startNextHandRef.current({
          dealerOverride: 0,
          ...(initialTournamentPlayers
            ? { prevPlayers: initialTournamentPlayers }
            : {}),
        });
      }, 0);
    },
    // dealNewHand is a stable function declaration; no need to include in deps.
    [
      attachVariantLabels,
      buildTournamentEntrants,
      getDeckManager,
      hydrateHeroTableFromTournamentState,
      initializeVariantRotation,
      persistTournamentSnapshot,
      resetInitialButtonState,
      resetTournamentState,
      resetTableStateToSafeDefaults,
      sanitizePlayerSnapshotForVariant,
      setBetRoundValue,
      setDrawRoundValue,
      tournamentSession,
    ],
  );

  const resumeTournamentMTT = useCallback(
    (snapshotOverride = null) => {
      const snapshot = snapshotOverride ?? loadActiveMTTSnapshot();
      if (!isResumeableMTTSnapshot(snapshot)) return false;
      const restoredState = {
        ...(snapshot.tournamentState ?? {}),
        config: snapshot.config ?? snapshot.tournamentState?.config ?? {},
      };
      const config = restoredState.config;
      const restoredVariant = normalizeAppVariantId(
        snapshot.variantId ?? config.gameVariant ?? DEFAULT_GAME_VARIANT,
        DEFAULT_GAME_VARIANT,
      );
      const restoredRotation =
        Array.isArray(config.gameRotation) && config.gameRotation.length
          ? config.gameRotation.map((variant) =>
              normalizeAppVariantId(variant, DEFAULT_GAME_VARIANT),
            )
          : [restoredVariant];
      const resolvedTournamentTier = resolveAiTierForGameContext({
        mode: "tournament-mtt",
        config,
        tournamentSession,
      });

      resetTableStateToSafeDefaults({
        reason: "resume-tournament-hard-reset",
        preserveHandCount: false,
        destroyControllers: true,
      });
      gameVariantRef.current = restoredVariant;
      setGameVariant(restoredVariant);
      resetTournamentState();
      const restoredBreakState = snapshot.hud?.breakState;
      updateTournamentBreakState(
        restoredBreakState && Number(restoredBreakState.endsAt) > Date.now()
          ? restoredBreakState
          : null,
      );
      setTournamentStageTierConfig(resolvedTournamentTier);
      initializeVariantRotation({
        rotation: restoredRotation,
        policy: config.rotationPolicy ?? "fixed",
        initialVariant: restoredVariant,
      });

      tournamentStateRef.current = restoredState;
      heroTournamentPlayerIdRef.current =
        snapshot.hero?.playerId ?? HERO_TOURNAMENT_PLAYER_ID;
      const restoredTournamentHands = restoredState.tournamentRunId
        ? readPersistedHandHistory({ limit: 2_000 }).filter(
            (hand) =>
              hand?.historySource === "tournament" &&
              hand?.tournamentRunId === restoredState.tournamentRunId,
          )
        : [];
      handHistoryBufferRef.current = restoredTournamentHands;
      handCountRef.current = restoredTournamentHands.length;
      const blindStructure = getBlindStructureForTournamentConfig(config);
      setTournamentBlindStructure(blindStructure);
      initTournamentReplay(config);
      const hydration = hydrateHeroTableFromTournamentState(restoredState);
      if (hydration) {
        const sanitizedTablePlayers = sanitizePlayerSnapshotForVariant(
          hydration.tablePlayers,
          restoredVariant,
        );
        heroSeatMapRef.current = hydration.seatMapping;
        heroTableIdRef.current = hydration.tableId;
        playersRef.current = sanitizedTablePlayers;
        setPlayers(sanitizedTablePlayers);
        heroRenderTableIdRef.current = hydration.tableId;
      }

      const heroPlayer =
        restoredState.players?.[heroTournamentPlayerIdRef.current] ?? null;
      heroTableIdRef.current = heroPlayer?.tableId ?? null;
      heroTableMetaRef.current = {
        tableId: heroPlayer?.tableId ?? null,
        seatIndex: heroPlayer?.seatIndex ?? null,
      };
      const restoredHands =
        Number(snapshot.hud?.handsPlayedThisLevel) ||
        Number(
          restoredState.tables?.find(
            (table) => table.tableId === heroPlayer?.tableId,
          )?.handsPlayedAtThisLevel,
        ) ||
        0;
      handsInLevelRef.current = restoredHands;
      setHandsInLevel(restoredHands);
      const restoredLevelIndex = Number.isFinite(Number(restoredState.levelIndex))
        ? Number(restoredState.levelIndex)
        : 0;
      blindLevelIndexRef.current = restoredLevelIndex;
      setBlindLevelIndex(restoredLevelIndex);
      const hudPayload = buildTournamentHudPayload({
        state: restoredState,
        heroPlayer,
        heroTableId: heroPlayer?.tableId ?? heroTableIdRef.current ?? null,
        fallbackSeatsPerTable: restoredState.config?.seatsPerTable ?? NUM_PLAYERS,
      });
      if (hudPayload) {
        hudPayload.handsPlayedThisLevel = resolveHandsPlayedThisLevel(
          hudPayload.handsPlayedThisLevel,
          handsInLevelRef.current,
        );
        const currentLevelDef = getCurrentLevel(restoredState);
        hudPayload.handsThisLevel =
          hudPayload.handsThisLevel ?? currentLevelDef?.handsThisLevel ?? null;
        hudPayload.nextBreakLabel = formatTournamentBreakLabel(
          config,
          restoredLevelIndex,
        );
        hudPayload.breakState = tournamentBreakStateRef.current;
      }
      const displayHudPayload = applyActualBlindDisplayToHud(hudPayload, {
        blindStructure,
        blindLevelIndex: restoredLevelIndex,
      });
      setTournamentHudState(attachVariantLabels(displayHudPayload));
      setTournamentTitle(config?.name ?? "Tournament Results");
      setStartingStack(config.startingStack ?? DEFAULT_STARTING_STACK);
      startingStackRef.current = config.startingStack ?? DEFAULT_STARTING_STACK;
      setTournamentPlacements(restoredState.placements ?? []);
      setTournamentReview(null);
      setTournamentOverlayVisible(false);
      setHeroBustSummary(null);
      setHeroBustOverlayVisible(false);
      setHandResultVisible(false);
      setHandResultSummary(null);
      setShowNextButton(true);
      setPhase("WAITING_NEXT_HAND");
      phaseRef.current = "WAITING_NEXT_HAND";
      setDrawRoundValue(0);
      setBetRoundValue(0);
      setMode("tournament-mtt");
      modeRef.current = "tournament-mtt";
      setCurrentScreen("gameTournament");
      return true;
    },
    [
      attachVariantLabels,
      hydrateHeroTableFromTournamentState,
      initializeVariantRotation,
      resetTableStateToSafeDefaults,
      resetTournamentState,
      sanitizePlayerSnapshotForVariant,
      setBetRoundValue,
      setDrawRoundValue,
      setHandResultVisible,
      setPlayers,
      setShowNextButton,
      tournamentSession,
      updateTournamentBreakState,
    ],
  );

  const handleTournamentBackToMenu = useCallback(() => {
    const returnToMulti = Boolean(tournamentStateRef.current?.config?.multiGame);
    resetTableStateToSafeDefaults({
      reason: "tournament-back-to-menu",
      preserveHandCount: false,
      destroyControllers: true,
    });
    resetTournamentState();
    modeRef.current = "cash";
    setMode("cash");
    setCurrentScreen("menu");
    navigate(returnToMulti ? '/multigame' : '/');
  }, [
    navigate,
    resetTableStateToSafeDefaults,
    resetTournamentState,
    setCurrentScreen,
  ]);

  const handleStartTournamentFromHub = useCallback(
    (config, stage) => {
      if (!config || !stage?.id) return false;
      const entry = config.practiceOnly ? { ok: true, entryFee: 0 } : deductConsolidatedEntryFee(stage.id);
      if (!entry.ok) {
        setCurrentScreen("tournamentHub");
        return false;
      }
      const entryFee = entry.entryFee;
      try {
        startTournamentMTT({
          ...config,
          entryFee,
          buyIn: entryFee,
        });
        // Starting a paid tournament persists progress and an active snapshot.
        // Keep navigation as the final state transition so those synchronous
        // persistence updates cannot leave the newly-created event in the Hub.
        setCurrentScreen("gameTournament");
        return true;
      } catch (error) {
        if (entryFee > 0) {
          const latest = loadConsolidatedProgress();
          saveConsolidatedProgress({
            ...latest,
            tournament: {
              ...latest.tournament,
              bankroll: latest.tournament.bankroll + entryFee,
            },
          });
        }
        throw error;
      }
    },
    [setCurrentScreen, startTournamentMTT],
  );

  const handleEnterNewTournament = useCallback(() => {
    const completedTournament = tournamentStateRef.current;
    if (completedTournament?.config?.multiGame) { navigate('/multigame'); return true; }
    if (!completedTournament?.isFinished || !completedTournament?.championId) {
      console.warn(
        "[MTT] new tournament blocked until the active tournament is complete",
      );
      return false;
    }
    const config =
      completedTournament.config ?? DEFAULT_STORE_TOURNAMENT_CONFIG;
    const stage = getStageById(config.stageId ?? "store");
    return handleStartTournamentFromHub(config, stage);
  }, [handleStartTournamentFromHub, navigate]);

  useEffect(() => {
    if (guestTrial || (!location?.state?.startTournamentMTT && !location?.state?.resumeTournamentMTT)) return;
    if (autoModeInitRef.current) return;
    autoModeInitRef.current = true;
    ensureURLModeParam("store_tournament");
    if (location.state.resumeTournamentMTT) {
      resumeTournamentMTT();
    } else {
      const requestedStageId =
        location.state.stageId ??
        new URLSearchParams(location.search).get("stage") ??
        "store";
      const config =
        buildTournamentConfigFromStage(requestedStageId) ??
        DEFAULT_STORE_TOURNAMENT_CONFIG;
      handleStartTournamentFromHub(location.state?.customStructure ? applyCustomStructure(config, location.state.customStructure) : config, getStageById(requestedStageId));
    }
    const nextState = { ...location.state };
    delete nextState.startTournamentMTT;
    delete nextState.resumeTournamentMTT;
    delete nextState.stageId;
    delete nextState.tournamentConfigId;
    delete nextState.customStructure;
    navigate(location.pathname, { replace: true, state: nextState });
  }, [
    ensureURLModeParam,
    guestTrial,
    handleStartTournamentFromHub,
    location,
    navigate,
    resumeTournamentMTT,
    setCurrentScreen,
  ]);

  useEffect(() => {
    if (autoModeInitRef.current) return;
    if (initialModeRef.current === "tournament-mtt") {
      autoModeInitRef.current = true;
      debugLogRef.current("[MODE]", {
        source: "url-param",
        requestedMode: "tournament-mtt",
      });
      const requestedStageId =
        new URLSearchParams(location.search).get("stage") ?? "store";
      const shouldResume =
        new URLSearchParams(location.search).get("resume") === "1";
      if (shouldResume && resumeTournamentMTT()) {
        return;
      }
      const config =
        buildTournamentConfigFromStage(requestedStageId) ??
        DEFAULT_STORE_TOURNAMENT_CONFIG;
      handleStartTournamentFromHub(location.state?.customStructure ? applyCustomStructure(config, location.state.customStructure) : config, getStageById(requestedStageId));
    }
  }, [handleStartTournamentFromHub, location.search, location.state?.customStructure, resumeTournamentMTT]);

  const handleEnterFromTitle = () => {
    setCurrentScreen("menu");
  };

  const handleBackToMenu = () => {
    setGameUtilityModal(null);
    setCurrentScreen("menu");
  };

  const handleCashOut = useCallback(() => {
    if (mode !== "cash") return;
    const hero = playersRef.current?.[0] ?? players?.[0] ?? null;
    const buyIn =
      Number(
        startingStackRef.current ?? startingStack ?? DEFAULT_STARTING_STACK,
      ) || DEFAULT_STARTING_STACK;
    const stack = Number(hero?.stack ?? 0) || 0;
    setCashOutSummary({
      variantName:
        GAME_VARIANTS[gameVariantRef.current]?.label ??
        GAME_VARIANTS[gameVariant]?.label ??
        "Cash Game",
      buyIn,
      stack,
      net: stack - buyIn,
      hands: handCountRef.current,
    });
  }, [gameVariant, mode, players, startingStack]);

  const handleCloseCashOut = useCallback(() => {
    setCashOutSummary(null);
  }, []);

  const handleCashOutBackToMenu = () => {
    dealerChoiceActiveRef.current = false;
    setDealerChoiceModeActive(false);
    cashMixActiveRef.current = false;
    mixedGameRef.current?.deactivateMixedGame();
    setCashOutSummary(null);
    resetTableStateToSafeDefaults({
      reason: "cash-out-back-to-menu",
      preserveHandCount: false,
      destroyControllers: true,
    });
    handleBackToMenu();
  };

  const handleOpenGameSelector = () => {
    setCurrentScreen("gameSelector");
  };

  const handleOpenGameUtilityModal = useCallback((modalName) => {
    setGameUtilityModal(modalName);
  }, []);

  const handleCloseGameUtilityModal = useCallback(() => {
    setGameUtilityModal(null);
  }, []);

  const handleSelectSettings = () => {
    setCurrentScreen("settings");
  };

  const handleSelectRing = (
    variantId = gameVariantRef.current ?? DEFAULT_GAME_VARIANT,
    { keepMixed = false, cashTierId = null } = {},
  ) => {
    if (!keepMixed) {
      dealerChoiceActiveRef.current = false;
      setDealerChoiceModeActive(false);
      cashMixActiveRef.current = false;
      mixedGameRef.current?.deactivateMixedGame();
    }
    const normalizedVariant = normalizeAppVariantId(
      variantId,
      DEFAULT_GAME_VARIANT,
    );
    setCashTierChoice(normalizedVariant === APP_VARIANT_IDS.BADUGI
      ? (["beginner", "standard", "pro"].includes(cashTierId) ? cashTierId : "standard")
      : null);
    const gate = canLaunchVariant(normalizedVariant);
    if (!gate.canLaunch) {
      console.warn("[VARIANT_GATE] launch blocked", {
        variant: normalizedVariant,
        availability: gate.availability,
        reason: gate.reason,
      });
      setCurrentScreen("gameSelector");
      return;
    }
    if (normalizedVariant !== gameVariantRef.current) {
      resetTableStateToSafeDefaults({
        reason: "variant-switch-before-ring-start",
        preserveHandCount: false,
        destroyControllers: true,
      });
      gameVariantRef.current = normalizedVariant;
      setGameVariant(normalizedVariant);
    }
    if ([APP_VARIANT_IDS.CHINESE_POKER, APP_VARIANT_IDS.OFC].includes(normalizedVariant)) {
      modeRef.current = "cash";
      setMode("cash");
      setCurrentScreen(normalizedVariant === APP_VARIANT_IDS.OFC ? 'openFaceChinese' : 'chinesePoker');
      return;
    }
    initializeVariantRotation({ rotation: [normalizedVariant], policy: "fixed", initialVariant: normalizedVariant });
    resetInitialButtonState();
    modeRef.current = "cash";
    setMode("cash");
    pendingRingStartRef.current = true;
    // Cash-out → New Table can keep both the screen and variant unchanged.
    setRingStartRequest(request => request + 1);
    resetTableStateToSafeDefaults({
      reason: "menu-ring-start",
      preserveHandCount: false,
      destroyControllers: true,
      navigateTo: "gameRing",
    });
  };

  const handleCashOutNewSession = () => {
    setCashOutSummary(null);
    handleSelectRing(gameVariantRef.current ?? DEFAULT_GAME_VARIANT);
  };

  const handleSelectTournament = (configOverride = null) => {
    cashMixActiveRef.current = false;
    mixedGameRef.current?.deactivateMixedGame();
    if (!configOverride) {
      setCurrentScreen("tournamentHub");
      return;
    }
    const config = configOverride;
    const stage = getStageById(config.stageId ?? "store");
    handleStartTournamentFromHub(config, stage);
  };

  const handleOpenCareerScreen = useCallback(() => {
    setCurrentScreen("career");
  }, []);

  const handleResumeTournamentFromHub = useCallback(
    (snapshot) => {
      resumeTournamentMTT(snapshot);
    },
    [resumeTournamentMTT],
  );

  const handleRetireTournamentFromHub = useCallback(() => {
    retirePersistedTournament();
  }, [retirePersistedTournament]);

  useEffect(() => {
    if (currentScreen !== "tournamentHub") return undefined;
    const localSnapshot = loadActiveMTTSnapshot();
    setHubActiveSnapshot(localSnapshot);
    if (!authToken) return undefined;
    let cancelled = false;
    resumeTournamentSnapshot({
      accessToken: authToken,
      tokenType: authTokenType,
    })
      .then((response) => {
        if (cancelled || !response?.hasSnapshot || response.snapshot?.version !== 1) {
          return;
        }
        const remoteSavedAt = Date.parse(response.snapshot.savedAt ?? "") || 0;
        const localSavedAt = Date.parse(localSnapshot?.savedAt ?? "") || 0;
        const selectedSnapshot =
          remoteSavedAt >= localSavedAt ? response.snapshot : localSnapshot;
        if (!selectedSnapshot) return;
        saveActiveMTTSnapshot(selectedSnapshot);
        setHubActiveSnapshot(selectedSnapshot);
      })
      .catch((error) => {
        if (!cancelled) console.warn("[MTT] remote resume lookup failed", error);
      });
    return () => {
      cancelled = true;
    };
  }, [authToken, authTokenType, currentScreen]);

  const handleOpenHandHistoryScreen = useCallback(() => {
    setCurrentScreen("handHistory");
  }, []);

  const handleCloseHandHistoryScreen = useCallback(() => {
    setReplayHandId(null);
    setReplayTarget(null);
    setCurrentScreen("menu");
  }, []);

  const handleOpenReplayFromHistory = useCallback((handId, target = null, returnScreen = null) => {
    if (!handId) return;
    const snapshot = findHandHistoryById(handId);
    if (!snapshot) {
      console.warn("[HAND_HISTORY] Unable to locate snapshot for hand", handId);
      return;
    }
    setReplayHandId(handId);
    setReplayTarget(target);
    setReplayReturnScreen(returnScreen);
    setCurrentScreen("handReplay");
  }, []);

  const handleOpenReplayTarget = useCallback(
    (target = null) => {
      const handId = target?.handId ?? replayHandId;
      if (!handId) return;
      handleOpenReplayFromHistory(handId, target);
    },
    [handleOpenReplayFromHistory, replayHandId],
  );

  const handleOpenTournamentReviewReplay = useCallback((target = null) => {
    const handId = target?.handId;
    if (!handId || !findHandHistoryById(handId)) {
      console.warn("[TOURNAMENT_REVIEW] Unable to locate replay snapshot", handId);
      return;
    }
    setReplayHandId(handId);
    setReplayTarget(target);
    setReplayReturnScreen("gameTournament");
    setCurrentScreen("handReplay");
  }, []);

  const handleBackFromReplayToHistory = useCallback(() => {
    setCurrentScreen(replayReturnScreen ?? "handHistory");
    setReplayReturnScreen(null);
  }, [replayReturnScreen]);

  const handleExitReplayToMenu = useCallback(() => {
    const returnScreen = replayReturnScreen;
    setReplayHandId(null);
    setReplayTarget(null);
    setReplayReturnScreen(null);
    setCurrentScreen(returnScreen ?? "menu");
  }, [replayReturnScreen]);

  const handleNavigateToTitle = useCallback(() => {
    resetTournamentState();
    modeRef.current = "cash";
    setMode("cash");
    setCurrentScreen("title");
    navigate("/");
  }, [navigate, resetTournamentState]);

  /* --- dealing --- */
  function dealNewHand(
    initialDealerIdx = 0,
    prevPlayers = null,
    handNumberOverride = null,
  ) {
    let nextDealerIdx =
      typeof initialDealerIdx === "number" ? initialDealerIdx : 0;
    const releaseDealingLock = () => {
      setTimeout(() => {
        dealingRef.current = false;
      }, 100);
    };
    try {
      const multiVariant = modeRef.current === 'tournament-mtt' ? multiGameVariantForTable(tournamentStateRef.current, heroTableIdRef.current) : null;
      if (multiVariant && multiVariant !== gameVariantRef.current) {
        gameVariantRef.current = multiVariant;
        setGameVariant(multiVariant);
      }
      const activeHandVariant = normalizeAppVariantId(
        gameVariantRef.current ?? gameVariant,
      );
      const activeHandMode = modeRef.current ?? mode;
      const activeHandIsTournament = activeHandMode === "tournament-mtt";
      const activeHandIsSingleTableBadugi =
        activeHandMode !== "tournament-mtt" &&
        activeHandVariant === APP_VARIANT_IDS.BADUGI;
      const activeHandIsDrawLowballController =
        isDrawLowballAppVariant(activeHandVariant);
      const activeHandIsSingleTableDrawLowball =
        activeHandMode !== "tournament-mtt" &&
        activeHandIsDrawLowballController;
      const activeHandIsSingleTableDramaha =
        DRAMAHA_APP_VARIANT_IDS.has(activeHandVariant);
      const activeHandIsSingleTableBoardGame =
        BOARD_APP_VARIANT_IDS.has(activeHandVariant) ||
        STUD_APP_VARIANT_IDS.has(activeHandVariant) ||
        DRAMAHA_APP_VARIANT_IDS.has(activeHandVariant);
      const activeHandIsSingleTableControllerDraw =
        activeHandIsSingleTableDrawLowball || activeHandIsSingleTableDramaha;
      const basePlayersSnapshot = sanitizePlayerSnapshotForVariant(
        playersRef.current ?? [],
        activeHandVariant,
      );
      const prevPlayersSnapshot = sanitizePlayerSnapshotForVariant(
        prevPlayers ?? [],
        activeHandVariant,
      );
      const resolvedPrevPlayers = Array.isArray(prevPlayers)
        ? prevPlayersSnapshot
        : prevPlayers;
      const nextHandNumber = Number.isFinite(handNumberOverride)
        ? Number(handNumberOverride)
        : handCountRef.current + 1;

      trace("dealNewHand START", {
        nextDealerIdx,
        prevPlayersCount: prevPlayers?.length ?? 0,
      });
      if (dealingRef.current) {
        debugLog("[HAND] dealNewHand skipped (already in progress)");
        return false;
      }
      dealingRef.current = true;
      showdownTokenRef.current += 1;
      lastPotSummaryRef.current = [];
      debugLog(`[HAND] dealNewHand start -> dealer=${nextDealerIdx}`);
      setHandResultVisible(false);
      setHandResultSummary(null);

      const shouldRotateSeats = Boolean(
        prevPlayers && autoRotateSeatsRef.current,
      );
      const effectiveSeatConfig = consumeSeatConfigForHand(shouldRotateSeats);

      const deckManager = getDeckManager();
      const usesAppDeckForCurrentHand =
        !activeHandIsSingleTableBoardGame &&
        !activeHandIsSingleTableControllerDraw &&
        !activeHandIsDrawLowballController;
      if (deckManager && usesAppDeckForCurrentHand) {
        deckManager.reset();
        if (typeof deckManager.shuffle === "function") {
          deckManager.shuffle();
        }
        if (typeof deckManager.burnTopCards === "function") {
          deckManager.burnTopCards(1);
        }
      }
      let initialDealResult = null;
      const assignInitialHands = (seat, seatPlayer, drawContext) => {
        if (seatPlayer?.seatOut) return [];
        if (!initialDealResult && deckManager) {
          initialDealResult = dealInitialHands({
            deckManager,
            seats: drawContext?.seats ?? [],
            dealerIdx: drawContext?.dealerIdx ?? nextDealerIdx,
            cardsPerPlayer: 4,
          }) ?? { hands: [] };
        }
        return initialDealResult?.hands?.[seat] ?? [];
      };
      const fallbackStack = startingStackRef.current;
      const tournamentBlindAuthority = activeHandIsTournament
        ? tournamentStateRef.current
        : null;
      const tournamentHeroTableId =
        heroTableIdRef.current ?? heroTableMetaRef.current?.tableId ?? null;
      const tournamentHeroTable = tournamentBlindAuthority?.tables?.find(
        (table) => table?.tableId === tournamentHeroTableId,
      );
      // Ring controllers count dealt hands. MTT levels count completed hands
      // across active tables. Never feed the ring counter back into an MTT
      // deal: duplicate initial/render triggers can otherwise advance blinds
      // one hand early even though the tournament engine is still correct.
      const blindLevelSnapshot = tournamentBlindAuthority
        ? Math.max(0, Number(tournamentBlindAuthority.levelIndex) || 0)
        : (blindLevelIndexRef.current ?? 0);
      const handsInLevelSnapshot = tournamentBlindAuthority
        ? Math.max(
            0,
            Number(tournamentHeroTable?.handsPlayedAtThisLevel) || 0,
          )
        : (handsInLevelRef.current ?? 0);
      const handBlindStructure = activeHandIsTournament
        ? getBlindStructureForTournamentConfig(
            tournamentStateRef.current?.config ??
              DEFAULT_STORE_TOURNAMENT_CONFIG,
          )
        : activeBlindStructure;
      const handLastStructureIndex = Math.max(0, handBlindStructure.length - 1);
      const nextDrawRingBlindState = activeHandIsSingleTableDrawLowball
        ? computeNextBlindLevel({
            isFreshStart: !prevPlayers,
            currentBlindLevelIndex: blindLevelSnapshot,
            currentHandsInLevel: handsInLevelSnapshot,
            blindStructure: handBlindStructure,
            lastStructureIndex: handLastStructureIndex,
          })
        : null;
      const nextDrawHandStructure = nextDrawRingBlindState
        ? (handBlindStructure[nextDrawRingBlindState.blindLevelIndex] ??
          handBlindStructure[handLastStructureIndex] ??
          handBlindStructure[0])
        : activeHandIsTournament && activeHandIsDrawLowballController
          ? (handBlindStructure[blindLevelSnapshot] ??
            handBlindStructure[handLastStructureIndex])
          : null;

      const legacyGameController = ensureGameController();
      let controllerHandSnapshot = null;
      let nextHandState = null;
      if (
        activeHandIsSingleTableBoardGame &&
        legacyGameController?.startNewHand
      ) {
        try {
          legacyGameController.updateTableConfig?.(buildNlhTableConfig(
            (cashMixActiveRef.current || activeHandIsTournament) ? (resolvedPrevPlayers ?? basePlayersSnapshot) : undefined,
          ));
          if (cashMixActiveRef.current || activeHandIsTournament) {
            const handRoster = resolvedPrevPlayers ?? basePlayersSnapshot;
            // These controllers advance from the preceding seat in startNewHand.
            // Seed the canonical button even when crossing controller families.
            legacyGameController.syncExternalState?.({
              players: handRoster.map((player, seatIndex) => ({ ...player, seatIndex })),
              dealerIndex: (nextDealerIdx - 1 + handRoster.length) % handRoster.length,
            });
          }
          controllerHandSnapshot = legacyGameController.startNewHand({
            handId: `board-hand-${nextHandNumber}`,
          });
          const snapshotPlayers = (controllerHandSnapshot.players ?? []).map(
            (player) => ({
              ...clonePlayerState(player),
              hand: Array.isArray(player.holeCards)
                ? [...player.holeCards]
                : [],
              betThisRound: player.betThisStreet ?? 0,
              bet: player.betThisStreet ?? 0,
              totalInvested: player.totalInvested ?? 0,
              hasActedThisRound: player.hasActedThisStreet ?? false,
            }),
          );
          nextHandState = {
            players: snapshotPlayers,
            blindLevelIndex: blindLevelSnapshot,
            handsInLevel: handsInLevelSnapshot,
            blindValues: { sb: SB, bb: BB, ante: currentAnte },
            sbIdx: controllerHandSnapshot.smallBlindIndex ?? null,
            bbIdx: controllerHandSnapshot.bigBlindIndex ?? null,
            sbPay:
              snapshotPlayers[controllerHandSnapshot.smallBlindIndex]
                ?.betThisRound ?? 0,
            bbPay:
              snapshotPlayers[controllerHandSnapshot.bigBlindIndex]
                ?.betThisRound ?? 0,
            anteEvents: [],
            initialCurrentBet: controllerHandSnapshot.currentBet ?? BB,
            resolvedTurn: controllerHandSnapshot.currentActor ?? null,
            activeCount: snapshotPlayers.filter((player) => !player?.seatOut)
              .length,
            handStartingStacksById: snapshotPlayers.reduce(
              (startingStacks, player, seat) => {
                const startingStack = controllerHandSnapshot.phase === "SHOWDOWN"
                  ? Math.max(0, Number((resolvedPrevPlayers ?? basePlayersSnapshot)[seat]?.stack) || 0)
                  : Math.max(
                  0,
                  Number(player?.stack) +
                    Math.max(
                      Number(player?.totalInvested) || 0,
                      Number(player?.betThisRound) || 0,
                      Number(player?.bet) || 0,
                    ),
                );
                startingStacks[seat] = startingStack;
                if (player?.tournamentPlayerId) {
                  startingStacks[player.tournamentPlayerId] = startingStack;
                }
                return startingStacks;
              },
              {},
            ),
            seatOutWarnings: [],
          };
        } catch (error) {
          console.warn("[BOARD_CONTROLLER] startNewHand failed", error);
        }
      }
      const shouldUseSessionControllerForHand =
        activeHandIsSingleTableBadugi || activeHandIsDrawLowballController;
      if (shouldUseSessionControllerForHand) {
        const sessionController = ensureSessionController();
        if (sessionController) {
          const prevSessionState = sessionControllerStateRef.current;
          try {
            const nextControllerState = sessionController.createNewHandState(
              prevSessionState,
              {
                prevPlayers: resolvedPrevPlayers,
                currentPlayers: basePlayersSnapshot,
                numSeats: NUM_PLAYERS,
                seatConfig: effectiveSeatConfig,
                startingStack: fallbackStack,
                heroProfile,
                nextDealerIdx,
                blindStructure: handBlindStructure,
                blindState: {
                  blindLevelIndex: blindLevelSnapshot,
                  handsInLevel: handsInLevelSnapshot,
                },
                lastStructureIndex: handLastStructureIndex,
                structure: nextDrawHandStructure
                  ? {
                      sb: nextDrawHandStructure.sb ?? 0,
                      bb: nextDrawHandStructure.bb ?? 0,
                      ante: nextDrawHandStructure.ante ?? 0,
                    }
                  : undefined,
                drawCardsForSeat: assignInitialHands,
              },
            );
            if (nextControllerState) {
              sessionControllerStateRef.current = nextControllerState;
              if (activeHandIsDrawLowballController) {
                gameControllerRef.current = sessionController;
                controllerVariantRef.current = activeHandVariant;
              }
              controllerHandSnapshot =
                sessionController.getUiSnapshot(nextControllerState);
              if (activeHandIsDrawLowballController && controllerHandSnapshot) {
                const snapshotPlayers = (controllerHandSnapshot.players ?? [])
                  .map(clonePlayerState)
                  .filter(Boolean);
                const resolvedDrawTurn =
                  typeof controllerHandSnapshot.turn === "number"
                    ? controllerHandSnapshot.turn
                    : typeof controllerHandSnapshot.nextTurn === "number"
                      ? controllerHandSnapshot.nextTurn
                      : 0;
                const useControllerBlindIndexes =
                  isDrawLowballAppVariant(activeHandVariant);
                const resolvedSbIdx = useControllerBlindIndexes
                  ? (controllerHandSnapshot.smallBlindIndex ??
                      controllerHandSnapshot.metadata?.lastBlinds?.sbIndex ??
                      (nextDealerIdx + 1) % NUM_PLAYERS)
                  : (nextDealerIdx + 1) % NUM_PLAYERS;
                const resolvedBbIdx = useControllerBlindIndexes
                  ? (controllerHandSnapshot.bigBlindIndex ??
                      controllerHandSnapshot.metadata?.lastBlinds?.bbIndex ??
                      (nextDealerIdx + 2) % NUM_PLAYERS)
                  : (nextDealerIdx + 2) % NUM_PLAYERS;
                const investedForSeat = (seat) =>
                  Math.max(
                    0,
                    Number(snapshotPlayers[seat]?.totalInvested) ||
                      Number(snapshotPlayers[seat]?.betThisRound) ||
                      Number(snapshotPlayers[seat]?.bet) ||
                      0,
                  );
                nextHandState = {
                  players: snapshotPlayers,
                  blindLevelIndex:
                    nextDrawRingBlindState?.blindLevelIndex ?? blindLevelSnapshot,
                  handsInLevel:
                    nextDrawRingBlindState?.handsInLevel ?? handsInLevelSnapshot,
                  blindValues: nextDrawHandStructure
                    ? {
                        sb: nextDrawHandStructure.sb ?? 0,
                        bb: nextDrawHandStructure.bb ?? 0,
                        ante: nextDrawHandStructure.ante ?? 0,
                      }
                    : { sb: SB, bb: BB, ante: currentAnte },
                  sbIdx: resolvedSbIdx,
                  bbIdx: resolvedBbIdx,
                  sbPay: investedForSeat(resolvedSbIdx),
                  bbPay: investedForSeat(resolvedBbIdx),
                  anteEvents: [],
                  initialCurrentBet: controllerHandSnapshot.currentBet ?? BB,
                  resolvedTurn: resolvedDrawTurn,
                  activeCount: snapshotPlayers.filter(
                    (player) => !player?.seatOut,
                  ).length,
                  handStartingStacksById: snapshotPlayers.map((player) =>
                    Math.max(
                      0,
                      Number(player?.stack) +
                        Math.max(
                          Number(player?.totalInvested) || 0,
                          Number(player?.betThisRound) || 0,
                          Number(player?.bet) || 0,
                        ),
                    ),
                  ),
                  seatOutWarnings: [],
                };
              } else {
                nextHandState = nextControllerState.context ?? null;
              }
            }
          } catch (error) {
            console.warn(
              "[SESSION_CONTROLLER] createNewHandState failed",
              error,
            );
          }
        }
      }

      if (!nextHandState) {
        nextHandState = legacyGameController.startNewHand({
          prevPlayers: resolvedPrevPlayers,
          currentPlayers: basePlayersSnapshot,
          numSeats: NUM_PLAYERS,
          seatConfig: effectiveSeatConfig,
          startingStack: fallbackStack,
          heroProfile,
          nextDealerIdx,
          blindStructure: handBlindStructure,
          blindState: {
            blindLevelIndex: blindLevelSnapshot,
            handsInLevel: handsInLevelSnapshot,
          },
          lastStructureIndex: handLastStructureIndex,
          drawCardsForSeat: assignInitialHands,
        });
      }

      if (legacyGameController?.state && typeof tableMetadataRef.current?.firstButtonSeat === "number") {
        legacyGameController.state.metadata = {
          ...(legacyGameController.state.metadata ?? {}),
          firstButtonSeat: tableMetadataRef.current.firstButtonSeat,
        };
      }

      if (deckManager && usesAppDeckForCurrentHand) {
        const preflopCheck = validatePreflopState({
          deck: deckManager.deck,
          burn: deckManager.burnPile,
          discard: deckManager.discardPile,
          players: nextHandState.players ?? [],
        });
        if (
          !preflopCheck.isValidTotal ||
          !preflopCheck.hasSingleBurn ||
          !preflopCheck.hasEmptyDiscard
        ) {
          console.error("[DECK][PRE_FLOP_INVALID][UI]", preflopCheck);
          throw new Error("Badugi deck integrity violated (ui-preflop)");
        }
        verifyDeckIntegrityOrThrow("[HAND][DEAL]", nextHandState.players ?? []);
      }

      const {
        blindLevelIndex: resolvedBlindIdx,
        handsInLevel: resolvedHandCount,
        blindValues,
        sbIdx,
        bbIdx,
        sbPay,
        bbPay,
        anteEvents,
        initialCurrentBet,
        resolvedTurn,
        activeCount,
        handStartingStacksById,
        seatOutWarnings,
      } = nextHandState;
      let newPlayers = nextHandState.players ?? [];
      // NOTE (G-11b/H-01-1): BTN has already been chosen, then assignBlinds paid SB/BB.
      // We immediately normalize hasActedThisRound so the upcoming BET street starts
      // with a consistent flag state for all eligible seats.
      newPlayers = resetBetRoundFlags(newPlayers);
      if (debugMode) {
        console.debug("[DEBUG][BET-START] preflop actor snapshot:");
        newPlayers.forEach((player, seat) => {
          console.debug("[DEBUG][BET-START]", {
            seat,
            name: player?.name,
            hasActed: player?.hasActedThisRound,
            allIn: player?.allIn,
            folded: player?.folded,
            stack: player?.stack,
          });
        });
      }

      const authoritativeBlindIndex = tournamentBlindAuthority
        ? blindLevelSnapshot
        : resolvedBlindIdx;
      const authoritativeCompletedHands = tournamentBlindAuthority
        ? Math.max(1, handsInLevelSnapshot)
        : resolvedHandCount;
      blindLevelIndexRef.current = authoritativeBlindIndex;
      handsInLevelRef.current = authoritativeCompletedHands;
      setBlindLevelIndex(authoritativeBlindIndex);
      setHandsInLevel(authoritativeCompletedHands);

      handStartingStacksRef.current = handStartingStacksById;
      seatOutWarnings.forEach((msg) => console.warn(msg));

      if (activeCount < 2) {
        console.warn(
          `[TOURNAMENT END] Only ${activeCount} active players remain.`,
        );
        setPlayers(newPlayers);
        releaseDealingLock();
        setShowNextButton(false);
        setPhase("TOURNAMENT_END");
        return true;
      }

      const baseTableId =
        heroTableIdRef.current ??
        heroTableMetaRef.current?.tableId ??
        stageGameId ??
        DEFAULT_GAME_ID;
      const newHandId = formatHandIdentifier({
        tableId: baseTableId,
        handNumber: nextHandNumber,
        dealerSeat: nextDealerIdx,
      });
      // NOTE (G-09): This generated handId is the single source of truth for logs,
      // hand results, and backend payloads. Do not mint ad-hoc IDs elsewhere.
      tableMetadataRef.current = {
        ...(tableMetadataRef.current ?? {}),
        tableId: baseTableId,
        handId: newHandId,
        endTimestamp: null,
        handCount: nextHandNumber,
        buttonSeat: nextDealerIdx,
        sbSeat: typeof sbIdx === "number" ? sbIdx : null,
        bbSeat: typeof bbIdx === "number" ? bbIdx : null,
      };
      handSavedRef.current = false;
      handIdRef.current = newHandId;
      tournamentCompletedHandIdRef.current = null;
      if (legacyGameController?.state) {
        legacyGameController.state.metadata = {
          ...(legacyGameController.state.metadata ?? {}),
          handId: newHandId,
        };
      }
      if (typeof legacyGameController?.setHandContext === "function") {
        legacyGameController.setHandContext({ handId: newHandId });
      }
      const normalizedHandVariant = normalizeAppVariantId(
        gameVariantRef.current,
      );
      const handVariantProfile = GAME_VARIANTS[normalizedHandVariant] ?? null;
      currentHandHistoryRef.current = startHandHistoryRecord({
        handId: handIdRef.current,
        dealer: nextDealerIdx,
        level: {
          sb: blindValues.sb,
          bb: blindValues.bb,
          ante: blindValues.ante,
        },
        seats: newPlayers.map((player, seat) => ({
          seat,
          name: player.name,
          isHero: Boolean(player.isHero) || seat === 0,
          startStack: resolveHandStartingStack(player, handStartingStacksById?.[seat]),
          initialHand: Array.isArray(player.hand) ? [...player.hand] : [],
        })),
        startedAt: Date.now(),
        userId: authUserIdRef.current,
        variantId: handVariantProfile?.variantId ?? normalizedHandVariant,
        variantName:
          handVariantProfile?.label ??
          formatVariantLabel(normalizedHandVariant),
      });
      beginCanonicalHandHistory({
        handId: newHandId,
        handCount: nextHandNumber,
        tableId: baseTableId,
        variantId: handVariantProfile?.variantId ?? normalizedHandVariant,
        variantName:
          handVariantProfile?.label ??
          formatVariantLabel(normalizedHandVariant),
        buttonSeat: nextDealerIdx,
        sbSeat: typeof sbIdx === "number" ? sbIdx : null,
        bbSeat: typeof bbIdx === "number" ? bbIdx : null,
        seatsSnapshot: newPlayers,
        startingStacksSnapshot: newPlayers.map((player, seat) =>
          resolveHandStartingStack(player, handStartingStacksById?.[seat]),
        ),
      });

      if (usesAppDeckForCurrentHand) {
        try {
          assertNoDuplicateCards("[HAND][DEAL]", {
            deck: deckManager?.deck,
            discard: deckManager?.discardPile,
            burn: deckManager?.burnPile,
            ...buildSeatCardBuckets(newPlayers),
          });
        } catch (err) {
          console.error(err);
          throw err;
        }
        verifyDeckIntegrityOrThrow("[HAND][DEAL_POST_ASSERT]", newPlayers);
      }

      if (blindValues.ante > 0 && anteEvents.length) {
        anteEvents.forEach(({ seat, amount }) => {
          appendHandHistoryAction({
            seat,
            street: "BET",
            type: "ante",
            amount,
            totalInvested: newPlayers[seat]?.totalInvested ?? amount,
            metadata: { ante: blindValues.ante },
            userId: authUserIdRef.current,
          });
          appendCanonicalHandEvent({
            type: "ANTE_POSTED",
            seat,
            amount: Math.max(0, Number(amount) || 0),
          });
        });
      }

      if (sbPay > 0 && newPlayers[sbIdx]) {
        appendHandHistoryAction({
          seat: sbIdx,
          street: "BET",
          type: "blind",
          amount: sbPay,
          totalInvested: newPlayers[sbIdx]?.totalInvested ?? sbPay,
          metadata: { blind: "SB" },
          userId: authUserIdRef.current,
        });
      }

      if (bbPay > 0 && newPlayers[bbIdx]) {
        appendHandHistoryAction({
          seat: bbIdx,
          street: "BET",
          type: "blind",
          amount: bbPay,
          totalInvested: newPlayers[bbIdx]?.totalInvested ?? bbPay,
          metadata: { blind: "BB" },
          userId: authUserIdRef.current,
        });
      }
      appendCanonicalHandEvent({
        type: "BLINDS_POSTED",
        sbSeat: typeof sbIdx === "number" ? sbIdx : null,
        bbSeat: typeof bbIdx === "number" ? bbIdx : null,
        sbAmount: Math.max(0, Number(sbPay) || 0),
        bbAmount: Math.max(0, Number(bbPay) || 0),
      });

      handStartStacksRef.current = Array.isArray(handStartingStacksById)
        ? [...handStartingStacksById]
        : newPlayers.map((p) => p.stack);
      // React state is asynchronous. Keep the imperative actor loop on the
      // same newly dealt roster immediately; otherwise a CPU timer can read
      // the previous busted roster and restore the just-finished showdown.
      playersRef.current = newPlayers;
      setPots([]);
      setCurrentBet(initialCurrentBet);
      setDealerIdx(nextDealerIdx);
      setDrawRoundValue(0);
      setBetRoundValue(0);
      transitionToBetPhase({
        players: newPlayers,
        setPlayers,
        setPhase,
        setTurn,
        turnSeat: resolvedTurn,
        setBetHead,
        betHeadSeat: resolvedTurn,
        fromPhase: phase,
        onPhaseTransition: logPhaseTransition,
      });
      setLastAggressor(bbIdx);
      setShowNextButton(false);
      setTransitioning(false);

      setRaiseCountThisRound(0);
      setRaisePerRound([0, 0, 0, 0]);
      setRaisePerSeatRound(
        Array(NUM_PLAYERS)
          .fill(0)
          .map(() => [0, 0, 0, 0]),
      );
      setActionLog([]);

      debugLog(
        "[HAND] New players dealt:",
        newPlayers.map((p) => p.name),
      );
      debugLog(
        `[STATE] phase=BET, drawRound=0, turn=${
          typeof resolvedTurn === "number" ? resolvedTurn : "null"
        }, currentBet=${initialCurrentBet}`,
      );

      console.groupCollapsed(`[DEBUG][NEW HAND] Dealer=${nextDealerIdx}`);
      newPlayers.forEach((p, i) => {
        console.log(`Seat ${i}: ${p.name}`, {
          stack: p.stack,
          folded: p.folded,
          allIn: p.allIn,
          hasDrawn: p.hasDrawn,
          betThisRound: p.betThisRound,
          lastAction: p.lastAction,
        });
      });
      console.groupEnd();

      if (
        Array.isArray(prevPlayers) &&
        prevPlayers.some((p) => p?.hasDrawn || p?.showHand)
      ) {
        console.warn(
          "[INFO] previous hand snapshot had SHOWDOWN flags (expected):",
          prevPlayers,
        );
      }

      setTimeout(() => logState("NEW HAND"), 0);

      releaseDealingLock();
      drawRoundLogCounter.current = 1;
      const firstButtonSeatMeta =
        typeof tableMetadataRef.current?.firstButtonSeat === "number"
          ? tableMetadataRef.current.firstButtonSeat
          : null;
      const activeHandId =
        tableMetadataRef.current?.handId ?? handIdRef.current ?? null;
      const controllerMetadata = controllerHandSnapshot
        ? { ...(controllerHandSnapshot.metadata ?? {}) }
        : null;
      if (
        controllerMetadata &&
        typeof firstButtonSeatMeta === "number" &&
        typeof controllerMetadata.firstButtonSeat !== "number"
      ) {
        controllerMetadata.firstButtonSeat = firstButtonSeatMeta;
      }
      if (controllerMetadata && activeHandId && !controllerMetadata.handId) {
        controllerMetadata.handId = activeHandId;
      }
      const fallbackMetadata = {
        currentBet: initialCurrentBet,
        betHead: resolvedTurn,
        actingPlayerIndex: resolvedTurn,
        lastAggressor: bbIdx,
      };
      if (typeof firstButtonSeatMeta === "number") {
        fallbackMetadata.firstButtonSeat = firstButtonSeatMeta;
      }
      if (activeHandId) {
        fallbackMetadata.handId = activeHandId;
      }
      const seedSnapshot = controllerHandSnapshot
        ? applyDeckSnapshot({
            ...controllerHandSnapshot,
            players: newPlayers.map(clonePlayerState).filter(Boolean),
            nextTurn:
              typeof controllerHandSnapshot.turn === "number"
                ? controllerHandSnapshot.turn
                : typeof controllerHandSnapshot.nextTurn === "number"
                  ? controllerHandSnapshot.nextTurn
                  : resolvedTurn,
            turn:
              typeof controllerHandSnapshot.turn === "number"
                ? controllerHandSnapshot.turn
                : typeof controllerHandSnapshot.nextTurn === "number"
                  ? controllerHandSnapshot.nextTurn
                  : resolvedTurn,
            metadata: {
              ...(controllerMetadata ?? {}),
              currentBet:
                controllerHandSnapshot.currentBet ?? initialCurrentBet ?? 0,
              betHead: controllerHandSnapshot.betHead ?? resolvedTurn,
              lastAggressor:
                controllerHandSnapshot.lastAggressor ?? bbIdx ?? null,
              actingPlayerIndex:
                typeof controllerHandSnapshot.turn === "number"
                  ? controllerHandSnapshot.turn
                  : typeof controllerHandSnapshot.nextTurn === "number"
                    ? controllerHandSnapshot.nextTurn
                    : resolvedTurn,
            },
          })
        : applyDeckSnapshot({
            players: newPlayers.map(clonePlayerState).filter(Boolean),
            pots: [],
            nextTurn: resolvedTurn,
            turn: resolvedTurn,
            metadata: fallbackMetadata,
            gameId: stageGameId,
            engineId: stageGameId,
          });
      const nextHandSnapshot = {
        ...seedSnapshot,
        lastHandResult: null,
        phase: "BET",
        drawRound: 0,
        betRoundIndex: 0,
        dealerSeat: nextDealerIdx,
        currentBet: initialCurrentBet ?? 0,
        betHead: resolvedTurn,
        lastAggressor: bbIdx ?? null,
        nextTurn: resolvedTurn,
        turn: resolvedTurn,
        overlays: {
          ...(seedSnapshot?.overlays ?? {}),
          handResult: { visible: false, summary: null },
          showNextButton: false,
        },
        metadata: {
          ...(seedSnapshot?.metadata ?? {}),
          phase: "BET",
          drawRound: 0,
          betRoundIndex: 0,
          currentBet: initialCurrentBet ?? 0,
          betHead: resolvedTurn,
          lastAggressor: bbIdx ?? null,
          actingPlayerIndex: resolvedTurn,
        },
      };

      if (!isTournament) {
        if (isControllerDrivenSingleTable && controllerHandSnapshot) {
          const sessionUi = syncSessionFromSnapshot(
            nextHandSnapshot,
            nextHandState,
            {
              reason: "new-hand",
            },
          );
          resetForNewHandFromSnapshot(sessionUi ?? nextHandSnapshot);
        } else {
          const sessionUi = syncSessionFromSnapshot(
            nextHandSnapshot,
            nextHandState,
            {
              reason: "new-hand",
            },
          );
          if (sessionUi) {
            resetForNewHandFromSnapshot(sessionUi);
          } else {
            if (isSingleTableBadugi) {
              warnLegacySingleTablePath("resetForNewHand fallback");
            }
            resetForNewHand({
              handId: handIdRef.current,
              dealerSeat: nextDealerIdx,
              heroSeat: 0,
              players: newPlayers.map((player) => ({ ...player })),
              pots: [],
              phase: "BET",
              drawRound: 0,
              betRoundIndex: 0,
              turnSeat: resolvedTurn,
              betHead: resolvedTurn,
              lastAggressor: bbIdx ?? null,
              currentBet: initialCurrentBet ?? 0,
              raiseStats: {
                raiseCountThisRound: 0,
                raisePerRound: [0, 0, 0, 0],
                raisePerSeatRound: Array(NUM_PLAYERS)
                  .fill(0)
                  .map(() => [0, 0, 0, 0]),
              },
              heroDrawSelection: [],
              actionLog: [],
              overlays: {
                handResult: { visible: false, summary: null },
                showNextButton: false,
              },
              debug: {
                deck: deckManager?.deck ? [...deckManager.deck] : [],
                engineState: null,
              },
            });
          }
        }
      }

      if (activeHandVariant === APP_VARIANT_IDS.BADUGI) {
        // The legacy adapter and the session action controller both read this
        // deal. Reset them together, so a prior fold/bust cannot disable the
        // new hand while the React synchronization effect is still pending.
        legacyGameController.syncExternalState?.(nextHandSnapshot);
        const sessionController = ensureSessionController();
        if (sessionController?.syncFromExternalState) {
          sessionControllerStateRef.current = sessionController.syncFromExternalState({
            snapshot: nextHandSnapshot,
            context: nextHandState,
            handIndex: nextHandNumber,
          });
        }
      }
      syncEngineSnapshot(nextHandSnapshot, nextHandSnapshot);
      // A blind/ante all-in may already be settled by startNewHand. Publish
      // that result only after the hand identity and history have been seeded.
      if (controllerHandSnapshot?.phase === "SHOWDOWN" && controllerHandSnapshot.lastHandResult) {
        syncLegacyFromControllerSnapshot(controllerHandSnapshot);
      }
      trace("dealNewHand END", { dealerIdx: nextDealerIdx });
      return true;
    } catch (error) {
      console.error("[HAND][G-10] dealNewHand failed", error);
      handleFatalTableError("dealNewHand-error", { error: error?.message });
      releaseDealingLock();
      return false;
    }
  }
  const dealNewHandRef = useRef(() => false);
  dealNewHandRef.current = dealNewHand;
  const trySaveHandOnceRef = useRef(() => {});
  trySaveHandOnceRef.current = trySaveHandOnce;

  // NOTE (G-11a): startNextHand is the single canonical entry for dealing a new
  // hand. Any UI/controller path that needs a new hand must invoke this helper
  // instead of calling dealNewHand directly so BTN/blinds/metadata stay in sync.
  const startNextHand = useCallback(
    ({ dealerOverride = null, prevPlayers = null } = {}) => {
      const currentPhase = phaseRef.current ?? phase;
      // Legacy draw callbacks can publish BET after the result. The recorded
      // settlement for this exact hand is authoritative, and resets on deal.
      const tournamentHandSettled = modeRef.current === "tournament-mtt" &&
        handIdRef.current && tournamentCompletedHandIdRef.current === handIdRef.current;
      // A late draw callback can restore BET after the hand settles. The
      // settlement is recorded here even when legacy history has yet to save.
      // dealNewHand replaces the hand ID and clears the timestamp.
      const cashHandMetadata = tableMetadataRef.current;
      const cashHandSettled = modeRef.current !== "tournament-mtt" &&
        handResultVisible && Boolean(handIdRef.current) &&
        (handSavedRef.current ||
          (cashHandMetadata?.handId === handIdRef.current &&
            cashHandMetadata.endTimestamp != null));
      if (!canStartNextHand({
        currentPhase,
        handCount: handCountRef.current,
        resetPhase: SAFE_RESET_PHASE,
        tournamentHandSettled,
        cashHandSettled,
      })) {
        console.warn("[HAND] stale next-hand trigger ignored", {
          phase: currentPhase,
          handId: handIdRef.current,
        });
        return false;
      }
      if (dealingRef.current) {
        // A very short/all-in hand can expose its result before the previous
        // deal's 100ms safety lock is released.  Do not lose the user's Next
        // hand click in that window.  Keep one bounded, idempotent retry; a
        // second click updates nothing and cannot deal twice.
        if (!pendingNextHandRetryRef.current) {
          const retry = {
            dealerOverride, prevPlayers, attempts: 0,
            handId: handIdRef.current, handNumber: handCountRef.current,
          };
          pendingNextHandRetryRef.current = retry;
          const retryWhenUnlocked = () => {
            if (pendingNextHandRetryRef.current !== retry) return;
            if (handIdRef.current !== retry.handId || handCountRef.current !== retry.handNumber) {
              pendingNextHandRetryRef.current = null;
              return;
            }
            retry.attempts += 1;
            if (dealingRef.current && retry.attempts < 20) {
              setTimeout(retryWhenUnlocked, 100);
              return;
            }
            pendingNextHandRetryRef.current = null;
            if (dealingRef.current) {
              console.error(
                "[HAND] next-hand retry exhausted while deal lock remained active",
              );
              return;
            }
            startNextHandRef.current({
              dealerOverride: retry.dealerOverride,
              prevPlayers: retry.prevPlayers,
            });
          };
          setTimeout(retryWhenUnlocked, 100);
        }
        console.warn("[HAND] dealNewHand busy; next request queued");
        return true;
      }
      pendingNextHandRetryRef.current = null;
      if (tournamentBreakStateRef.current) {
        if (Number(tournamentBreakStateRef.current.endsAt) > Date.now()) {
          console.warn("[MTT] next hand blocked during scheduled break");
          return false;
        }
        completeTournamentBreak();
      }
      const cashStart = mode === "cash";
      const closePreviousResult = () => {
        // Keep the synchronous guard before dealing, after cash preflight accepts.
        phaseRef.current = "BET";
        setShowNextButton(false);
        setHandResultVisible(false);
        setHandResultSummary(null);
        updateShowdownRef.current({
          phase: "BET",
          handResultVisible: false,
          handResultSummary: null,
          showNextButton: false,
        });
      };
      // Preserve the existing tournament presentation order.
      if (!cashStart) closePreviousResult();
      if (mode === "tournament-mtt" && tournamentStateRef.current?.isFinished) {
        return false;
      }
      let snapshot =
        Array.isArray(prevPlayers) && prevPlayers.length
          ? prevPlayers
          : (playersRef.current ?? players);
      if (mode === "tournament-mtt") {
        // A late controller snapshot can restore a pre-showdown, stack-zero
        // seat after the MTT authority has settled that hand. The next deal
        // must start from the settled field, not that transient table render.
        const heroTable = hydrateHeroTableFromTournamentState(
          tournamentStateRef.current,
        );
        if (heroTable) {
          snapshot = heroTable.tablePlayers;
          heroSeatMapRef.current = heroTable.seatMapping;
          heroTableIdRef.current = heroTable.tableId;
        }
      }
      snapshot = sanitizePlayerSnapshotForVariant(
        snapshot,
        gameVariantRef.current ?? gameVariant,
      );
      if (isCashCpuLifecycleEnabled()) {
        snapshot = buildCashNextHandSnapshot(snapshot);
      }
      if (!canContinueGame(snapshot)) {
        if (mode !== "tournament-mtt") {
          const recoveredSnapshot = buildCashNextHandSnapshot(snapshot, {
            forcePlayableTable: true,
          });
          if (canContinueGame(recoveredSnapshot)) {
            console.warn(
              "[HAND] cash table recovered with rebuy stacks for next hand.",
            );
            snapshot = recoveredSnapshot;
            if (!cashStart) {
              setPlayers(recoveredSnapshot);
              playersRef.current = recoveredSnapshot;
            }
          }
        }
        if (!canContinueGame(snapshot)) {
          console.warn(
            "[HAND] Unable to continue – not enough active players.",
          );
          if (!cashStart) {
            setPhase("TABLE_FINISHED");
            setShowNextButton(false);
            setHandResultVisible(false);
          }
          return false;
        }
      }
      const savePreviousHand = () => {
        if (!handSavedRef.current) {
          trySaveHandOnceRef.current({
            playersSnap: playersRef.current ?? players,
            dealerIdx,
            pots: potsRef.current ?? pots,
          });
        }
      };
      if (!cashStart) savePreviousHand();
      let targetDealerIdx =
        typeof dealerOverride === "number" ? dealerOverride : dealerIdx;
      if (handCountRef.current === 0 && typeof dealerOverride !== "number") {
        const randomizedSeat = initializeButtonForFirstHand(snapshot);
        if (typeof randomizedSeat === "number") {
          targetDealerIdx = randomizedSeat;
          if (typeof tableMetadataRef.current?.firstButtonSeat !== "number") {
            tableMetadataRef.current = {
              ...(tableMetadataRef.current ?? {}),
              firstButtonSeat: randomizedSeat,
            };
          }
        }
      } else if (
        handCountRef.current > 0 &&
        typeof dealerOverride !== "number"
      ) {
        const candidate = nextAliveSeat(snapshot, dealerIdx);
        if (typeof candidate === "number") {
          targetDealerIdx = candidate;
        } else {
          console.warn(
            "[HAND] No eligible players remain to assign the button.",
          );
          if (!cashStart) {
            setShowNextButton(false);
            setHandResultVisible(false);
          }
          return false;
        }
      }
      // No cash presentation, roster, or persistence writes before every preflight passes.
      if (cashStart) savePreviousHand();
      if (mode !== "tournament-mtt" && cashMixActiveRef.current && handCountRef.current > 0) {
        const completed = mixedGameRef.current?.handleHandCompletion(handIdRef.current);
        if (completed?.nextGameId) {
          if (dealerChoiceActiveRef.current) shiftDealerChoiceVariant();
          const nextVariant = normalizeAppVariantId(completed.nextGameId);
          gameVariantRef.current = nextVariant;
          setGameVariant(nextVariant);
        }
      }
      const nextHandNumber = handCountRef.current + 1;
      if (mode === "tournament-mtt") {
        playersRef.current = snapshot;
        setPlayers(snapshot);
      } else {
        // Make the rebuy/reseat roster authoritative before the controller
        // and any pending actor work observe the next hand. This is placed
        // after the previous-hand persistence fallback above on purpose.
        playersRef.current = snapshot;
        setPlayers(snapshot);
      }
      if (cashStart) closePreviousResult();
      const success = dealNewHandRef.current(
        targetDealerIdx,
        snapshot,
        nextHandNumber,
      );
      if (success) {
        handCountRef.current = nextHandNumber;
      }
      return success;
    },
    [
      buildCashNextHandSnapshot,
      dealerIdx,
      gameVariant,
      handResultVisible,
      hydrateHeroTableFromTournamentState,
      isCashCpuLifecycleEnabled,
      mode,
      phase,
      players,
      pots,
      sanitizePlayerSnapshotForVariant,
      completeTournamentBreak,
    ],
  );
  startNextHandRef.current = startNextHand;

  useEffect(() => {
    if (!pendingRingStartRef.current) return;
    if (currentScreen !== "gameRing") return;
    pendingRingStartRef.current = false;
    startNextHandRef.current({ dealerOverride: 0 });
  }, [currentScreen, gameVariant, ringStartRequest]);

  const runTournamentBackgroundSimulation = useCallback(
    (iterations = 1) => {
      let nextState = tournamentStateRef.current;
      if (!nextState) return null;
      const heroTableId =
        heroTableIdRef.current ?? heroTableMetaRef.current.tableId;
      const cycles = Math.max(1, Number(iterations) || 1);
      for (
        let i = 0;
        i < cycles && nextState && !nextState.isFinished;
        i += 1
      ) {
        nextState = simulateBackgroundTables(nextState, heroTableId, {
          maxHandsPerTable: 1,
          onHandSimulated: recordCpuHandForReplay,
        });
      }
      applyTournamentStateUpdate(nextState, { hydrate: true });
      return nextState;
    },
    [applyTournamentStateUpdate, recordCpuHandForReplay],
  );

  const flushAsync = (delay = 0) =>
    new Promise((resolve) => {
      setTimeout(resolve, delay);
    });

  const runHeroHandsForE2E = useCallback(
    async (hands = 1) => {
      const loops = Math.max(1, Number(hands) || 1);
      for (let i = 0; i < loops; i += 1) {
        if (mode !== "tournament-mtt" || tournamentStateRef.current?.isFinished)
          break;
        resolveHandImmediately();
        await flushAsync(FAST_FORWARD_SLEEP_MS);
        if (mode !== "tournament-mtt" || tournamentStateRef.current?.isFinished)
          break;
        startNextHand();
        await flushAsync(FAST_FORWARD_SLEEP_MS);
      }
      return tournamentStateRef.current;
    },
    [mode, resolveHandImmediately, startNextHand],
  );

  const forceHeroBustNow = useCallback(() => {
    if (mode !== "tournament-mtt") return tournamentStateRef.current;
    const state = tournamentStateRef.current;
    if (!state) return null;
    const heroId = heroTournamentPlayerIdRef.current;
    const heroPlayer = state.players?.[heroId];
    if (!heroPlayer || heroPlayer.busted || !heroPlayer.tableId) {
      return state;
    }
    if (typeof heroPlayer.seatIndex !== "number") {
      return state;
    }
    const summary = {
      handId: handIdRef.current ?? null,
      seatResults: [
        {
          seatIndex: heroPlayer.seatIndex,
          playerId: heroPlayer.id,
          stack: 0,
          startingStack: Math.max(0, Number(heroPlayer.stack) || 0),
        },
      ],
    };
    if (DEBUG_TOURNAMENT) {
      logMTT("PLACEMENT", {
        event: "hero-bust-forced",
        playerId: heroPlayer.id,
      });
    }
    const nextState = onTableHandCompleted(state, heroPlayer.tableId, summary);
    applyTournamentStateUpdate(nextState, {
      hydrate: true,
      suppressResultOverlay: true,
    });
    return nextState;
  }, [mode, applyTournamentStateUpdate]);

  const forceHeroChampionNow = useCallback(() => {
    if (mode !== "tournament-mtt") return tournamentStateRef.current;
    let nextState = tournamentStateRef.current;
    if (!nextState) return null;
    const heroId = heroTournamentPlayerIdRef.current;
    const opponentIds = Object.values(nextState.players ?? {})
      .filter((player) => player && player.id !== heroId && !player.busted)
      .map((player) => player.id);
    let handIndex = Math.max(0, Number(nextState.abstractHandCounter) || 0) + 1;

    for (const opponentId of opponentIds) {
      const opponent = nextState.players?.[opponentId];
      if (!opponent || opponent.busted || !opponent.tableId) continue;
      nextState = onTableHandCompleted(nextState, opponent.tableId, {
        handIndex,
        seatResults: [
          {
            seatIndex: opponent.seatIndex ?? 0,
            playerId: opponent.id,
            startingStack: Math.max(0, Number(opponent.stack) || 0),
            stack: 0,
          },
        ],
      });
      handIndex += 1;
      if (nextState.isFinished) break;
    }

    applyTournamentStateUpdate(nextState, { hydrate: true });
    return nextState;
  }, [mode, applyTournamentStateUpdate]);

  const fastForwardMTTComplete = useCallback(
    async ({ suppressResultOverlay = false } = {}) => {
      if (mode !== "tournament-mtt") return tournamentStateRef.current;
      let nextState = tournamentStateRef.current;
      if (!nextState) return null;
      const MAX_LOOPS = 256;
      let loop = 0;
      while (nextState && !nextState.isFinished && loop < MAX_LOOPS) {
        nextState = simulateBackgroundTables(nextState, null, {
          maxHandsPerTable: 6,
          onHandSimulated: recordCpuHandForReplay,
        });
        loop += 1;
      }
      if (!nextState) {
        return null;
      }
      if (!nextState.isFinished && loop >= MAX_LOOPS) {
        if (DEBUG_TOURNAMENT) {
          logMTT("CPU", { event: "fast-forward-loop-guard", loops: loop });
        }
      } else if (nextState.isFinished) {
        computePayouts(nextState);
      }
      applyTournamentStateUpdate(nextState, {
        hydrate: true,
        suppressResultOverlay,
      });
      await flushAsync(FAST_FORWARD_SLEEP_MS);
      return nextState;
    },
    [mode, applyTournamentStateUpdate, recordCpuHandForReplay],
  );

  useEffect(() => {
    fastForwardMTTCompleteRef.current = fastForwardMTTComplete;
  }, [fastForwardMTTComplete]);

  const drawSelectedRef = useRef(() => {});
  drawSelectedRef.current = drawSelected;

  useEffect(() => {
    const forceHeroDraw = () => drawSelectedRef.current();
    const forceSeatDrawForTest = (seat = turn, payload = {}) => {
      const canonicalPhase =
        phaseRef.current ??
        engineStateRef.current?.phase ??
        controllerUiSnapshotState?.phase ??
        phase;
      const snapshotPhase =
        engineStateRef.current?.phase ??
        controllerUiSnapshotState?.phase ??
        canonicalPhase;
      if (canonicalPhase !== "DRAW" && snapshotPhase !== "DRAW") return false;
      if (typeof seat !== "number") return false;
      const basePlayers = (playersRef.current ?? players ?? [])
        .map(clonePlayerState)
        .filter(Boolean);
      const actor = basePlayers[seat];
      if (!actor || !isSeatEligibleForDraw(actor)) return false;
      const drawIndexes = Array.isArray(payload?.discardIndexes)
        ? payload.discardIndexes
        : [];
      const forcedPlayers = basePlayers.map((player, index) =>
        index === seat
          ? {
              ...player,
              hasDrawn: true,
              hasActedThisRound: true,
              lastDrawCount: drawIndexes.length,
              lastAction:
                drawIndexes.length === 0
                  ? "Pat"
                  : `DRAW(${drawIndexes.length})`,
            }
          : player,
      );
      setPlayerSnapshot(forcedPlayers);
      logAction(seat, forcedPlayers[seat]?.lastAction ?? "Pat");
      recordActionToLog({
        phase: "DRAW",
        round: drawRound + 1,
        seat,
        playerState: forcedPlayers[seat],
        type: forcedPlayers[seat]?.lastAction ?? "Pat",
        stackBefore: actor.stack,
        stackAfter: forcedPlayers[seat]?.stack ?? actor.stack,
        betBefore: actor.betThisRound,
        betAfter: forcedPlayers[seat]?.betThisRound ?? actor.betThisRound,
        raiseCountTable: raiseCountThisRound,
        metadata: {
          drawInfo: {
            drawCount: drawIndexes.length,
            drawIndexes,
            before: Array.isArray(actor.hand) ? [...actor.hand] : [],
            after: Array.isArray(forcedPlayers[seat]?.hand)
              ? [...forcedPlayers[seat].hand]
              : [],
            source: "e2e-force-seat-draw",
          },
        },
      });
      const nextSeat = findNextDrawActorSeat(forcedPlayers, seat + 1);
      const snapshot = {
        ...applyDeckSnapshot({
          players: forcedPlayers,
          pots: potsRef.current ?? pots,
          nextTurn: nextSeat ?? null,
          turn: nextSeat ?? null,
          metadata: {
            currentBet,
            betHead,
            lastAggressor,
            actingPlayerIndex: nextSeat ?? null,
          },
        }),
        variantId: gameVariantRef.current,
        gameVariant: gameVariantRef.current,
        handId: handIdRef.current,
      };
      if (nextSeat !== null) {
        syncEngineSnapshot(snapshot);
        setTurn(nextSeat);
      } else {
        forceFinishRoundRef.current({
          reason: "e2e-force-seat-draw-complete",
          phaseOverride: "DRAW",
          playersSnapshot: forcedPlayers,
        });
      }
      return snapshot;
    };
    e2eDriverApiRef.current = {
      setupCashRebuyTerminalFixtureForTest: () => {
        const source = buildCashNextHandSnapshot(
          (playersRef.current ?? players ?? [])
            .map(clonePlayerState)
            .filter(Boolean),
        );
        const terminalPlayers = source.map((player, seat) => {
          if (seat === 3) {
            return {
              ...player,
              stack: 3500,
              folded: false,
              hasFolded: false,
              allIn: false,
              isBusted: false,
              busted: false,
              seatOut: false,
              lastAction: "",
            };
          }
          return {
            ...player,
            stack: 0,
            folded: seat !== 0,
            hasFolded: seat !== 0,
            allIn: true,
            isBusted: seat !== 0,
            busted: seat !== 0,
            seatOut: seat !== 0,
            lastAction: seat === 0 ? "Call" : "OUT",
          };
        });
        const winner = {
          seat: 3,
          seatIndex: 3,
          name: terminalPlayers[3]?.name ?? "Sora",
          amount: 30,
          payout: 30,
        };
        playersRef.current = terminalPlayers;
        setPlayers(terminalPlayers);
        finishHand({
          playersSnapshot: terminalPlayers,
          totalPot: 30,
          summary: [
            {
              potIndex: 0,
              potAmount: 30,
              eligible: [0, 3],
              payouts: [winner],
            },
          ],
          precomputedResult: {
            handId: handIdRef.current,
            pot: 30,
            winners: [winner],
            potDetails: [
              { potIndex: 0, potAmount: 30, winners: [winner] },
            ],
          },
        });
        return terminalPlayers;
      },
      forceSeatAction: (seat, payload = {}) =>
        queueForcedSeatAction(seat, { ...payload, __forceInstant: true }),
      forceControllerAction: (seat, payload = {}) => {
        lastControllerActionFailureRef.current = null;
        const outcome = tryControllerBetAction({
          actionType: payload?.type ?? "check",
          amount: payload?.amount ?? 0,
          seatIndex: seat,
          metadata: { ...payload, __forceInstant: true },
        });
        if (outcome?.snapshot) {
          syncLegacyFromControllerSnapshot(outcome.snapshot, {
            seatIndex: seat,
          });
          return outcome.snapshot;
        }
        if (String(payload?.type ?? "").toLowerCase() === "draw") {
          const drawSnapshot = forceSeatDrawForTest(seat, payload);
          if (drawSnapshot) {
            lastControllerActionFailureRef.current = null;
            return drawSnapshot;
          }
        }
        if (outcome?.rejected) {
          lastControllerActionFailureRef.current = {
            seat,
            payload,
            code: outcome.code ?? null,
            message: outcome.message ?? "action rejected",
            events: Array.isArray(outcome.events) ? outcome.events : [],
          };
          return null;
        }
        lastControllerActionFailureRef.current = {
          seat,
          payload,
          code: "no-snapshot",
          message: "controller action returned no snapshot",
          events: [],
        };
        return null;
      },
      getLastControllerActionFailure: () =>
        lastControllerActionFailureRef.current,
      getControllerDebug: () => {
        const sessionController = sessionControllerRef.current;
        const sessionState = sessionControllerStateRef.current;
        const gameController = gameControllerRef.current;
        const sessionEngineState = sessionState?.engineState ?? null;
        return {
          mode,
          gameVariant,
          normalizedGameVariant,
          isControllerDrivenSingleTable,
          hasSessionController: Boolean(sessionController),
          hasSessionState: Boolean(sessionState),
          sessionControllerName: sessionController?.constructor?.name ?? null,
          sessionVariantId:
            sessionController?.__appVariantId ??
            sessionController?.variantId ??
            null,
          sessionHandId:
            sessionEngineState?.handId ??
            sessionState?.snapshot?.handId ??
            null,
          sessionStreet:
            sessionEngineState?.street ??
            sessionState?.snapshot?.street ??
            null,
          sessionActor:
            sessionEngineState?.actingPlayerIndex ??
            sessionState?.snapshot?.actingPlayerIndex ??
            null,
          gameControllerName: gameController?.constructor?.name ?? null,
          controllerVariantRef: controllerVariantRef.current,
          gameControllerVariantId:
            gameController?.__appVariantId ?? gameController?.variantId ?? null,
          engineStateVariantId:
            engineStateRef.current?.variantId ??
            engineStateRef.current?.gameVariant ??
            engineStateRef.current?.gameId ??
            null,
          controllerUiSnapshotVariantId:
            controllerUiSnapshotState?.variantId ??
            controllerUiSnapshotState?.gameVariant ??
            controllerUiSnapshotState?.gameId ??
            null,
        };
      },
      getCrossVariantStateAudit: (context = {}) => {
        const controller = gameControllerRef.current;
        const sessionController = sessionControllerRef.current;
        const sessionState = sessionControllerStateRef.current;
        let controllerSnapshotForAudit = null;
        try {
          if (
            sessionController &&
            sessionState &&
            typeof sessionController.getUiSnapshot === "function"
          ) {
            controllerSnapshotForAudit =
              sessionController.getUiSnapshot(sessionState);
          } else if (
            controller &&
            typeof controller.getSnapshot === "function"
          ) {
            controllerSnapshotForAudit = controller.getSnapshot();
          } else if (
            controller &&
            typeof controller.getUiSnapshot === "function"
          ) {
            controllerSnapshotForAudit = controller.getUiSnapshot();
          }
        } catch {
          controllerSnapshotForAudit = null;
        }
        const row = {
          previousVariant: context?.previousVariant ?? null,
          nextVariant: gameVariantRef.current,
          previousMode: context?.previousMode ?? null,
          nextMode: mode,
          previousHandId: context?.previousHandId ?? null,
          newHandId:
            controllerSnapshotForAudit?.handId ??
            engineStateRef.current?.handId ??
            handIdRef.current ??
            null,
          currentVariant: gameVariantRef.current,
          mode,
          controllerClass: controller?.constructor?.name ?? null,
          controllerVariantRef: controllerVariantRef.current,
          gameControllerVariantId:
            controller?.__appVariantId ?? controller?.variantId ?? null,
          sessionControllerClass: sessionController?.constructor?.name ?? null,
          sessionVariantId:
            sessionController?.__appVariantId ??
            sessionController?.variantId ??
            null,
          controllerSnapshotVariantId:
            controllerSnapshotForAudit?.variantId ??
            controllerSnapshotForAudit?.gameVariant ??
            controllerSnapshotForAudit?.gameId ??
            null,
          engineStateVariantId:
            engineStateRef.current?.variantId ??
            engineStateRef.current?.gameVariant ??
            engineStateRef.current?.gameId ??
            null,
          phase,
          drawRound,
          betRound: betRoundIndex,
          currentBet,
          nextTurn: turn,
          actingPlayerIndex:
            controllerSnapshotForAudit?.metadata?.actingPlayerIndex ??
            engineStateRef.current?.metadata?.actingPlayerIndex ??
            null,
          snapshot: controllerSnapshotForAudit,
          players: controllerSnapshotForAudit?.players ?? null,
        };
        return {
          ...row,
          leakAudit: assertNoCrossVariantStateLeak(row),
        };
      },
      forceMarkSeatFoldedForTest: (seat = 0) => {
        const snap = (playersRef.current ?? players ?? [])
          .map(clonePlayerState)
          .filter(Boolean);
        if (!snap[seat]) return false;
        snap[seat] = {
          ...snap[seat],
          folded: true,
          hasFolded: true,
          hasActedThisRound: true,
          hasActedThisStreet: true,
          lastAction: "Fold",
        };
        playersRef.current = snap;
        setPlayers(snap);
        return true;
      },
      setupBadugiWaitingFreezeFixtureForTest: () => {
        const base = (playersRef.current ?? players ?? [])
          .map(clonePlayerState)
          .filter(Boolean);
        const names = ["You", "Mina", "Ren", "Kai", "Ari", "Bo"];
        const nextPlayers = Array.from(
          { length: Math.max(6, base.length || NUM_PLAYERS) },
          (_, seat) => {
            const existing = base[seat] ?? {};
            const folded = seat !== 0;
            return {
              ...existing,
              seatIndex: seat,
              seat,
              name: existing.name ?? names[seat] ?? `P${seat + 1}`,
              stack: seat === 0 ? 934 : 0,
              hand:
                Array.isArray(existing.hand) && existing.hand.length
                  ? existing.hand
                  : ["As", "2h", "3c", "4d"],
              folded,
              hasFolded: folded,
              allIn: false,
              seatOut: false,
              isBusted: false,
              isActiveInGame: true,
              betThisRound: seat === 0 ? 21 : 0,
              bet: seat === 0 ? 21 : 0,
              totalInvested: seat === 0 ? 21 : 0,
              hasActedThisRound: true,
              hasActedThisStreet: true,
              hasDrawn: false,
              lastAction: folded ? "Fold" : "Call",
            };
          },
        );
        const fixturePots = [{ amount: 45, eligible: [0] }];
        const fixtureHandId = "PHYSICAL-MOBILE-BADUGI-WAITING-001-fixture";
        playersRef.current = nextPlayers;
        potsRef.current = fixturePots;
        handIdRef.current = fixtureHandId;
        handCountRef.current = 5;
        drawRoundTracker.current = 2;
        betRoundTracker.current = 2;
        setPlayers(nextPlayers);
        setPots(fixturePots);
        setPhase("BET");
        setDrawRoundValue(2);
        setBetRoundIndex(2);
        setCurrentBet(21);
        setTurn(0);
        setTransitioning(false);
        transitioningRef.current = false;
        const snapshot = {
          variantId: "badugi",
          handId: fixtureHandId,
          phase: "BET",
          street: "BET",
          drawRound: 2,
          drawRoundIndex: 2,
          betRound: 2,
          betRoundIndex: 2,
          currentBet: 21,
          pot: 66,
          pots: fixturePots,
          players: nextPlayers,
          currentActor: 0,
          nextTurn: 0,
          turn: 0,
          metadata: {
            actingPlayerIndex: 0,
            currentBet: 21,
            betHead: 0,
            handId: fixtureHandId,
          },
        };
        engineStateRef.current = snapshot;
        setEngineState(snapshot);
        return snapshot;
      },
      setupBadugiBetToDrawFixtureForTest: ({ finish = false } = {}) => {
        const base = (playersRef.current ?? players ?? [])
          .map(clonePlayerState)
          .filter(Boolean);
        const names = ["You", "Mina", "Ren", "Kai", "Ari", "Bo"];
        const nextPlayers = Array.from(
          { length: Math.max(6, base.length || NUM_PLAYERS) },
          (_, seat) => {
            const existing = base[seat] ?? {};
            const folded = seat > 1;
            return {
              ...existing,
              seatIndex: seat,
              seat,
              name: existing.name ?? names[seat] ?? `P${seat + 1}`,
              stack: folded ? 0 : seat === 0 ? 934 : 420,
              hand:
                Array.isArray(existing.hand) && existing.hand.length
                  ? existing.hand
                  : ["As", "2h", "3c", "4d"],
              folded,
              hasFolded: folded,
              allIn: false,
              seatOut: false,
              isBusted: false,
              isActiveInGame: true,
              betThisRound: folded ? 0 : 21,
              bet: folded ? 0 : 21,
              totalInvested: folded ? 0 : 21,
              hasActedThisRound: true,
              hasActedThisStreet: true,
              hasDrawn: false,
              lastAction: folded ? "Fold" : "Call",
            };
          },
        );
        const fixturePots = [{ amount: 42, eligible: [0, 1] }];
        const fixtureHandId = "BADUGI-BET-DRAW-TRANSITION-001-fixture";
        playersRef.current = nextPlayers;
        potsRef.current = fixturePots;
        handIdRef.current = fixtureHandId;
        handCountRef.current = 5;
        drawRoundTracker.current = 2;
        betRoundTracker.current = 2;
        setPlayers(nextPlayers);
        setPots(fixturePots);
        setPhase("BET");
        setDrawRoundValue(2);
        setBetRoundIndex(2);
        setCurrentBet(21);
        setTurn(null);
        setTransitioning(false);
        transitioningRef.current = false;
        const snapshot = {
          variantId: "badugi",
          handId: fixtureHandId,
          phase: "BET",
          street: "BET",
          drawRound: 2,
          drawRoundIndex: 2,
          betRound: 2,
          betRoundIndex: 2,
          currentBet: 21,
          pot: 66,
          pots: fixturePots,
          players: nextPlayers,
          currentActor: null,
          nextTurn: null,
          turn: null,
          metadata: {
            actingPlayerIndex: null,
            currentBet: 21,
            betHead: null,
            handId: fixtureHandId,
          },
        };
        engineStateRef.current = snapshot;
        setEngineState(snapshot);
        if (finish) {
          finishBetRoundFrom({
            players: nextPlayers,
            pots: fixturePots,
            setPlayers,
            setPots,
            drawRound: 2,
            setDrawRound: setDrawRoundValue,
            setPhase,
            setTurn,
            dealerIdx,
            NUM_PLAYERS,
            MAX_DRAWS,
            runShowdown,
            dealNewHand: (seat, handSnapshot) =>
              startNextHandRef.current({
                dealerOverride: seat,
                prevPlayers: handSnapshot,
              }),
            setShowNextButton,
            setBetHead,
            onPhaseTransition: logPhaseTransition,
            onShowdownEntered: logShowdownEvent,
          });
        }
        return snapshot;
      },
      setupBadugiTournamentCpuDrawFixtureForTest: () => {
        const base = (playersRef.current ?? players ?? [])
          .map(clonePlayerState)
          .filter(Boolean);
        const names = ["You", "Mina", "Ren", "Kai", "Ari", "Bo"];
        const nextPlayers = Array.from(
          { length: Math.max(6, base.length || NUM_PLAYERS) },
          (_, seat) => {
            const existing = base[seat] ?? {};
            const folded = seat > 2;
            return {
              ...existing,
              seatIndex: seat,
              seat,
              name: existing.name ?? names[seat] ?? `P${seat + 1}`,
              stack: folded ? 0 : 4980,
              hand:
                Array.isArray(existing.hand) && existing.hand.length
                  ? existing.hand
                  : ["As", "2h", "3c", "4d"],
              folded,
              hasFolded: folded,
              allIn: false,
              seatOut: false,
              isBusted: false,
              isActiveInGame: true,
              betThisRound: 0,
              bet: 0,
              totalInvested: folded ? 0 : 20,
              hasActedThisRound: folded,
              hasActedThisStreet: folded,
              hasDrawn: seat < 2,
              lastAction: folded ? "Fold" : seat < 2 ? "Pat" : "",
            };
          },
        );
        const fixturePots = [{ amount: 60, eligible: [0, 1, 2] }];
        const fixtureHandId = "BADUGI-DRAW1-CPU-ACTION-001-fixture";
        playersRef.current = nextPlayers;
        potsRef.current = fixturePots;
        handIdRef.current = fixtureHandId;
        handCountRef.current = 1;
        drawRoundTracker.current = 1;
        betRoundTracker.current = 1;
        setPlayers(nextPlayers);
        setPots(fixturePots);
        setPhase("DRAW");
        setDrawRoundValue(1);
        setBetRoundIndex(1);
        setCurrentBet(0);
        setTurn(2);
        setTransitioning(false);
        transitioningRef.current = false;
        const snapshot = {
          variantId: "badugi",
          handId: fixtureHandId,
          phase: "DRAW",
          street: "DRAW",
          drawRound: 1,
          drawRoundIndex: 1,
          betRound: 1,
          betRoundIndex: 1,
          currentBet: 0,
          pot: 60,
          pots: fixturePots,
          players: nextPlayers,
          currentActor: 2,
          nextTurn: 2,
          turn: 2,
          metadata: {
            actingPlayerIndex: 2,
            currentBet: 0,
            betHead: null,
            handId: fixtureHandId,
          },
        };
        engineStateRef.current = snapshot;
        setEngineState(snapshot);
        syncEngineSnapshot(snapshot);
        return snapshot;
      },
      setupBadugiHandShapeContaminationFixtureForTest: () => {
        const stalePlayers = Array.from({ length: NUM_PLAYERS }, (_, seat) => ({
          seatIndex: seat,
          seat,
          name: seat === 0 ? "You" : `CPU ${seat + 1}`,
          stack: 500,
          hand: ["AS", "2H", "3C", "4D", "5S"],
          folded: false,
          hasFolded: false,
          allIn: false,
          seatOut: false,
          isBusted: false,
          isActiveInGame: true,
          betThisRound: 0,
          totalInvested: 0,
          hasDrawn: false,
          hasActedThisRound: false,
        }));
        const staleSnapshot = {
          variantId: "badugi",
          gameVariant: "badugi",
          handId: "BADUGI-HAND-SHAPE-001-fixture",
          phase: "DRAW",
          street: "DRAW",
          drawRound: 1,
          drawRoundIndex: 1,
          betRound: 1,
          betRoundIndex: 1,
          currentBet: 0,
          pot: 30,
          pots: [{ amount: 30, eligible: [0, 1, 2, 3, 4, 5] }],
          players: stalePlayers,
          currentActor: 0,
          nextTurn: 0,
          turn: 0,
          metadata: {
            actingPlayerIndex: 0,
            handId: "BADUGI-HAND-SHAPE-001-fixture",
          },
        };
        const shapeAudit = assertNoHandShapeContamination({
          variantId: "badugi",
          snapshot: staleSnapshot,
        });
        syncEngineSnapshot(staleSnapshot);
        return {
          staleSnapshot,
          shapeAudit,
          acceptedEngineHandLengths: (
            engineStateRef.current?.players ?? []
          ).map((player) => player?.hand?.length ?? 0),
        };
      },
      setupBadugiFoldedDrawFreezeFixtureForTest: () => {
        const nextPlayers = Array.from({ length: NUM_PLAYERS }, (_, seat) => {
          const folded = seat === 0 || seat > 1;
          return {
            seatIndex: seat,
            seat,
            name: seat === 0 ? "You" : seat === 1 ? "Sora" : `CPU ${seat + 1}`,
            stack: folded ? 0 : 500,
            hand: ["AS", "2H", "3C", "4D"],
            folded,
            hasFolded: folded,
            allIn: false,
            seatOut: false,
            isBusted: false,
            isActiveInGame: true,
            betThisRound: 0,
            totalInvested: folded ? 0 : 20,
            hasDrawn: false,
            hasActedThisRound: folded,
            lastAction: folded ? "Fold" : "",
          };
        });
        const snapshot = {
          variantId: "badugi",
          gameVariant: "badugi",
          handId: "BADUGI-FOLD-DRAW-FREEZE-001-fixture",
          phase: "DRAW",
          street: "DRAW",
          drawRound: 2,
          drawRoundIndex: 2,
          betRound: 2,
          betRoundIndex: 2,
          currentBet: 0,
          pot: 66,
          pots: [{ amount: 66, eligible: [1] }],
          players: nextPlayers,
          currentActor: 0,
          nextTurn: 0,
          turn: 0,
          metadata: {
            actingPlayerIndex: 0,
            handId: "BADUGI-FOLD-DRAW-FREEZE-001-fixture",
          },
        };
        playersRef.current = nextPlayers;
        setPlayers(nextPlayers);
        potsRef.current = snapshot.pots;
        setPots(snapshot.pots);
        setPhase("DRAW");
        setDrawRoundValue(2);
        setBetRoundIndex(2);
        setCurrentBet(0);
        setTurn(0);
        syncEngineSnapshot(snapshot);
        return engineStateRef.current ?? snapshot;
      },
      setupTournamentBustedSeatDisplayFixtureForTest: () => {
        setMode("tournament-mtt");
        modeRef.current = "tournament-mtt";
        gameVariantRef.current = "badugi";
        setGameVariant("badugi");
        controllerVariantRef.current = "badugi";
        const nextPlayers = Array.from({ length: NUM_PLAYERS }, (_, seat) => {
          const eliminated = seat === 2 || seat === 4;
          const folded = eliminated || seat === 3;
          return {
            seatIndex: seat,
            seat,
            name:
              seat === 0
                ? "You"
                : seat === 2
                  ? "Mina"
                  : seat === 4
                    ? "Ren"
                    : `CPU ${seat + 1}`,
            tournamentPlayerId:
              seat === 0 ? HERO_TOURNAMENT_PLAYER_ID : `cpu-${seat}`,
            stack: eliminated ? 0 : seat === 5 ? 220 : 500,
            hand: ["AS", "2H", "3C", "4D"],
            folded,
            hasFolded: folded,
            allIn: seat === 5,
            seatOut: eliminated,
            isBusted: eliminated,
            isActiveInGame: !eliminated,
            finishPlace: seat === 2 ? 16 : seat === 4 ? 15 : null,
            betThisRound: eliminated ? 0 : seat === 5 ? 220 : 20,
            totalInvested: eliminated ? 0 : 20,
            hasDrawn: false,
            hasActedThisRound: folded,
            lastAction: eliminated
              ? "BUSTED"
              : folded
                ? "Fold"
                : seat === 5
                  ? "ALL-IN"
                  : "",
          };
        });
        const snapshot = {
          variantId: "badugi",
          gameVariant: "badugi",
          handId: "TOUR-SEAT-LIFECYCLE-001-fixture",
          phase: "BET",
          street: "BET",
          drawRound: 1,
          drawRoundIndex: 1,
          betRound: 1,
          betRoundIndex: 1,
          currentBet: 20,
          pot: 90,
          pots: [{ amount: 90, eligible: [0, 1, 3, 5] }],
          players: nextPlayers,
          currentActor: 1,
          nextTurn: 1,
          turn: 1,
          metadata: {
            actingPlayerIndex: 1,
            handId: "TOUR-SEAT-LIFECYCLE-001-fixture",
          },
        };
        playersRef.current = nextPlayers;
        setPlayers(nextPlayers);
        potsRef.current = snapshot.pots;
        setPots(snapshot.pots);
        setPhase("BET");
        setDrawRoundValue(1);
        setBetRoundIndex(1);
        setCurrentBet(20);
        setTurn(1);
        setTournamentHudState(
          attachVariantLabels({
            title: "Badugi Tournament",
            currentLevel: 1,
            playersRemaining: 4,
            totalEntrants: 6,
            playersRemainingText: "Players Remaining: 4 / 6",
          }),
        );
        syncEngineSnapshot(snapshot);
        return engineStateRef.current ?? snapshot;
      },
      setupMobileTournamentHeroActionFixtureForTest: ({
        variantId = "badugi",
      } = {}) => {
        // Keep layout/clickability fixtures deterministic. A controller timer
        // from the live table can otherwise advance the actor while WebKit is
        // collecting geometry, starving the browser main thread in CI.
        e2eStaticMobileFixtureRef.current = true;
        const normalizedVariant = String(variantId || "badugi");
        const isBadugiFixture = normalizedVariant.toLowerCase() === "badugi";
        const catalogVariant = VARIANT_CATALOG.find(
          (entry) =>
            String(entry?.id ?? "").toLowerCase() ===
              normalizedVariant.toLowerCase() ||
            String(entry?.engineKey ?? "").toLowerCase() ===
              normalizedVariant.toLowerCase(),
        );
        const thirdStreet = catalogVariant?.stud?.thirdStreet ?? null;
        const initialHandCardCount = thirdStreet
          ? Math.max(
              0,
              Number(thirdStreet.down ?? 0) + Number(thirdStreet.up ?? 0),
            )
          : Math.max(1, Number(catalogVariant?.holeCards ?? 4) || 4);
        const heroHand = [
          "AS",
          "2H",
          "3C",
          "4D",
          "5S",
          "6H",
          "7C",
          "8D",
          "9S",
          "10H",
          "JC",
          "QD",
          "KS",
        ].slice(0, initialHandCardCount);
        setMode("tournament-mtt");
        modeRef.current = "tournament-mtt";
        gameVariantRef.current = normalizedVariant;
        setGameVariant(normalizedVariant);
        controllerVariantRef.current = normalizedVariant;
        const nextPlayers = Array.from({ length: NUM_PLAYERS }, (_, seat) => ({
          seatIndex: seat,
          seat,
          name:
            seat === 0
              ? (heroProfile?.name ?? "You")
              : (["Sora", "Mina", "Ren", "Hana", "Jun"][seat - 1] ??
                `CPU ${seat + 1}`),
          tournamentPlayerId:
            seat === 0 ? HERO_TOURNAMENT_PLAYER_ID : `cpu-${seat}`,
          stack: seat === 0 ? 600 : 500,
          hand:
            seat === 0 || isBadugiFixture
              ? heroHand
              : heroHand.map((card, idx) => `${card}-${seat}-${idx}`),
          folded: false,
          hasFolded: false,
          allIn: false,
          seatOut: false,
          isBusted: false,
          isActiveInGame: true,
          betThisRound: seat === 0 ? 0 : seat === 1 ? 10 : seat === 2 ? 20 : 0,
          betThisStreet: seat === 0 ? 0 : seat === 1 ? 10 : seat === 2 ? 20 : 0,
          committedThisStreet:
            seat === 0 ? 0 : seat === 1 ? 10 : seat === 2 ? 20 : 0,
          bet: seat === 0 ? 0 : seat === 1 ? 10 : seat === 2 ? 20 : 0,
          totalInvested: seat === 0 ? 0 : seat === 1 ? 10 : seat === 2 ? 20 : 0,
          hasDrawn: false,
          hasActedThisRound: seat === 1 || seat === 2,
          lastAction: seat === 1 ? "SB 10" : seat === 2 ? "BB 20" : "",
        }));
        const snapshot = {
          variantId: normalizedVariant,
          gameVariant: normalizedVariant,
          handId: `UI-MOBILE-TOURNAMENT-LANDSCAPE-001-${normalizedVariant}`,
          phase: "BET",
          street: "BET",
          drawRound: 0,
          drawRoundIndex: 0,
          betRound: 0,
          betRoundIndex: 0,
          currentBet: 20,
          pot: 30,
          pots: [{ amount: 30, eligible: [0, 1, 2, 3, 4, 5] }],
          players: nextPlayers,
          dealerIdx: 0,
          buttonSeat: 0,
          smallBlindSeat: 1,
          bigBlindSeat: 2,
          currentActor: 0,
          nextTurn: 0,
          turn: 0,
          metadata: {
            actingPlayerIndex: 0,
            dealerIdx: 0,
            handId: `UI-MOBILE-TOURNAMENT-LANDSCAPE-001-${normalizedVariant}`,
          },
        };
        // The live controller that created the table may still own an async
        // actor loop. A timer guard alone is not enough because controller
        // snapshots can independently overwrite this fixture on a slow
        // browser. Replace it with a read-only controller for this E2E-only
        // path so every geometry read observes the same Hero turn.
        try {
          gameControllerRef.current?.destroy?.();
          gameControllerRef.current?.dispose?.();
        } catch (error) {
          console.warn("[E2E] mobile fixture controller disposal failed", error);
        }
        const staticControllerVariant = normalizeAppVariantId(normalizedVariant);
        gameControllerRef.current = {
          __appVariantId: staticControllerVariant,
          getSnapshot: () => snapshot,
          getUiSnapshot: () => snapshot,
          updateConfig: () => {},
          updateTableConfig: () => {},
          destroy: () => {},
          dispose: () => {},
        };
        controllerVariantRef.current = staticControllerVariant;
        sessionControllerRef.current = null;
        sessionControllerStateRef.current = null;
        playersRef.current = nextPlayers;
        setPlayers(nextPlayers);
        potsRef.current = snapshot.pots;
        setPots(snapshot.pots);
        setPhase("BET");
        setDrawRoundValue(0);
        setBetRoundIndex(0);
        setCurrentBet(20);
        setTurn(0);
        setTournamentHudState(
          attachVariantLabels({
            title: `${isBadugiFixture ? "Badugi" : normalizedVariant} Tournament`,
            currentLevel: 1,
            playersRemaining: 6,
            totalEntrants: 6,
            playersRemainingText: "Players Remaining: 6 / 6",
          }),
        );
        syncEngineSnapshot(snapshot);
        return engineStateRef.current ?? snapshot;
      },
      setupTournamentReviewOverlayFixtureForTest: ({
        status = "summary",
        variantId = "badugi",
        withReplayTarget = true,
      } = {}) => {
        const normalizedVariant = String(variantId || "badugi");
        const tournamentId = `t-review-${normalizedVariant}`;
        const buildFixtureHand = ({
          handId,
          heroNet,
          pot,
          phase = "BET",
          action = "call",
          actionSeq = 1,
          busted = false,
          showdown = false,
        }) => ({
          handId,
          tournamentId,
          variantId: normalizedVariant,
          startedAt: Date.now() - 1000,
          endedAt: Date.now(),
          heroNet,
          pot,
          totalPot: pot,
          heroBusted: busted,
          showdown,
          seats: [
            {
              seat: 0,
              name: heroProfile?.name ?? "You",
              isHero: true,
              initialStack: 1000,
              stack: Math.max(0, 1000 + heroNet),
              busted,
              actions: [
                {
                  seq: actionSeq,
                  street: phase,
                  type: action,
                  amount: Math.max(0, action === "draw" ? 0 : Math.abs(heroNet)),
                  stackBefore: 1000,
                  stackAfter: Math.max(0, 1000 + heroNet),
                  legalActions: ["fold", "call", "raise"],
                },
              ],
            },
            { seat: 1, name: "Sora", initialStack: 1000, stack: 1000 },
          ],
          events: [
            { type: "HAND_START", timestamp: Date.now() - 900 },
            {
              type: phase === "DRAW" ? "DRAW_ACTION" : "BET_ACTION",
              seat: 0,
              action,
              amount: Math.max(0, action === "draw" ? 0 : Math.abs(heroNet)),
              actionSeq,
              timestamp: Date.now() - 700,
            },
            ...(showdown ? [{ type: "SHOWDOWN", timestamp: Date.now() - 500 }] : []),
            {
              type: "HAND_END",
              totalPot: pot,
              winners: heroNet >= 0 ? [{ seat: 0, amount: pot }] : [{ seat: 1, amount: pot }],
              timestamp: Date.now() - 300,
            },
          ],
        });
        const hands =
          status === "insufficient_logs"
            ? []
            : [
                buildFixtureHand({
                  handId: "t-review-bust",
                  heroNet: -320,
                  pot: 640,
                  action: "call",
                  actionSeq: 2,
                  busted: true,
                }),
                buildFixtureHand({
                  handId: "t-review-win",
                  heroNet: 480,
                  pot: 760,
                  action: "raise",
                  actionSeq: 3,
                  showdown: true,
                }),
                buildFixtureHand({
                  handId: "t-review-draw",
                  heroNet: 80,
                  pot: 220,
                  phase: "DRAW",
                  action: "draw",
                  actionSeq: 4,
                }),
              ];
        const placements = [
          {
            id: heroTournamentPlayerIdRef.current,
            place: 2,
            name: heroProfile?.name ?? "You",
            stack: 0,
            payout: 300,
          },
          { id: "cpu-1", place: 1, name: "Sora", stack: 2200, payout: 700 },
          { id: "cpu-2", place: 3, name: "Mina", stack: 0, payout: 0 },
        ];
        const review = buildTournamentReviewContract({
          language,
          tournament: {
            id: tournamentId,
            tournamentId,
            name: "E2E Tournament Review",
            gameVariant: normalizedVariant,
            buyIn: 100,
          },
          hands,
          placements,
          heroSeat: 0,
          heroPlayerId: heroTournamentPlayerIdRef.current,
          hasAuth: authIsAuthenticated === true,
          requestState: status === "error" ? { error: "e2e_error" } : {},
        });
        const nextReview =
          withReplayTarget || !Array.isArray(review.keyHands)
            ? review
            : {
                ...review,
                keyHands: review.keyHands.map((hand) => ({
                  ...hand,
                  replayRef: null,
                })),
                replayRefs: [],
              };
        setMode("tournament-mtt");
        modeRef.current = "tournament-mtt";
        gameVariantRef.current = normalizedVariant;
        setGameVariant(normalizedVariant);
        controllerVariantRef.current = normalizedVariant;
        handHistoryBufferRef.current = hands.map(cloneHandHistory).filter(Boolean);
        setTournamentPlacements(placements);
        setTournamentTitle("E2E Tournament Review");
        setTournamentReview(nextReview);
        setTournamentOverlayVisible(true);
        setCurrentScreen("gameTournament");
        return {
          status,
          variantId: normalizedVariant,
          placements,
          review: nextReview,
        };
      },
      forceSequentialFolds,
      forceAllIn: forceAllInAction,
      setupFixedLimitCapFixtureForTest,
      forceHeroDraw,
      forceSeatDraw: forceSeatDrawForTest,
      forceFinishRoundForTest: (phaseOverride = null) => {
        const forcedPlayers = (playersRef.current ?? [])
          .map(clonePlayerState)
          .filter(Boolean);
        if ((phaseOverride ?? phaseRef.current ?? phase) === "BET") {
          const matchedBet = maxBetThisRound(forcedPlayers);
          forcedPlayers.forEach((player) => {
            if (
              !player ||
              player.folded ||
              player.hasFolded ||
              player.seatOut ||
              player.isBusted ||
              player.allIn
            )
              return;
            player.betThisRound = matchedBet;
            player.hasActedThisRound = true;
            player.lastAction =
              player.lastAction || (matchedBet > 0 ? "Call" : "Check");
          });
        }
        return forceFinishRound({
          reason: "e2e-force-finish-round",
          phaseOverride,
          playersSnapshot: forcedPlayers,
          potsSnapshot: potsRef.current,
          drawRoundIndex: drawRoundTracker.current,
          dealerIndex: dealerIdx,
        });
      },
      forceBadugiBetToDrawTransitionForTest: () => {
        const snap = (playersRef.current ?? [])
          .map(clonePlayerState)
          .filter(Boolean);
        finishBetRoundFrom({
          players: snap,
          pots: potsRef.current ?? [],
          setPlayers,
          setPots,
          drawRound: drawRoundTracker.current,
          setDrawRound: setDrawRoundValue,
          setPhase,
          setTurn,
          dealerIdx,
          NUM_PLAYERS,
          MAX_DRAWS,
          runShowdown,
          dealNewHand: (seat, snapshot) =>
            startNextHandRef.current({
              dealerOverride: seat,
              prevPlayers: snapshot,
            }),
          setShowNextButton,
          setBetHead,
          onPhaseTransition: logPhaseTransition,
          onShowdownEntered: logShowdownEvent,
        });
        return true;
      },
      resolveHandNow: resolveHandImmediately,
      dealNewHandNow: startNextHand,
      forceStaleCashResultPhaseForTest: () => {
        phaseRef.current = "BET";
        handSavedRef.current = false;
      },
      forceStaleTournamentRosterForTest: () => {
        const authority = tournamentStateRef.current;
        if (modeRef.current !== "tournament-mtt" || !authority || !handResultVisible) {
          return null;
        }
        const settled = hydrateHeroTableFromTournamentState(authority);
        if (!settled || !canContinueGame(settled.tablePlayers)) return null;
        const stale = settled.tablePlayers.map((player, seat) =>
          seat === 0 || player?.seatOut
            ? player
            : { ...player, stack: 0, allIn: true },
        );
        playersRef.current = stale;
        setPlayers(stale);
        return {
          authorityCanContinue: canContinueGame(settled.tablePlayers),
          localCanContinue: canContinueGame(stale),
        };
      },
      getNextHandDebug: () => {
        const roster = playersRef.current ?? players ?? [];
        return {
          dealing: dealingRef.current,
          phase: phaseRef.current ?? phase,
          renderedPhase: phase,
          handId: handIdRef.current,
          handCount: handCountRef.current,
          breakState: tournamentBreakStateRef.current,
          canContinue: canContinueGame(roster),
          activePlayers: roster.filter(
            (player) =>
              player &&
              !player.folded &&
              !player.hasFolded &&
              !player.seatOut &&
              !player.isBusted &&
              (Number(player.stack) > 0 || player.allIn),
          ).length,
        };
      },
      forceDealNewHandNow: () => {
        const nextHandNumber = handCountRef.current + 1;
        const success = dealNewHandRef.current(
          dealerIdx,
          playersRef.current,
          nextHandNumber,
        );
        if (success) {
          handCountRef.current = nextHandNumber;
        }
        return success;
      },
      setPlayerHands: applyCustomHands,
      getStateSnapshot: () => ({
        phase: tournamentHeroBustTerminal ? "TABLE_FINISHED" : phase,
        turn: tournamentHeroBustTerminal ? null : controllerTurn,
        drawRound,
        betRound: betRoundIndex,
        raiseCountThisRound,
        controllerRaiseCount:
          typeof gameControllerRef.current?.raiseCountThisStreet === "number"
            ? gameControllerRef.current.raiseCountThisStreet
            : null,
        dealerIdx,
        handId: handIdRef.current,
        handCount: handCountRef.current,
        blindLevelIndex: blindLevelIndexRef.current,
        handsInLevel: handsInLevelRef.current,
        smallBlind: SB,
        bigBlind: BB,
        ante: currentAnte,
        gameVariant: gameVariantRef.current,
        potTotal: totalPotRef.current,
        pots: (potsRef.current ?? pots ?? []).map((potEntry, potIndex) => ({
          potIndex,
          amount: potEntry?.amount ?? 0,
          eligible: Array.isArray(potEntry?.eligible)
            ? [...potEntry.eligible]
            : [],
        })),
        rotation: variantRotationRef.current
          ? {
              sequence: [...(variantRotationRef.current.sequence ?? [])],
              policy: variantRotationRef.current.policy,
              index: variantRotationRef.current.index,
              currentVariant: getCurrentVariant(variantRotationRef.current),
              nextVariant: getNextVariant(variantRotationRef.current),
            }
          : null,
        players: (playersRef.current ?? players ?? []).map(
          (player, seatIndex) => ({
            seatIndex,
            id:
              player?.id ??
              player?.playerId ??
              player?.tournamentPlayerId ??
              null,
            name: player?.name ?? null,
            stack: player?.stack ?? 0,
            bet:
              player?.betThisRound ??
              player?.betThisStreet ??
              player?.bet ??
              player?.committedThisStreet ??
              0,
            folded: Boolean(player?.folded || player?.hasFolded),
            allIn: Boolean(player?.allIn),
            seatOut: Boolean(player?.seatOut),
            isBusted: Boolean(player?.isBusted),
            isActiveInGame: player?.isActiveInGame !== false,
          }),
        ),
        controllerSnapshot: (() => {
          const controller = gameControllerRef.current;
          try {
            if (tournamentHeroBustTerminal) {
              const livePlayers = (playersRef.current ?? players ?? [])
                .map(clonePlayerState)
                .filter(Boolean);
              return {
                variantId: gameVariantRef.current,
                gameVariant: gameVariantRef.current,
                handId: handIdRef.current,
                phase: "TABLE_FINISHED",
                street: "TABLE_FINISHED",
                turn: null,
                nextTurn: null,
                currentActor: null,
                actingPlayerIndex: null,
                metadata: { actingPlayerIndex: null },
                players: livePlayers,
                pots: potsRef.current ?? pots ?? [],
                dealerIdx,
                dealerSeat: dealerIdx,
              };
            }
            const sessionController = sessionControllerRef.current;
            const sessionState = sessionControllerStateRef.current;
            const activeVariant = gameVariantRef.current;
            const activeMode = modeRef.current ?? mode;
            if (
              activeMode === "tournament-mtt" &&
              (normalizeAppVariantId(activeVariant) === APP_VARIANT_IDS.BADUGI ||
                isDrawLowballAppVariant(normalizeAppVariantId(activeVariant)))
            ) {
              const livePlayers = (playersRef.current ?? players ?? [])
                .map(clonePlayerState)
                .filter(Boolean);
              const liveTurn = resolveActionSeatWithFallback({
                phase,
                controllerTurn,
                legacyTurn: turn,
                players: livePlayers,
              });
              const liveCurrentBet = Math.max(
                Math.max(0, Number(currentBet) || 0),
                ...livePlayers.map((player) =>
                  Math.max(
                    0,
                    Number(
                      player?.betThisStreet ??
                        player?.betThisRound ??
                        player?.bet ??
                        0,
                    ) || 0,
                  ),
                ),
              );
              return {
                variantId: activeVariant,
                gameVariant: activeVariant,
                handId: handIdRef.current,
                phase: tournamentHeroBustTerminal ? "TABLE_FINISHED" : phase,
                street: tournamentHeroBustTerminal ? "TABLE_FINISHED" : phase,
                turn: tournamentHeroBustTerminal ? null : liveTurn,
                nextTurn: tournamentHeroBustTerminal ? null : liveTurn,
                currentActor: tournamentHeroBustTerminal ? null : liveTurn,
                actingPlayerIndex: tournamentHeroBustTerminal
                  ? null
                  : liveTurn,
                metadata: {
                  actingPlayerIndex: tournamentHeroBustTerminal
                    ? null
                    : liveTurn,
                },
                drawRoundIndex: drawRoundTracker.current,
                drawRound: drawRoundTracker.current,
                betRound: betRoundIndex,
                betRoundIndex,
                currentBet: liveCurrentBet,
                pot: totalPotRef.current,
                players: livePlayers,
                pots: potsRef.current ?? pots ?? [],
                dealerIdx,
                dealerSeat: dealerIdx,
              };
            }
            if (
              sessionController &&
              sessionState &&
              typeof sessionController.getUiSnapshot === "function"
            ) {
              const snapshot = sessionController.getUiSnapshot(sessionState);
              return snapshotVariantMatchesAppVariant(
                snapshot,
                gameVariantRef.current,
              )
                ? snapshot
                : null;
            }
            if (controller && typeof controller.getSnapshot === "function") {
              const snapshot = controller.getSnapshot();
              return snapshotVariantMatchesAppVariant(
                snapshot,
                gameVariantRef.current,
              )
                ? snapshot
                : null;
            }
            if (controller && typeof controller.getUiSnapshot === "function") {
              const snapshot = controller.getUiSnapshot();
              return snapshotVariantMatchesAppVariant(
                snapshot,
                gameVariantRef.current,
              )
                ? snapshot
                : null;
            }
            if (
              sessionController &&
              sessionState &&
              typeof sessionController.getUiSnapshot === "function"
            ) {
              const snapshot = sessionController.getUiSnapshot(sessionState);
              return snapshotVariantMatchesAppVariant(
                snapshot,
                gameVariantRef.current,
              )
                ? snapshot
                : null;
            }
            return snapshotVariantMatchesAppVariant(
              engineStateRef.current,
              gameVariantRef.current,
            )
              ? engineStateRef.current
              : null;
          } catch (error) {
            console.warn("[E2E] controller snapshot failed", error);
            return snapshotVariantMatchesAppVariant(
              engineStateRef.current,
              gameVariantRef.current,
            )
              ? engineStateRef.current
              : null;
          }
        })(),
        controllerName: gameControllerRef.current?.constructor?.name ?? null,
      }),
      getHandHistory: () => getHandHistoryBufferSnapshot(),
      getCurrentHandHistory: () => getCurrentHandHistorySnapshot(),
      getLastPotSummary: () => lastPotSummaryRef.current,
      getTournamentHudState: () => getTournamentHudSnapshotRef.current(),
      getTournamentPlacements: () => [...tournamentPlacements],
      getTournamentReview: () => tournamentReview,
      isTournamentOverlayVisible: () => tournamentOverlayVisible,
      getReplayState: () => ({
        currentScreen,
        replayHandId,
        replayTarget,
      }),
      startTournamentMTT: (config) => startTournamentMTT(config),
      simulateTournamentBackground: (iterations = 1) =>
        runTournamentBackgroundSimulation(iterations),
      completeHeroHands: (hands = 1) => runHeroHandsForE2E(hands),
      forceHeroBust: () => forceHeroBustNow(),
      forceHeroChampion: () => forceHeroChampionNow(),
      fastForwardMTTComplete: () => fastForwardMTTComplete(),
      getTournamentReplay: () => getStoredTournamentReplay(),
      recordTournamentStageWin: (stageId = "store") => {
        const resolvedStageId = stageId ?? "store";
        const completedAt = Date.now();
        const legacyResult = applyTournamentResult({
          stageId: resolvedStageId,
          placement: 1,
          prize: 0,
          feedback: "E2E stage unlock fixture",
          reason: "e2e",
        });
        try {
          recordConsolidatedTournamentResult({
            variant:
              tournamentStateRef.current?.config?.gameVariant ??
              gameVariantRef.current ??
              "badugi",
            stageId: resolvedStageId,
            finishPlace: 1,
            prize: 0,
            tournamentId: `${resolvedStageId}-e2e-stage-win`,
            completedAt,
          });
          detectLegacyProgressDrift();
        } catch (error) {
          console.warn("[TD1][V2_WRITE_FAILED]", error);
        }
        return legacyResult;
      },
    };
  // E2E-only bridge intentionally reads render-local pots and finish behavior.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    queueForcedSeatAction,
    tryControllerBetAction,
    syncLegacyFromControllerSnapshot,
    autoResolveCpuDrawIfNeeded,
    forceSequentialFolds,
    forceAllInAction,
    setupFixedLimitCapFixtureForTest,
    authIsAuthenticated,
    currentScreen,
    heroProfile,
    resolveHandImmediately,
    startNextHand,
    applyCustomHands,
    phase,
    players,
    turn,
    controllerTurn,
    drawRound,
    MAX_DRAWS,
    debugLog,
    debugLog,
    betRoundIndex,
    raiseCountThisRound,
    dealerIdx,
    tournamentHudState,
    controllerUiSnapshotState,
    startTournamentMTT,
    runTournamentBackgroundSimulation,
    runHeroHandsForE2E,
    forceHeroBustNow,
    forceHeroChampionNow,
    fastForwardMTTComplete,
    tournamentPlacements,
    tournamentReview,
    tournamentOverlayVisible,
    tournamentHeroBustTerminal,
    replayHandId,
    replayTarget,
  ]);

  useEffect(() => installE2eTestDriver(e2eDriverApiRef), []);

  useEffect(() => {
    // Direct game-ring routes may still need the legacy initial deal, but the
    // app normally opens on title/menu and explicit ring/tournament handlers
    // own their first hand.  WebKit can defer this mount effect until after a
    // fast tournament Resume click; without the screen guard it starts a hand
    // behind the resume flow and removes the required Next Hand confirmation.
    if (currentScreen !== "gameRing" || modeRef.current !== "cash") return;
    resetInitialButtonState();
    startNextHandRef.current({ dealerOverride: 0 });
    // This is intentionally a mount/direct-route compatibility effect. Screen
    // transitions use pendingRingStartRef or the tournament start/resume path.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [resetInitialButtonState]);

  useEffect(() => {
    debugLogRef.current(
      `[STATE] phase=${phase}, drawRound=${drawRound}, turn=${turn}, currentBet=${currentBet}`,
    );
  }, [phase, drawRound, turn, currentBet]);

  useEffect(() => {
    if (!gameControllerRef.current) return;
    // Read the live refs as well as the render-local flag.  During a WebKit
    // tournament variant switch, the NLH controller can be installed one
    // render before `gameVariant` commits.  The stale Badugi effect used to
    // call syncExternalState in that gap and overwrite the freshly dealt NLH
    // hole cards with the old empty-hand snapshot.
    const liveControllerVariant = normalizeAppVariantId(
      controllerVariantRef.current ?? gameVariantRef.current,
      null,
    );
    if (
      isSingleTableBoardGame ||
      BOARD_APP_VARIANT_IDS.has(liveControllerVariant) ||
      STUD_APP_VARIANT_IDS.has(liveControllerVariant) ||
      DRAMAHA_APP_VARIANT_IDS.has(liveControllerVariant)
    ) {
      return;
    }
    if (typeof gameControllerRef.current.syncExternalState !== "function")
      return;
    const phaseTag = phaseTagLocalRef.current();
    gameControllerRef.current.syncExternalState({
      players: playersRef.current ?? players,
      dealerIdx,
      blindLevelIndex,
      handsInLevel,
      betHead,
      lastAggressorIdx: lastAggressor,
      currentBet,
      pot: totalPotForDisplay,
      phase: handResultVisible ? "HAND_RESULT" : phase,
      drawRound,
      turn: handResultVisible ? null : turn,
      nextTurn: handResultVisible ? null : turn,
      betRoundIndex,
      phaseTag,
    });
  }, [
    players,
    dealerIdx,
    blindLevelIndex,
    handsInLevel,
    betHead,
    lastAggressor,
    currentBet,
    totalPotForDisplay,
    phase,
    drawRound,
    turn,
    betRoundIndex,
    handResultVisible,
    isSingleTableBoardGame,
  ]);

  useEffect(() => {
    setPlayers((prev) => applyHeroProfile(prev, heroProfile));
    const tournamentState = tournamentStateRef.current;
    const heroPlayerId = heroTournamentPlayerIdRef.current;
    const tournamentHero = tournamentState?.players?.[heroPlayerId];
    if (
      tournamentHero &&
      heroProfile?.name &&
      (heroProfile.name !== "You" || !tournamentHero.name) &&
      tournamentHero.name !== heroProfile.name
    ) {
      const nextState = {
        ...tournamentState,
        players: {
          ...tournamentState.players,
          [heroPlayerId]: {
            ...tournamentHero,
            name: heroProfile.name,
          },
        },
      };
      tournamentStateRef.current = nextState;
      if (!nextState.isFinished) {
        persistTournamentSnapshot({
          tournamentState: nextState,
          heroPlayerId,
          hud: tournamentHudState,
          variantId: gameVariantRef.current,
        });
      }
    }
  }, [heroProfile, persistTournamentSnapshot, tournamentHudState]);

  function ensureLastActionLabelsForSnapshot(snapshotPlayers = []) {
    const base = Array.isArray(snapshotPlayers) ? snapshotPlayers : [];
    return base.map((player) => {
      if (!player) return player;
      if (
        typeof player.lastAction === "string" &&
        player.lastAction.trim().length > 0
      ) {
        return player;
      }
      if (player.folded) {
        return { ...player, lastAction: "Fold" };
      }
      return player;
    });
  }

  /* --- common: after BET action (snapshot-based) --- */
  function afterBetActionWithSnapshot(snap, actedIndex) {
    snap = Array.isArray(snap)
      ? snap.map(clonePlayerState).filter(Boolean)
      : [];
    snap = ensureLastActionLabelsForSnapshot(snap);
    trace("afterBetActionWithSnapshot()", { phase, drawRound, actedIndex });
    if (transitioning) {
      const interimBet = maxBetThisRound(snap);
      const transitionSnapshot = applyDeckSnapshot({
        players: snap,
        pots,
        nextTurn: turn,
        turn,
        metadata: {
          currentBet: interimBet,
          betHead,
          lastAggressor,
          actingPlayerIndex: turn,
        },
      });
      syncEngineSnapshot(transitionSnapshot);
      return;
    }

    for (let i = 0; i < snap.length; i++) {
      const p = snap[i];
      if (!p.folded && p.stack <= 0 && !p.allIn) {
        console.warn(`[AUTO-FIX] ${p.name} stack=${p.stack} -> allIn=true`);
        snap[i] = { ...p, stack: 0, allIn: true };
      }
    }

    const actedPlayer = snap[actedIndex];
    let forcedNextTurn = null;
    const finishBetRoundSafely = (reason) =>
      forceFinishRound({
        reason,
        phaseOverride: "BET",
        playersSnapshot: snap,
        potsSnapshot: pots,
        drawRoundIndex: drawRound,
        dealerIndex: dealerIdx,
      });
    const actedCompletedAllIn =
      phase === "BET" &&
      actedPlayer &&
      !actedPlayer.folded &&
      actedPlayer.allIn === true;
    if (
      !actedPlayer?.folded &&
      !actedCompletedAllIn &&
      !ensureSeatCanAct(actedIndex, "afterBetAction")
    ) {
      return;
    }
    if (actedPlayer?.folded) {
      if (!actedPlayer.hasFolded) {
        snap[actedIndex] = { ...actedPlayer, hasFolded: true };
      }
      shiftAggressorsAfterFold(snap, actedIndex);

      console.debug(
        "[FOLD] actedIndex folded, looking for next alive after",
        actedIndex,
      );
      const nextAfterFold = nextAliveFrom(snap, actedIndex);
      forcedNextTurn = nextAfterFold;
      if (nextAfterFold !== null) {
        console.debug("[FOLD] pending next turn after fold:", nextAfterFold);
      } else {
        console.debug(
          "[FOLD] no alive players after fold; defer to finish logic",
        );
      }
      logE2EEvent("FOLD", {
        seat: actedIndex,
        stackAfter: snap[actedIndex]?.stack,
        hasFolded: true,
      });
      if (nextAfterFold === null) {
        debugLog(
          "[FOLD] nextAfterFold is null -> scheduling finish immediately",
        );
        finishBetRoundSafely("bet-fold-no-next");
        return;
      }
    }

    let resolvedBetHead = betHead;
    let resolvedLastAggressor = lastAggressor;
    const actedLabel = String(actedPlayer?.lastAction ?? "").toUpperCase();
    const actedAggressive =
      actedLabel.startsWith("RAISE") || actedLabel.startsWith("BET");
    if (actedAggressive) {
      resolvedBetHead = actedIndex;
      resolvedLastAggressor = actedIndex;
      setBetHead(actedIndex);
      setLastAggressor(actedIndex);
      console.log("[BET][HEAD_DEBUG]", {
        actedIndex,
        newBetHead: actedIndex,
        lastAggressor: actedIndex,
      });
    }

    const phaseLabel = `[${phase}] Round=${drawRound}`;
    debugLog(
      `${phaseLabel} acted=${snap[actedIndex]?.name}, turn=${actedIndex}, currentBet=${currentBet}`,
    );
    snap.forEach((p, i) =>
      debugLog(
        `  P${i + 1}(${p.name}): bet=${p.betThisRound}, stack=${p.stack}, folded=${p.folded}, allIn=${p.allIn}`,
      ),
    );

    const controller = ensureGameController();
    const controllerAnalysis =
      typeof controller?.advanceStreet === "function"
        ? controller.advanceStreet({
            players: snap,
            actedIndex,
            dealerIdx,
            drawRound,
            betHead: resolvedBetHead,
            lastAggressorIdx: resolvedLastAggressor,
          })
        : null;
    const analysis =
      controllerAnalysis ??
      analyzeBetSnapshot({
        players: snap,
        actedIndex,
        dealerIdx,
        drawRound,
        betHead: resolvedBetHead,
        lastAggressorIdx: resolvedLastAggressor,
      });
    const maxNow = analysis?.maxBet ?? maxBetThisRound(snap);
    if (currentBet !== maxNow) setCurrentBet(maxNow);

    const fallbackNext =
      typeof actedIndex === "number" ? nextAliveFrom(snap, actedIndex) : null;
    const analysisNext =
      typeof forcedNextTurn === "number"
        ? forcedNextTurn
        : typeof analysis?.nextTurn === "number"
          ? analysis.nextTurn
          : undefined;
    const nextAlive =
      typeof analysisNext === "number" ? analysisNext : fallbackNext;

    const snapshotForUi = applyDeckSnapshot({
      players: snap,
      pots,
      nextTurn: typeof nextAlive === "number" ? nextAlive : null,
      turn: typeof nextAlive === "number" ? nextAlive : undefined,
      metadata: {
        currentBet: maxNow,
        betHead: resolvedBetHead,
        lastAggressor: resolvedLastAggressor,
        actingPlayerIndex:
          typeof nextAlive === "number" ? nextAlive : actedIndex,
      },
    });
    console.log("[BET][SNAPSHOT_OUT]", {
      actedIndex,
      nextTurn: snapshotForUi.nextTurn,
      betHead: snapshotForUi.metadata.betHead,
    });
    syncEngineSnapshot(snapshotForUi);
    const sessionUiForAction = !isTournament
      ? syncSessionFromSnapshot(snapshotForUi, null, { reason: "action" })
      : null;

    if (checkIfOneLeftThenEnd(snap)) return;

    // ------------------------
    // ------------------------
    if (phase === "BET") {
      const resolvedNext =
        typeof forcedNextTurn === "number"
          ? forcedNextTurn
          : (analysis?.nextTurn ?? nextAlive);

      console.log("[BET][ANALYSIS]", {
        shouldAdvance: analysis?.shouldAdvance,
        nextTurn: resolvedNext,
        betHead,
        maxNow,
      });

      if (analysis?.shouldAdvance) {
        if (checkIfOneLeftThenEnd(snap)) {
          debugLog(
            "[FORCE_END] Only one active player remains -> goShowdownNow()",
          );
          return;
        }
        const finishQueued = finishBetRoundSafely("bet-analysis-advance");
        if (isSingleTableBadugi) {
          recordBadugiBetToDrawTransitionTrace(
            buildBadugiBetToDrawTransitionTrace({
              before: {
                handId: handIdRef.current,
                phase: "BET",
                drawRound,
                betRound: betRoundIndex,
                currentBet: maxNow,
                pot: totalPotForDisplay,
                turn: resolvedNext,
                nextTurn: resolvedNext,
                dealerIdx,
                betHead: resolvedBetHead,
                lastAggressorIdx: resolvedLastAggressor,
                metadata: {
                  actingPlayerIndex: resolvedNext,
                  currentBet: maxNow,
                  betHead: resolvedBetHead,
                  lastAggressor: resolvedLastAggressor,
                },
                players: snap,
              },
              after: {
                phase: phaseRef.current ?? phase,
                drawRound: drawRoundTracker.current,
                betRound: betRoundTracker.current,
                pot: totalPotForDisplay,
              },
              mode: isTournament ? "tournament" : "cash",
              actedIndex,
              closeReason: "bet-analysis-advance",
              transitionCalled: finishQueued,
              transitionResult: finishQueued ? "queued" : "not_queued",
            }),
          );
        }
        return;
      }
      if (resolvedNext === null || typeof resolvedNext !== "number") {
        debugLog("[BET] No next alive player, forcing finish");
        const finishQueued = finishBetRoundSafely("bet-no-next-actor");
        if (isSingleTableBadugi) {
          recordBadugiBetToDrawTransitionTrace(
            buildBadugiBetToDrawTransitionTrace({
              before: {
                handId: handIdRef.current,
                phase: "BET",
                drawRound,
                betRound: betRoundIndex,
                currentBet: maxNow,
                pot: totalPotForDisplay,
                turn: resolvedNext,
                nextTurn: resolvedNext,
                dealerIdx,
                betHead: resolvedBetHead,
                lastAggressorIdx: resolvedLastAggressor,
                metadata: {
                  actingPlayerIndex: resolvedNext,
                  currentBet: maxNow,
                  betHead: resolvedBetHead,
                  lastAggressor: resolvedLastAggressor,
                },
                players: snap,
              },
              after: {
                phase: phaseRef.current ?? phase,
                drawRound: drawRoundTracker.current,
                betRound: betRoundTracker.current,
                pot: totalPotForDisplay,
              },
              mode: isTournament ? "tournament" : "cash",
              actedIndex,
              closeReason: "bet-no-next-actor",
              transitionCalled: finishQueued,
              transitionResult: finishQueued ? "queued" : "not_queued",
            }),
          );
        }
        return;
      }
      setTurn(resolvedNext);
      if (!isTournament) {
        if (sessionUiForAction) {
          updateAfterActionFromSnapshot(sessionUiForAction);
        } else {
          if (isSingleTableBadugi) {
            warnLegacySingleTablePath("updateAfterAction fallback - BET");
          }
          updateAfterAction({
            players: snap.map((player) => ({ ...player })),
            pots: pots.map((pot) => ({ ...pot })),
            phase: "BET",
            drawRound,
            betRoundIndex,
            turnSeat: resolvedNext ?? turn,
            betHead: resolvedBetHead,
            lastAggressor: resolvedLastAggressor,
            currentBet: maxNow,
            raiseStats: {
              raiseCountThisRound,
              raisePerRound,
              raisePerSeatRound,
            },
            actionLog,
            overlays: {
              showNextButton,
            },
          });
        }
      }
      return;
    }

    // ------------------------
    // ------------------------
    if (phase === "DRAW") {
      const searchStart =
        typeof actedIndex === "number" ? actedIndex + 1 : (turn ?? 0);
      const nextIdx = findNextDrawActorSeat(snap, searchStart);
      console.log(
        "[TRACE][DRAW] acted=",
        actedIndex,
        "nextIdx=",
        nextIdx,
        typeof nextIdx,
        "drawRound=",
        drawRound,
      );

      const drawEligible = snap.filter((p) => isSeatEligibleForDraw(p));
      const allActiveDrawn = drawEligible.every(
        (p) => p.hasDrawn || p.hasActedThisRound,
      );

      if (allActiveDrawn || nextIdx === null) {
        forceFinishRound({
          reason: allActiveDrawn ? "draw-all-acted" : "draw-no-next-actor",
          phaseOverride: "DRAW",
          playersSnapshot: playersRef.current ?? snap,
        });
        return;
      }
      if (turn !== nextIdx) {
        setTurn(nextIdx);
        if (!isTournament) {
          if (sessionUiForAction) {
            updateAfterActionFromSnapshot(sessionUiForAction);
          } else {
            if (isSingleTableBadugi) {
              warnLegacySingleTablePath("updateAfterAction fallback - DRAW");
            }
            updateAfterAction({
              players: snap.map((player) => ({ ...player })),
              pots: pots.map((pot) => ({ ...pot })),
              phase: "DRAW",
              drawRound,
              betRoundIndex,
              turnSeat: nextIdx,
              betHead: resolvedBetHead,
              lastAggressor: resolvedLastAggressor,
              currentBet: maxNow,
              raiseStats: {
                raiseCountThisRound,
                raisePerRound,
                raisePerSeatRound,
              },
              actionLog,
              overlays: {
                showNextButton,
              },
            });
          }
        }
        return;
      }
    }
  }

  function recycleFoldedAndDiscardsBeforeCurrent(snap, currentIdx) {
    const order = orderFromSB();
    const pos = order.indexOf(currentIdx);
    if (pos <= 0) return;

    const toCheck = order.slice(0, pos);
    const muck = [];
    toCheck.forEach((i) => {
      const pl = snap[i];
      if (pl?.folded && Array.isArray(pl.hand) && pl.hand.length) {
        muck.push(...pl.hand);
        pl.hand = [];
      }
    });

    const dm = getDeckManager();
    if (!dm) return;
    if (muck.length) {
      dm.discard(muck);
    }
    if (muck.length || (dm.discardPile && dm.discardPile.length)) {
      dm.recycleNow([], { activeCards: collectActiveCards(snap) });
      debugLog(
        `[RECYCLE] +${muck.length} cards (folded) + existing discard -> new deck=${dm.deck.length}`,
      );
      assertNoDuplicateCards("[RECYCLE][FOLDED]", {
        deck: dm.deck,
        discard: dm.discardPile,
        burn: dm.burnPile,
        ...buildSeatCardBuckets(snap),
      });
    }
  }

  function buildCanonicalWinnersFromSummary(
    summary = [],
    totalPotValue = 0,
    playersSnapshot = [],
  ) {
    const winnersMap = new Map();
    const potEntries = Array.isArray(summary)
      ? summary
      : Array.isArray(summary?.potDetails)
        ? summary.potDetails
        : [];
    potEntries.forEach((pot) => {
      (pot?.payouts ?? pot?.winners ?? []).forEach((payout) => {
        const seat =
          typeof payout?.seat === "number"
            ? payout.seat
            : typeof payout?.seatIndex === "number"
              ? payout.seatIndex
              : null;
        const amount = Number(payout?.payout ?? payout?.amount ?? 0);
        if (seat === null || !Number.isFinite(amount)) return;
        winnersMap.set(seat, (winnersMap.get(seat) ?? 0) + amount);
      });
    });
    if (winnersMap.size === 0 && !Array.isArray(summary)) {
      (summary?.winners ?? []).forEach((winner) => {
        const seat = Number.isInteger(winner?.seatIndex) ? winner.seatIndex : winner?.seat;
        const amount = Number(winner?.payout ?? winner?.amount ?? 0);
        if (Number.isInteger(seat) && Number.isFinite(amount)) {
          winnersMap.set(seat, (winnersMap.get(seat) ?? 0) + amount);
        }
      });
    }
    if (
      winnersMap.size === 0 &&
      Array.isArray(playersSnapshot) &&
      playersSnapshot.length
    ) {
      const survivors = playersSnapshot
        .map((player, seat) => ({ seat, player }))
        .filter(({ player }) => player && !player.folded);
      if (survivors.length === 1) {
        winnersMap.set(
          survivors[0].seat,
          Math.max(0, Number(totalPotValue) || 0),
        );
      }
    }
    return Array.from(winnersMap.entries()).map(([seat, amount]) => ({
      seat,
      amount: Math.max(0, Number(amount) || 0),
    }));
  }

  function finishDrawRound(snapOpt) {
    const basePlayers =
      Array.isArray(snapOpt) && snapOpt.length
        ? snapOpt
        : (playersRef.current ?? players);
    const snap = Array.isArray(basePlayers)
      ? basePlayers.map((p) => (p ? { ...p } : p))
      : [];
    const streetLabel = phaseTagLocal();
    console.log("[DRAW][ROUND_COMPLETE]", {
      street: streetLabel,
      nextStreet: "BET",
      nextPhase: "BET",
      drawRound,
      players: snap.map((p, seat) => ({
        seat,
        name: p?.name,
        folded: Boolean(p?.folded),
        allIn: Boolean(p?.allIn),
        hasDrawn: Boolean(p?.hasDrawn),
      })),
    });
    const betRoundReady = resetBetStreetForNextRound(snap);
    const startSeat = (dealerIdx + 1) % NUM_PLAYERS;
    debugLog("[DRAW] -> finishDrawRound", { drawRound, startSeat, snap });

    // folded flags are left untouched here; folded players remain out until a new hand.

    const currentDraw = Math.max(
      0,
      Math.min(Number(drawRoundTracker.current) || 0, MAX_DRAWS),
    );
    setBetRoundValue(currentDraw);
    setCurrentBet(0);
    setLastAggressor(null);
    setRaiseCountThisRound(0);
    const nextTurn = findNextActiveSeat(betRoundReady, startSeat);
    const resolvedTurn = typeof nextTurn === "number" ? nextTurn : startSeat;
    transitionToBetPhase({
      players: betRoundReady,
      setPlayers,
      setPhase,
      setTurn,
      setBetHead,
      turnSeat: resolvedTurn,
      betHeadSeat: startSeat,
      fromPhase: "DRAW",
      onPhaseTransition: logPhaseTransition,
    });
    const betTransitionSnapshot = applyDeckSnapshot({
      players: betRoundReady,
      pots,
      phase: "BET",
      drawRound: currentDraw,
      betRoundIndex: currentDraw,
      nextTurn: resolvedTurn,
      turn: resolvedTurn,
      currentBet: 0,
      betHead: startSeat,
      lastAggressor: null,
      metadata: {
        ...(engineStateRef.current?.metadata ?? {}),
        currentBet: 0,
        betHead: startSeat,
        lastAggressor: null,
        actingPlayerIndex: resolvedTurn,
        phase: "BET",
        drawRoundIndex: currentDraw,
        betRoundIndex: currentDraw,
        raiseCountThisRound: 0,
      },
    });
    syncEngineSnapshot(betTransitionSnapshot);
    if (!isTournament) {
      syncSessionFromSnapshot(
        {
          ...betTransitionSnapshot,
          phase: "BET",
          drawRound: currentDraw,
          betRoundIndex: currentDraw,
          dealerSeat: dealerIdx,
          currentBet: 0,
          betHead: startSeat,
          lastAggressor: null,
        },
        null,
        { reason: "action" },
      );
    }
  }

  function forceFinishRound({
    reason = "unspecified",
    phaseOverride = null,
    playersSnapshot = null,
    potsSnapshot = null,
    drawRoundIndex = null,
    dealerIndex = null,
    retryCount = 0,
  } = {}) {
    if (modeRef.current === "tournament-mtt" &&
        tournamentCompletedHandIdRef.current === handIdRef.current && handIdRef.current) return false;
    if (modeRef.current === "tournament-mtt" && tournamentStateRef.current?.isFinished) return false;
    const phaseNow = phaseOverride ?? phaseRef.current ?? phase;
    if (modeRef.current === "tournament-mtt" &&
        normalizeAppVariantId(gameVariantRef.current) === APP_VARIANT_IDS.BADUGI) {
      const controller = sessionControllerRef.current;
      let state = sessionControllerStateRef.current;
      if (controller?.advanceCompletedRound && state) {
        const snapshot = controller.getUiSnapshot(state);
        if (snapshot.phase === phaseNow) {
          state = controller.syncFromExternalState({
            snapshot: {...snapshot, players: playersSnapshot ?? playersRef.current},
            handIndex: state.handIndex, context: state.context,
          });
        }
        const nextState = controller.advanceCompletedRound(state, phaseNow);
        sessionControllerStateRef.current = nextState;
        syncLegacyFromControllerSnapshot(controller.getUiSnapshot(nextState));
        return true;
      }
    }

    if (phaseNow === "BET") {
      const basePlayers =
        Array.isArray(playersSnapshot) && playersSnapshot.length
          ? playersSnapshot
          : (playersRef.current ?? []);
      const snap = Array.isArray(basePlayers)
        ? basePlayers.map(clonePlayerState).filter(Boolean)
        : [];
      const basePots =
        Array.isArray(potsSnapshot) && potsSnapshot.length
          ? potsSnapshot
          : (potsRef.current ?? []);
      const potSnapshot = Array.isArray(basePots)
        ? basePots.map((pot) => (pot ? { ...pot } : pot))
        : [];
      const roundValue = Number.isFinite(drawRoundIndex)
        ? drawRoundIndex
        : Number.isFinite(drawRoundTracker.current)
          ? drawRoundTracker.current
          : 0;
      const dealerSeatValue = Number.isFinite(dealerIndex)
        ? dealerIndex
        : dealerIdx;
      if (transitioningRef.current) {
        debugLog("[ROUND_FORCE] Defer BET finish while transitioning", {
          reason,
          retryCount,
        });
        if (retryCount < 5) {
          setTimeout(() => {
            forceFinishRound({
              reason,
              phaseOverride,
              playersSnapshot: snap,
              potsSnapshot: potSnapshot,
              drawRoundIndex: roundValue,
              dealerIndex: dealerSeatValue,
              retryCount: retryCount + 1,
            });
          }, 120);
          return true;
        }
        console.warn("[ROUND_FORCE] BET finish retry exhausted", {
          reason,
          round: roundValue,
          dealerSeat: dealerSeatValue,
        });
        transitioningRef.current = false;
        setTransitioning(false);
      }
      debugLog("[ROUND_FORCE] Forcing BET finish", {
        reason,
        round: roundValue,
        dealerSeat: dealerSeatValue,
      });
      setTransitioning(true);
      transitioningRef.current = true;
      try {
        const handled = handleEngineRoundTransition(
          roundValue,
          dealerSeatValue,
        );
        if (!handled) {
          finishBetRoundFrom({
            players: snap,
            pots: potSnapshot,
            setPlayers,
            setPots,
            drawRound: roundValue,
            setDrawRound: setDrawRoundValue,
            setPhase,
            setTurn,
            dealerIdx: dealerSeatValue,
            NUM_PLAYERS,
            MAX_DRAWS,
            runShowdown,
            dealNewHand: (seat, snapshot) =>
              startNextHandRef.current({
                dealerOverride: seat,
                prevPlayers: snapshot,
              }),
            setShowNextButton,
            setBetHead,
            onPhaseTransition: logPhaseTransition,
            onShowdownEntered: logShowdownEvent,
          });
        }
      } finally {
        setTransitioning(false);
        transitioningRef.current = false;
      }
      return true;
    }

    if (phaseNow === "DRAW") {
      if (transitioningRef.current) {
        debugLog("[ROUND_FORCE] Defer DRAW finish while transitioning", {
          reason,
          retryCount,
        });
        if (retryCount < 5) {
          setTimeout(() => {
            forceFinishRound({
              reason,
              phaseOverride,
              playersSnapshot,
              potsSnapshot,
              drawRoundIndex,
              dealerIndex,
              retryCount: retryCount + 1,
            });
          }, 120);
          return true;
        }
        console.warn("[ROUND_FORCE] DRAW finish retry exhausted", { reason });
        transitioningRef.current = false;
      }
      const basePlayers =
        Array.isArray(playersSnapshot) && playersSnapshot.length
          ? playersSnapshot
          : (playersRef.current ?? []);
      const snap = Array.isArray(basePlayers)
        ? basePlayers.map(clonePlayerState).filter(Boolean)
        : [];
      debugLog("[ROUND_FORCE] Forcing DRAW finish", { reason });
      transitioningRef.current = true;
      setTransitioning(true);
      try {
        finishDrawRound(snap);
      } finally {
        transitioningRef.current = false;
        setTransitioning(false);
      }
      return true;
    }

    console.warn("[ROUND_FORCE] Unsupported phase for forced finish", {
      phase: phaseNow,
      reason,
    });
    return false;
  }

  /* --- actions: BET --- */
  function syncEngineSnapshot(snapshot, baseOverride = null) {
    if (!snapshot) return;
    if (modeRef.current === "tournament-mtt" && heroBustHandledRef.current) {
      const heroId = heroTournamentPlayerIdRef.current;
      const heroPlayer = tournamentStateRef.current?.players?.[heroId];
      if (heroPlayer?.busted) {
        const terminalSnapshot = {
          ...snapshot,
          phase: "TABLE_FINISHED",
          players:
            Array.isArray(playersRef.current) && playersRef.current.length > 0
              ? playersRef.current
              : (snapshot.players ?? []),
          currentActor: null,
          nextTurn: null,
          turn: null,
          metadata: {
            ...(snapshot.metadata ?? {}),
            actingPlayerIndex: null,
          },
        };
        setTurn(null);
        setPhase("TABLE_FINISHED");
        phaseRef.current = "TABLE_FINISHED";
        engineStateRef.current = terminalSnapshot;
        setEngineState(terminalSnapshot);
        setControllerUiSnapshotState(terminalSnapshot);
        return;
      }
    }
    const snapshotShape = assertNoHandShapeContamination({
      variantId: gameVariantRef.current ?? gameVariant,
      snapshot,
    });
    if (snapshotShape.status === "FAIL") {
      console.warn("[SNAPSHOT_REJECTED_HAND_SHAPE_MISMATCH]", {
        variantId: gameVariantRef.current ?? gameVariant,
        violations: snapshotShape.violations,
      });
      setControllerUiSnapshotState(null);
      engineStateRef.current = null;
      setEngineState(null);
      return;
    }
    const snapshotWithDeck = {
      ...snapshot,
      deck: Array.isArray(snapshot.deck) ? snapshot.deck : [],
      discard: Array.isArray(snapshot.discard) ? snapshot.discard : [],
      burn: Array.isArray(snapshot.burn) ? snapshot.burn : [],
    };
    const snapshotPhase = String(
      snapshotWithDeck.phase ?? snapshotWithDeck.street ?? "",
    ).toUpperCase();
    const snapshotPlayers = Array.isArray(snapshotWithDeck.players)
      ? snapshotWithDeck.players
      : [];
    const requestedActor =
      typeof snapshotWithDeck?.nextTurn === "number"
        ? snapshotWithDeck.nextTurn
        : typeof snapshotWithDeck?.turn === "number"
          ? snapshotWithDeck.turn
          : typeof snapshotWithDeck?.currentActor === "number"
            ? snapshotWithDeck.currentActor
            : typeof snapshotWithDeck?.metadata?.actingPlayerIndex === "number"
              ? snapshotWithDeck.metadata.actingPlayerIndex
              : null;
    const safeSnapshot =
      snapshotPhase === "DRAW" &&
      typeof requestedActor === "number" &&
      !isSeatEligibleForDraw(snapshotPlayers[requestedActor])
        ? {
            ...snapshotWithDeck,
            currentActor: findNextDrawActorSeatHelper(
              snapshotPlayers,
              requestedActor + 1,
            ),
            nextTurn: findNextDrawActorSeatHelper(
              snapshotPlayers,
              requestedActor + 1,
            ),
            turn: findNextDrawActorSeatHelper(
              snapshotPlayers,
              requestedActor + 1,
            ),
            metadata: {
              ...(snapshotWithDeck.metadata ?? {}),
              actingPlayerIndex: findNextDrawActorSeatHelper(
                snapshotPlayers,
                requestedActor + 1,
              ),
              rejectedActingPlayerIndex: requestedActor,
              rejectedActingPlayerReason: "DRAW_ACTOR_NOT_ELIGIBLE",
            },
          }
        : snapshotWithDeck;
    const engineActingIndex =
      typeof safeSnapshot?.nextTurn === "number"
        ? safeSnapshot.nextTurn
        : typeof safeSnapshot?.turn === "number"
          ? safeSnapshot.turn
          : typeof safeSnapshot?.currentActor === "number"
            ? safeSnapshot.currentActor
            : typeof safeSnapshot?.metadata?.actingPlayerIndex === "number"
              ? safeSnapshot.metadata.actingPlayerIndex
              : null;
    const snapshotWithTurn = {
      ...safeSnapshot,
      nextTurn: engineActingIndex,
      turn: engineActingIndex,
      metadata: {
        ...(safeSnapshot.metadata ?? {}),
        actingPlayerIndex: engineActingIndex,
      },
    };
    const baseState = baseOverride ?? {
      players,
      pots,
      metadata: {
        currentBet,
        betHead,
        lastAggressor,
        actingPlayerIndex: turn,
        handId: tableMetadataRef.current?.handId ?? handIdRef.current ?? null,
      },
      currentBet,
      betHead,
      lastAggressor,
      turn,
      deck: Array.isArray(deck) ? deck : snapshotWithDeck.deck,
      discard: snapshotWithDeck.discard,
      burn: snapshotWithDeck.burn,
      gameId: stageGameId,
      engineId: stageGameId,
    };
    const merged = mergeEngineSnapshot(baseState, snapshotWithTurn);

    const normalizedPlayers = ensureLastActionLabelsForSnapshot(merged.players);
    setPlayers(normalizedPlayers);
    setPots(merged.pots);
    setCurrentBet(merged.metadata.currentBet);
    setBetHead(merged.metadata.betHead);
    setLastAggressor(merged.metadata.lastAggressor);
    setTurn(merged.metadata.actingPlayerIndex);
    setDeck(merged.deck);
    const normalizedSnapshot = {
      ...safeSnapshot,
      players: normalizedPlayers,
      pots: merged.pots,
      deck: merged.deck,
      discard: merged.discard,
      burn: merged.burn,
      metadata: merged.metadata,
      gameId: merged.gameId ?? stageGameId,
      engineId: merged.engineId ?? stageGameId,
    };
    if (modeRef.current === "tournament-mtt" &&
        normalizeAppVariantId(gameVariantRef.current) === APP_VARIANT_IDS.BADUGI) {
      sessionControllerStateRef.current = syncTournamentBadugiSession({
        controller: sessionControllerRef.current, state: sessionControllerStateRef.current,
        snapshot: normalizedSnapshot, phase: phaseRef.current,
        drawRound: drawRoundTracker.current, handId: handIdRef.current,
      });
    }
    engineStateRef.current = normalizedSnapshot;
    setEngineState(normalizedSnapshot);
    setControllerUiSnapshotState(normalizedSnapshot);
    console.log("[DECK][UI_AFTER_SYNC]", {
      context: "[SYNC_ENGINE_SNAPSHOT]",
      deck: normalizedSnapshot.deck,
      discard: normalizedSnapshot.discard,
      burn: normalizedSnapshot.burn,
    });
    console.log("[DECK][UI_AFTER_SYNC_FULL]", {
      deck: normalizedSnapshot.deck,
      discard: normalizedSnapshot.discard,
      burn: normalizedSnapshot.burn,
      seats: (normalizedSnapshot.players ?? []).map(
        (player) => player?.hand ?? [],
      ),
    });
  }

  function playerFold() {
    if ((isControllerDrivenSingleTable ? controlsPhase : phase) !== "BET") return;

    const basePlayers =
      (isControllerDrivenSingleTable ? effectiveControllerSnapshot?.players : null) ??
      playersRef.current ??
      players;
    if (!ensureSeatCanAct(0, "playerFold")) return;
    const heroBefore = basePlayers[0] ? { ...basePlayers[0] } : null;
    if (!heroBefore || heroBefore.folded || isFoldedOrOut(heroBefore)) return;

    const controllerHandled = tryControllerBetAction({
      actionType: "fold",
      seatIndex: 0,
    });
    if (controllerHandled?.snapshot) {
      const actionPlayers =
        controllerHandled.actionSnapshot?.players ??
        controllerHandled.snapshot.players ??
        [];
      const heroAfter = actionPlayers[0] ?? heroBefore;
      recordActionToLog({
        phase: "BET",
        round: currentBetRoundIndex(),
        seat: 0,
        playerState: heroAfter,
        type: "Fold",
        stackBefore: heroBefore.stack,
        stackAfter: heroAfter?.stack ?? heroBefore.stack,
        betBefore: heroBefore.betThisRound ?? 0,
        betAfter: heroAfter?.betThisRound ?? heroBefore.betThisRound ?? 0,
        raiseCountTable: raiseCountThisRound,
        playersAfterSnapshot: actionPlayers,
      });
      syncLegacyFromControllerSnapshot(controllerHandled.snapshot, {
        seatIndex: 0,
      });
      return;
    }
    if (controllerHandled?.rejected) {
      console.warn("[CTRL][BET] hero fold rejected", {
        code: controllerHandled?.code ?? null,
        message: controllerHandled?.message ?? "action rejected",
      });
      return;
    }
    if (isSingleTableBadugi) {
      warnLegacySingleTablePath("hero-fold fallback");
    }

    const snap = basePlayers.map(clonePlayerState).filter(Boolean);
    const me = snap[0];
    const stackBefore = me.stack;
    const betBefore = me.betThisRound;

    markPlayerFolded(me);
    me.lastAction = "Fold";

    snap[0] = me;

    recordActionToLog({
      phase: "BET",
      round: currentBetRoundIndex(),
      seat: 0,
      playerState: me,
      type: "Fold",
      stackBefore,
      stackAfter: me.stack,
      betBefore,
      betAfter: me.betThisRound,
      raiseCountTable: raiseCountThisRound,
    });

    setPlayerSnapshot(snap);

    afterBetActionWithSnapshot(snap, 0);
  }

  function getEngineBaseState() {
    if (engineStateRef.current) {
      return engineStateRef.current;
    }
    const fallbackGameId = stageGameId;
    return {
      players,
      pots,
      metadata: {
        currentBet,
        betHead,
        lastAggressor,
        actingPlayerIndex: turn,
      },
      deck,
      gameId: fallbackGameId,
      engineId: fallbackGameId,
    };
  }

  function reconcilePlayersForShowdown(playersSnapshot = []) {
    if (!Array.isArray(playersSnapshot)) return [];
    const recordedSeats = currentHandHistoryRef.current?.seats ?? [];
    const startStacksBySeat = Array.isArray(handStartStacksRef.current)
      ? handStartStacksRef.current
      : [];
    const paidActionTypes = new Set([
      "blind",
      "ante",
      "call",
      "raise",
      "bet",
      "all-in",
    ]);

    return playersSnapshot.map((player, seatIndex) => {
      if (!player) return player;
      const stack = Math.max(0, Number(player.stack) || 0);
      const existingInvested = Math.max(0, Number(player.totalInvested) || 0);
      const historyStart = Number(recordedSeats?.[seatIndex]?.startStack);
      const runtimeStart = Number(startStacksBySeat?.[seatIndex]);
      const resolvedStart = Number.isFinite(historyStart)
        ? historyStart
        : Number.isFinite(runtimeStart)
          ? runtimeStart
          : null;
      if (!Number.isFinite(resolvedStart)) {
        const actionInvested = (
          recordedSeats?.[seatIndex]?.actions ?? []
        ).reduce((sum, action) => {
          const type = String(action?.type ?? "").toLowerCase();
          if (!paidActionTypes.has(type)) return sum;
          return sum + Math.max(0, Number(action?.amount) || 0);
        }, 0);
        const reconciledInvested = Math.max(existingInvested, actionInvested);
        if (reconciledInvested === existingInvested) return player;
        return { ...player, totalInvested: reconciledInvested };
      }
      const inferredInvested = Math.max(0, Math.round(resolvedStart - stack));
      const actionInvested = (recordedSeats?.[seatIndex]?.actions ?? []).reduce(
        (sum, action) => {
          const type = String(action?.type ?? "").toLowerCase();
          if (!paidActionTypes.has(type)) return sum;
          return sum + Math.max(0, Number(action?.amount) || 0);
        },
        0,
      );
      const reconciledInvested = Math.max(
        existingInvested,
        inferredInvested,
        actionInvested,
      );
      if (reconciledInvested === existingInvested) {
        return player;
      }
      return {
        ...player,
        totalInvested: reconciledInvested,
      };
    });
  }

  function onHandFinished() {
    debugLog("[HAND] onHandFinished triggered");
  }

  function finishHand({
    playersSnapshot = playersRef.current ?? players,
    summary = [],
    totalPot = null,
    precomputedResult = null,
  } = {}) {
    const finalPlayers = Array.isArray(playersSnapshot)
      ? playersSnapshot.map((player) => (player ? { ...player } : player))
      : [];
    const metadataForHand = tableMetadataRef.current ?? {};
    const buttonSeatMeta =
      typeof metadataForHand.buttonSeat === "number"
        ? metadataForHand.buttonSeat
        : dealerIdx;
    const sbSeatMeta =
      typeof metadataForHand.sbSeat === "number"
        ? metadataForHand.sbSeat
        : null;
    const bbSeatMeta =
      typeof metadataForHand.bbSeat === "number"
        ? metadataForHand.bbSeat
        : null;
    const totalPotValue =
      typeof totalPot === "number" && !Number.isNaN(totalPot)
        ? totalPot
        : Array.isArray(summary)
          ? summary.reduce(
              (acc, pot) =>
                acc + Math.max(0, pot?.potAmount ?? pot?.amount ?? 0),
              0,
            )
          : 0;
    const controller = gameControllerRef.current;
    let controllerResolvedSummary = null;
    if (
      !precomputedResult &&
      typeof controller?.resolveShowdown === "function"
    ) {
      try {
        controllerResolvedSummary = controller.resolveShowdown({
          players: finalPlayers,
          summary,
          totalPot: totalPotValue,
          handId: handIdRef.current,
          evaluateHand: evaluateBadugi,
          buttonSeat: buttonSeatMeta,
          sbSeat: sbSeatMeta,
          bbSeat: bbSeatMeta,
        });
      } catch (error) {
        console.warn("[HAND_RESULT] controller resolveShowdown fallback", {
          variant: gameVariantRef.current,
          error: error?.message ?? String(error),
        });
      }
    }
    const resolvedSummary =
      precomputedResult ??
      controllerResolvedSummary ??
      buildHandResultSummary({
        players: finalPlayers,
        summary,
        totalPot: totalPotValue,
        handId: handIdRef.current,
        evaluateHand: evaluateBadugi,
        buttonSeat: buttonSeatMeta,
        sbSeat: sbSeatMeta,
        bbSeat: bbSeatMeta,
      });
    const summaryWithContext = {
      ...resolvedSummary,
      buttonSeat:
        typeof resolvedSummary.buttonSeat === "number"
          ? resolvedSummary.buttonSeat
          : buttonSeatMeta,
      sbSeat:
        typeof resolvedSummary.sbSeat === "number"
          ? resolvedSummary.sbSeat
          : sbSeatMeta,
      bbSeat:
        typeof resolvedSummary.bbSeat === "number"
          ? resolvedSummary.bbSeat
          : bbSeatMeta,
    };
    const historyPotSource =
      Array.isArray(summary) && summary.length > 0
        ? summary
        : (summaryWithContext.potDetails ?? []).map((pot, potIndex) => ({
            potIndex: Number.isInteger(pot?.potIndex) ? pot.potIndex : potIndex,
            potAmount: Math.max(0, Number(pot?.potAmount) || 0),
            eligible: finalPlayers
              .map((player, seat) => ({ player, seat }))
              .filter(({ player }) => player && !player.folded)
              .map(({ seat }) => seat),
            payouts: (pot?.winners ?? []).map((winner) => ({
              ...winner,
              seat: Number.isInteger(winner?.seatIndex) ? winner.seatIndex : winner?.seat,
              payout: Math.max(0, Number(winner?.payout ?? winner?.amount) || 0),
            })),
          }));
    setHandResultSummary(summaryWithContext);
    setHandResultVisible(true);
    const finishedAt = Date.now();
    tableMetadataRef.current = {
      ...metadataForHand,
      totalPot: summaryWithContext?.pot ?? totalPotValue,
      endTimestamp: finishedAt,
      lastSummary: summaryWithContext,
    };
    updateShowdown({
      phase: "SHOWDOWN",
      players: finalPlayers.map((player) => ({ ...player })),
      pots: historyPotSource.map((pot) => ({ ...pot })),
      handResultVisible: true,
      handResultSummary: summaryWithContext,
      showNextButton: true,
    });
    setPhase("HAND_RESULT");
    const finalizedRecord = finalizeHandHistoryRecord({
      players: finalPlayers,
      pots: historyPotSource,
      uiSummary: summaryWithContext,
      endedAt: finishedAt,
    });
    let legacySnapshot = null;
    if (finalizedRecord) {
      legacySnapshot = cloneHandHistory(finalizedRecord);
      if (legacySnapshot) {
        console.log("[HAND_HISTORY]", JSON.stringify(legacySnapshot));
        const followUpSummary = buildPostMatchFollowUpSummary(legacySnapshot);
        if (!isTournament && followUpSummary.issueCount > 0) {
          const summaryWithFollowUp = {
            ...summaryWithContext,
            followUpSummary,
          };
          setHandResultSummary((prev) =>
            prev
              ? {
                  ...prev,
                  followUpSummary,
                }
              : prev,
          );
          updateShowdown({
            handResultVisible: true,
            handResultSummary: summaryWithFollowUp,
          });
        }
        if (isSingleTableDrawLowball) {
          if (!guestTrial) saveRLHandHistory(legacySnapshot);
          const sendId =
            legacySnapshot.handId ??
            legacySnapshot.hand_id ??
            legacySnapshot.id;
          if (!guestTrial && sendId && !sentHandIdsRef.current.has(sendId)) {
            try {
              enqueueHandRecord(legacySnapshot, { flushNow: true });
              sentHandIdsRef.current.add(sendId);
            } catch (err) {
              console.warn("[sync] draw hand-history enqueue failed", err);
            }
          }
          handSavedRef.current = true;
        }
      } else {
        console.warn(
          "[HAND_HISTORY] Failed to clone legacy hand history record",
        );
      }
      resetHandHistoryRecord();
      currentHandHistoryRef.current = null;
    }
    const canonicalWinners = buildCanonicalWinnersFromSummary(
      historyPotSource.length ? historyPotSource : summaryWithContext,
      summaryWithContext?.pot ?? totalPotValue,
      finalPlayers,
    );
    const canonicalHistory = finalizeCanonicalHandHistory({
      winners: canonicalWinners,
      totalPot: summaryWithContext?.pot ?? totalPotValue,
      legacyRecord: legacySnapshot,
      playersSnapshot: finalPlayers,
    });
    const existingCanonicalHistory = legacySnapshot?.handId
      ? [
          ...(handHistoryBufferRef.current ?? []),
          ...readPersistedHandHistory({ limit: 200 }),
        ].find(
          (entry) =>
            entry?.handId === legacySnapshot.handId &&
            Array.isArray(entry?.events) &&
            entry.events.length > 0,
        )
      : null;
    if (
      !canonicalHistory &&
      !existingCanonicalHistory &&
      legacySnapshot &&
      !isTournament
    ) {
      console.warn(
        "[HAND_HISTORY] canonical cash record unavailable; persisting finalized replay record",
        { handId: legacySnapshot.handId, variantId: legacySnapshot.variantId },
      );
      const fallbackHistory = {
        ...legacySnapshot,
        historySource: "cash",
      };
      handHistoryBufferRef.current = [
        ...handHistoryBufferRef.current.filter(
          (entry) => entry?.handId !== fallbackHistory.handId,
        ),
        fallbackHistory,
      ];
      try {
        if (!guestTrial) saveHandHistory(fallbackHistory);
      } catch (error) {
        console.warn("[HAND_HISTORY] fallback cash persistence failed", error);
      }
    }
    const canPlayNext = canContinueGame(finalPlayers);
    const configuredCashSeats = (seatConfigRef.current ?? []).filter(
      (seatType) => String(seatType ?? "").toUpperCase() !== "EMPTY",
    ).length;
    const canRestartCashTable = !isTournament && configuredCashSeats >= 2;
    const canOfferNextHand = canPlayNext || canRestartCashTable;
    if (canOfferNextHand) {
      phaseRef.current = "WAITING_NEXT_HAND";
      setPhase("WAITING_NEXT_HAND");
      setShowNextButton(true);
    } else {
      phaseRef.current = "TABLE_FINISHED";
      setPhase("TABLE_FINISHED");
      setShowNextButton(false);
    }
    updateShowdown({
      phase: canOfferNextHand ? "WAITING_NEXT_HAND" : "TABLE_FINISHED",
      players: finalPlayers.map((player) => ({ ...player })),
      showNextButton: canOfferNextHand,
    });
    return summaryWithContext;
  }

  function handleShowdownResult(
    updatedPlayers,
    totalPot,
    summary,
    showdownToken = null,
  ) {
    if (
      typeof showdownToken === "number" &&
      showdownToken !== showdownTokenRef.current
    ) {
      console.warn("[SHOWDOWN] stale completion ignored", {
        token: showdownToken,
        activeToken: showdownTokenRef.current,
        handId: handIdRef.current,
      });
      return;
    }
    applyHeroTournamentHandCompletion(updatedPlayers);
    finishHand({
      playersSnapshot: updatedPlayers,
      summary: Array.isArray(summary) ? summary : [],
      totalPot,
    });
  }

  function handleEngineShowdown(
    drawRoundParam = drawRound,
    { playersOverride = null, potsOverride = null } = {},
  ) {
    if (!engine) return false;
    const baseState = getEngineBaseState();
    const candidatePlayers = Array.isArray(playersOverride)
      ? playersOverride
      : (baseState?.players ?? []);
    const candidatePots = Array.isArray(potsOverride)
      ? potsOverride
      : (baseState?.pots ?? []);
    const reconciledPlayers = reconcilePlayersForShowdown(
      candidatePlayers.map(clonePlayerState).filter(Boolean),
    );
    const showdownState = {
      ...baseState,
      players: reconciledPlayers,
      pots: candidatePots,
      metadata: {
        ...(baseState?.metadata ?? {}),
        currentBet: baseState?.metadata?.currentBet ?? currentBet ?? 0,
        betHead: baseState?.metadata?.betHead ?? betHead ?? null,
        lastAggressor:
          baseState?.metadata?.lastAggressor ?? lastAggressor ?? null,
        actingPlayerIndex: null,
      },
    };
    const outcome = engine.resolveShowdown(showdownState, {
      cloneState: false,
    });
    if (!outcome?.state) return false;
    outcome.state.players = markCashCpuBustsForShowdown(
      outcome.state.players ?? [],
    );
    const showdownSnapshot = applyDeckSnapshot({
      players: outcome.state.players,
      pots: outcome.state.pots,
      nextTurn: null,
      turn: null,
      metadata: outcome.state.metadata,
    });
    syncEngineSnapshot(showdownSnapshot);
    const showdownToken = showdownTokenRef.current + 1;
    showdownTokenRef.current = showdownToken;
    runShowdown({
      players: outcome.state.players,
      setPlayers,
      pots: outcome.state.pots,
      setPots,
      dealerIdx,
      dealNewHand: (seat, snapshot) =>
        startNextHand({
          dealerOverride: seat,
          prevPlayers: snapshot,
        }),
      setShowNextButton,
      setPhase,
      setDrawRound: setDrawRoundValue,
      setTurn,
      setTransitioning,
      setCurrentBet,
      recordActionToLog,
      drawRound: drawRoundParam,
      onHandFinished,
      onShowdownComplete: (updatedPlayers, totalPot, summary) =>
        handleShowdownResult(updatedPlayers, totalPot, summary, showdownToken),
      precomputedResult: {
        summary: outcome.summary ?? [],
        totalPot: outcome.totalPot ?? 0,
        players: outcome.state.players,
        pots: outcome.state.pots,
      },
      engineResolveShowdown: () => outcome,
    });
    return true;
  }

  function handleEngineRoundTransition(drawRoundValue, dealerIndexValue) {
    if (!engine) return false;
    const baseState = getEngineBaseState();
    const reconciledBaseState = {
      ...baseState,
      players: reconcilePlayersForShowdown(
        (baseState?.players ?? []).map(clonePlayerState).filter(Boolean),
      ),
    };
    const outcome = engine.advanceAfterBet(reconciledBaseState, {
      drawRound: drawRoundValue,
      maxDraws: MAX_DRAWS,
      dealerIndex: dealerIndexValue,
      numPlayers: NUM_PLAYERS,
    });
    if (!outcome?.state) return false;
    const outcomeStreet =
      outcome.street ?? outcome.state?.street ?? outcome.state?.phase ?? null;
    if (outcomeStreet === "BET") {
      return false;
    }
    const state = outcome.state;
    const mergedMetadata = {
      ...(state.metadata ?? outcome.metadata ?? baseState.metadata ?? {}),
    };
    if (!mergedMetadata.gameId) {
      mergedMetadata.gameId = stageGameId;
    }
    if (!mergedMetadata.engineId) {
      mergedMetadata.engineId = stageGameId;
    }
    const nextTurnValue =
      typeof state.nextTurn === "number"
        ? state.nextTurn
        : typeof state.turn === "number"
          ? state.turn
          : typeof state.actingPlayerIndex === "number"
            ? state.actingPlayerIndex
            : typeof mergedMetadata.actingPlayerIndex === "number"
              ? mergedMetadata.actingPlayerIndex
              : null;
    const transitionPlayers =
      outcomeStreet === "DRAW"
        ? resetDrawRoundFlags(state.players)
        : state.players;
    const transitionSnapshot = applyDeckSnapshot({
      players: transitionPlayers,
      pots: state.pots,
      phase: outcomeStreet === "DRAW" ? "DRAW" : outcomeStreet,
      nextTurn: nextTurnValue,
      turn: nextTurnValue,
      metadata: mergedMetadata,
    });
    syncEngineSnapshot(transitionSnapshot);
    if (!isTournament) {
      const sessionPhase =
        outcomeStreet === "DRAW"
          ? "DRAW"
          : outcomeStreet === "SHOWDOWN"
            ? "SHOWDOWN"
            : (phaseRef.current ?? phase);
      const sessionRound =
        outcomeStreet === "DRAW"
          ? Number.isFinite(outcome.drawRoundIndex)
            ? outcome.drawRoundIndex
            : drawRoundValue + 1
          : drawRoundValue;
      syncSessionFromSnapshot(
        {
          ...transitionSnapshot,
          phase: sessionPhase,
          drawRound: sessionRound,
          betRoundIndex: sessionRound,
          dealerSeat: dealerIndexValue,
          currentBet: mergedMetadata.currentBet ?? 0,
          betHead: mergedMetadata.betHead ?? null,
          lastAggressor: mergedMetadata.lastAggressor ?? null,
        },
        null,
        { reason: "action" },
      );
    }

    if (outcome.showdown || outcomeStreet === "SHOWDOWN") {
      const showdownToken = showdownTokenRef.current + 1;
      showdownTokenRef.current = showdownToken;
      transitionToShowdownPhase({
        players: state.players,
        pots: state.pots,
        setPlayers,
        setPots,
        setPhase,
        dealerIdx: dealerIndexValue,
        drawRound: drawRoundValue,
        runShowdown,
        dealNewHand: (seat, snapshot) =>
          startNextHand({
            dealerOverride: seat,
            prevPlayers: snapshot,
          }),
        setShowNextButton,
        onShowdownComplete: (updatedPlayers, totalPot, summary) =>
          handleShowdownResult(
            updatedPlayers,
            totalPot,
            summary,
            showdownToken,
          ),
        engineResolveShowdown: () => outcome,
        precomputedResult: {
          summary: outcome.showdownSummary ?? outcome.summary ?? [],
          totalPot:
            outcome.totalPot ??
            outcome.showdownTotal ??
            outcome.state?.metadata?.showdownTotal ??
            0,
          players: state.players,
          pots: state.pots,
        },
        fromPhase: "BET",
        onPhaseTransition: logPhaseTransition,
        onShowdownEntered: logShowdownEvent,
        recordActionToLog,
        onHandFinished,
      });
      return true;
    }

    if (outcome.street === "DRAW") {
      const prevDraw = Number.isFinite(drawRoundTracker.current)
        ? drawRoundTracker.current
        : Number.isFinite(drawRoundValue)
          ? drawRoundValue
          : 0;
      const candidate =
        Number.isFinite(outcome.drawRoundIndex) &&
        outcome.drawRoundIndex != null
          ? outcome.drawRoundIndex
          : prevDraw + 1;
      const normalizedDraw = Math.min(Math.max(candidate, 0), MAX_DRAWS);
      const handleDrawSkip = ({ players: skipPlayers }) => {
        const betReady = resetBetStreetForNextRound(
          skipPlayers ?? state.players ?? [],
        );
        const startSeat = sbIndex(dealerIndexValue);
        const resolvedTurn =
          findNextActiveSeat(betReady, startSeat) ?? startSeat;
        setDrawRoundValue(normalizedDraw);
        setBetRoundValue(normalizedDraw);
        setCurrentBet(0);
        setLastAggressor(null);
        setRaiseCountThisRound(0);
        transitionToBetPhase({
          players: betReady,
          setPlayers,
          setPhase,
          setTurn,
          setBetHead,
          turnSeat: resolvedTurn,
          betHeadSeat: startSeat,
          fromPhase: "DRAW",
          onPhaseTransition: logPhaseTransition,
        });
        if (!isTournament) {
          syncSessionFromSnapshot(
            applyDeckSnapshot({
              players: betReady,
              pots: state.pots ?? [],
              phase: "BET",
              drawRound: normalizedDraw,
              betRoundIndex: normalizedDraw,
              dealerSeat: dealerIndexValue,
              nextTurn: resolvedTurn,
              turn: resolvedTurn,
              currentBet: 0,
              betHead: startSeat,
              lastAggressor: null,
              metadata: {
                ...(mergedMetadata ?? {}),
                currentBet: 0,
                betHead: startSeat,
                lastAggressor: null,
                actingPlayerIndex: resolvedTurn,
                phase: "BET",
              },
            }),
            null,
            { reason: "action" },
          );
        }
      };
      const enteredDraw = transitionToDrawPhase({
        players: transitionPlayers,
        pots: state.pots,
        setPlayers,
        setPots,
        setPhase,
        setDrawRound: setDrawRoundValue,
        setTurn,
        dealerIdx: dealerIndexValue,
        nextRound: normalizedDraw,
        actingPlayerIndex: outcome.actingPlayerIndex,
        NUM_PLAYERS,
        setTransitioning,
        onPhaseTransition: logPhaseTransition,
        fromPhase: "BET",
        meta: mergedMetadata,
        onSkipDrawRound: ({ players: skipPlayers }) =>
          handleDrawSkip({ players: skipPlayers ?? transitionPlayers }),
      });
      if (enteredDraw === false) {
        return true;
      }
      setBetRoundValue(normalizedDraw);
      setPhase("DRAW");
      return true;
    }

    return false;
  }

  function playerCall() {
    if ((isControllerDrivenSingleTable ? controlsPhase : phase) !== "BET") return;
    if (!ensureSeatCanAct(0, "playerCall")) return;
    const liveControllerSnapshot = isControllerDrivenSingleTable
      ? effectiveControllerSnapshot
      : null;
    const basePlayers =
      liveControllerSnapshot?.players ?? playersRef.current ?? players;
    const snap = basePlayers.map(clonePlayerState).filter(Boolean);
    const me = snap[0] ? { ...snap[0] } : null;
    if (!me) return;
    if (me.stack <= 0) {
      console.warn("[BLOCK] Player has no stack -> cannot act");
      return;
    }

    const stackBefore = me.stack;
    const betBefore = me.betThisRound;

    const controllerHero =
      liveControllerSnapshot?.players?.[0] &&
      typeof liveControllerSnapshot.players[0] === "object"
        ? liveControllerSnapshot.players[0]
        : null;
    const badugiActionBet = normalizedGameVariant === APP_VARIANT_IDS.BADUGI
      ? resolveBadugiBetControls(liveControllerSnapshot)
      : null;
    const maxNow = badugiActionBet?.currentBet ?? (Number.isFinite(Number(liveControllerSnapshot?.currentBet))
      ? Number(liveControllerSnapshot.currentBet)
      : maxBetThisRound(snap));
    const heroCommitted = badugiActionBet?.heroBet ?? (Number.isFinite(Number(controllerHero?.betThisStreet))
      ? Number(controllerHero.betThisStreet)
      : Number.isFinite(Number(controllerHero?.betThisRound))
        ? Number(controllerHero.betThisRound)
        : Number.isFinite(Number(me.betThisRound))
          ? Number(me.betThisRound)
          : 0);
    const toCall = Math.max(0, maxNow - heroCommitted);
    const pay = toCall;
    const raiseCountBeforeControllerAction =
      typeof gameControllerRef.current?.raiseCountThisStreet === "number"
        ? gameControllerRef.current.raiseCountThisStreet
        : raiseCountThisRound;
    const controllerOutcome = tryControllerBetAction({
      actionType: toCall === 0 ? "check" : "call",
      amount: toCall,
      seatIndex: 0,
    });
    if (controllerOutcome?.snapshot) {
      const actionPlayers =
        controllerOutcome.actionSnapshot?.players ??
        controllerOutcome.snapshot.players ??
        [];
      const heroAfter = actionPlayers[0] ?? me;
      const heroAfterBet =
        heroAfter.betThisRound ?? heroAfter.betThisStreet ?? betBefore;
      const effectiveRaiseCountTable = raiseCountBeforeControllerAction;
      const actionLabel =
        toCall === 0
          ? "Check"
          : heroAfter.stack === 0 && heroAfterBet > betBefore
            ? "Call (All-in)"
            : "Call";
      logAction(0, actionLabel, {
        toCall,
        pay: Math.min(heroAfterBet - betBefore, toCall),
        newBet: heroAfterBet,
      });
      recordActionToLog({
        phase: "BET",
        round: currentBetRoundIndex(),
        seat: 0,
        playerState: heroAfter,
        type: actionLabel,
        stackBefore,
        stackAfter: heroAfter.stack ?? stackBefore,
        betBefore,
        betAfter: heroAfterBet,
        raiseCountTable: effectiveRaiseCountTable,
        playersAfterSnapshot: actionPlayers,
      });
      syncLegacyFromControllerSnapshot(controllerOutcome.snapshot, {
        seatIndex: 0,
      });
      return;
    }
    if (controllerOutcome?.rejected) {
      console.warn("[CTRL][BET] hero call/check rejected", {
        code: controllerOutcome?.code ?? null,
        message: controllerOutcome?.message ?? "action rejected",
      });
      return;
    }
    if (isSingleTableBadugi) {
      warnLegacySingleTablePath("hero-call/check fallback");
    }

    const applied = applyChips(me, pay);
    me.betThisRound += applied;
    me.lastAction =
      toCall === 0 ? "Check" : applied < toCall ? "Call (All-in)" : "Call";
    logAction(0, me.lastAction, {
      toCall,
      pay: applied,
      newBet: me.betThisRound,
    });
    if (me.stack === 0) me.allIn = true;
    me.hasActedThisRound = true;

    snap[0] = me;

    recordActionToLog({
      phase: "BET",
      round: currentBetRoundIndex(),
      seat: 0,
      playerState: me,
      type: me.lastAction,
      stackBefore,
      stackAfter: me.stack,
      betBefore,
      betAfter: me.betThisRound,
      raiseCountTable: raiseCountThisRound,
    });

    afterBetActionWithSnapshot(snap, 0);
  }

  function playerCheck() {
    if ((isControllerDrivenSingleTable ? controlsPhase : phase) !== "BET") return;
    if (!ensureSeatCanAct(0, "playerCheck")) return;
    const liveControllerSnapshot = isControllerDrivenSingleTable
      ? effectiveControllerSnapshot
      : null;
    const basePlayers =
      liveControllerSnapshot?.players ?? playersRef.current ?? players;
    const snap = basePlayers.map(clonePlayerState).filter(Boolean);
    const me = snap[0] ? { ...snap[0] } : null;
    if (!me) return;
    const controllerHero =
      liveControllerSnapshot?.players?.[0] &&
      typeof liveControllerSnapshot.players[0] === "object"
        ? liveControllerSnapshot.players[0]
        : null;
    const badugiActionBet = normalizedGameVariant === APP_VARIANT_IDS.BADUGI
      ? resolveBadugiBetControls(liveControllerSnapshot)
      : null;
    const maxNow = badugiActionBet?.currentBet ?? (Number.isFinite(Number(liveControllerSnapshot?.currentBet))
      ? Number(liveControllerSnapshot.currentBet)
      : maxBetThisRound(snap));
    const heroCommitted = badugiActionBet?.heroBet ?? (Number.isFinite(Number(controllerHero?.betThisStreet))
      ? Number(controllerHero.betThisStreet)
      : Number.isFinite(Number(controllerHero?.betThisRound))
        ? Number(controllerHero.betThisRound)
        : Number.isFinite(Number(me.betThisRound))
          ? Number(me.betThisRound)
          : 0);
    if (isControllerDrivenSingleTable && maxNow > heroCommitted) {
      if (isSingleTableBadugi) {
        console.warn("[CTRL][BET] stale Badugi check rejected", {
          currentBet: maxNow,
          heroBet: heroCommitted,
        });
        return;
      }
      playerCall();
      return;
    }
    if (!ensureSeatCanAct(0, "playerCheck")) return;
    const raiseCountBeforeControllerAction =
      typeof gameControllerRef.current?.raiseCountThisStreet === "number"
        ? gameControllerRef.current.raiseCountThisStreet
        : raiseCountThisRound;
    const controllerOutcome = tryControllerBetAction({
      actionType: "check",
      seatIndex: 0,
    });
    if (controllerOutcome?.snapshot) {
      const actionPlayers =
        controllerOutcome.actionSnapshot?.players ??
        controllerOutcome.snapshot.players ??
        [];
      const heroAfter = actionPlayers[0] ?? me;
      const heroAfterBet =
        heroAfter.betThisRound ?? heroAfter.betThisStreet ?? me.betThisRound;
      const effectiveRaiseCountTable = raiseCountBeforeControllerAction;
      logAction(0, "Check");
      recordActionToLog({
        phase: "BET",
        round: currentBetRoundIndex(),
        seat: 0,
        playerState: heroAfter,
        type: "Check",
        stackBefore: me.stack,
        stackAfter: heroAfter?.stack ?? me.stack,
        betBefore: me.betThisRound,
        betAfter: heroAfterBet,
        raiseCountTable: effectiveRaiseCountTable,
        playersAfterSnapshot: actionPlayers,
      });
      syncLegacyFromControllerSnapshot(controllerOutcome.snapshot, {
        seatIndex: 0,
      });
      return;
    }
    if (controllerOutcome?.rejected) {
      console.warn("[CTRL][BET] hero check rejected", {
        code: controllerOutcome?.code ?? null,
        message: controllerOutcome?.message ?? "action rejected",
      });
      return;
    }
    if (isSingleTableBadugi) {
      warnLegacySingleTablePath("hero-check fallback");
    }
    if (me.betThisRound === maxNow || me.allIn) {
      me.lastAction = "Check";
      logAction(0, "Check");
      me.hasActedThisRound = true;
      snap[0] = me;
      recordActionToLog({
        phase: "BET",
        round: currentBetRoundIndex(),
        seat: 0,
        playerState: me,
        type: me.lastAction,
        stackBefore: me.stack,
        stackAfter: me.stack,
        betBefore: me.betThisRound,
        betAfter: me.betThisRound,
        raiseCountTable: raiseCountThisRound,
      });

      afterBetActionWithSnapshot(snap, 0);
    } else {
      playerCall();
    }
  }

  function playerRaise(requestedCommit = null) {
    if ((isControllerDrivenSingleTable ? controlsPhase : phase) !== "BET") return;
    if (!ensureSeatCanAct(0, "playerRaise")) return;
    const liveControllerSnapshot = isControllerDrivenSingleTable
      ? effectiveControllerSnapshot
      : null;
    const basePlayers =
      liveControllerSnapshot?.players ?? playersRef.current ?? players;
    const snap = basePlayers.map(clonePlayerState).filter(Boolean);
    const me = snap[0] ? { ...snap[0] } : null;
    if (!me) return;
    const stackBefore = me.stack;
    const betBefore = me.betThisRound;

    if (!ensureSeatCanAct(0, "playerRaise")) return;
    if (me.stack <= 0) {
      console.warn("[BLOCK] Player has no stack -> cannot raise");
      return;
    }

    const badugiActionBet = normalizedGameVariant === APP_VARIANT_IDS.BADUGI
      ? resolveBadugiBetControls(liveControllerSnapshot)
      : null;
    const maxNow = badugiActionBet?.currentBet ?? (Number.isFinite(Number(liveControllerSnapshot?.currentBet))
      ? Number(liveControllerSnapshot.currentBet)
      : maxBetThisRound(snap));
    const heroCommitted = badugiActionBet?.heroBet ?? Number(
      liveControllerSnapshot?.players?.[0]?.betThisStreet ??
        liveControllerSnapshot?.players?.[0]?.betThisRound ??
        me.betThisRound ??
        0,
    );
    const toCall = Math.max(0, maxNow - heroCommitted);
    const usesVariableSizing = betSizingModel?.enabled === true;
    const actionType = usesVariableSizing
      ? betSizingModel.actionType
      : isSingleTableBoardGame && maxNow === 0 ? "bet" : "raise";
    const raiseAmt = usesVariableSizing
      ? Math.max(
          betSizingModel.minCommit,
          Math.min(
            betSizingModel.maxCommit,
            Math.floor(Number(requestedCommit) || betSizingModel.minCommit),
          ),
        )
      : isControllerDrivenSingleTable
        ? currentRaiseUnit
        : betSize;
    const total = usesVariableSizing ? raiseAmt : toCall + raiseAmt;

    const controllerOutcome = tryControllerBetAction({
      actionType,
      // Fixed-limit controllers derive the only legal contribution from their
      // canonical state.  Omitting an explicit amount prevents a render-lagged
      // street counter from turning a visible Raise button into a rejected no-op.
      amount:
        (isSingleTableBadugi || isSingleTableDrawLowball) && !usesVariableSizing ? null : raiseAmt,
      seatIndex: 0,
    });
    if (controllerOutcome?.snapshot) {
      const actionPlayers =
        controllerOutcome.actionSnapshot?.players ??
        controllerOutcome.snapshot.players ??
        [];
      const heroAfter = actionPlayers[0] ?? me;
      const heroAfterBet =
        heroAfter.betThisRound ?? heroAfter.betThisStreet ?? betBefore;
      const payApplied = heroAfterBet - betBefore;
      const actionBaseLabel = actionType === "bet" ? "Bet" : "Raise";
      const actionLabel = heroAfter.stack === 0
        ? `${actionBaseLabel} (All-in)`
        : actionBaseLabel;
      const nextRaiseCount =
        raiseCountThisRound + (actionType === "raise" ? 1 : 0);
      if (actionType === "raise") setRaiseCountThisRound((c) => c + 1);
      setBetHead(0);
      setLastAggressor(0);
      logAction(0, actionLabel, {
        toCall,
        raise: raiseAmt,
        pay: payApplied,
        newBet: heroAfterBet,
        raiseCount: nextRaiseCount,
      });
      const newMax = maxBetThisRound(controllerOutcome.snapshot.players ?? []);
      if (currentBet !== newMax) setCurrentBet(newMax);
      recordActionToLog({
        phase: "BET",
        round: currentBetRoundIndex(),
        seat: 0,
        playerState: heroAfter,
        type: actionLabel,
        stackBefore,
        stackAfter: heroAfter.stack ?? me.stack,
        betBefore,
        betAfter: heroAfterBet,
        raiseCountTable: nextRaiseCount,
        playersAfterSnapshot: actionPlayers,
      });
      syncLegacyFromControllerSnapshot(controllerOutcome.snapshot, {
        seatIndex: 0,
      });
      return;
    }
    if (controllerOutcome?.rejected) {
      if (controllerOutcome.code === "FL_RAISE_CAP") {
        if (isSingleTableBadugi) {
          console.warn("[CTRL][BET] stale Badugi raise rejected at cap");
          return;
        }
        playerCall();
        return;
      }
      console.warn("[CTRL][BET] hero raise rejected", {
        code: controllerOutcome?.code ?? null,
        message: controllerOutcome?.message ?? "action rejected",
      });
      return;
    }
    if (isSingleTableBadugi) {
      warnLegacySingleTablePath("hero-raise fallback");
    }

    const pay = total;
    const applied = applyChips(me, pay);
    me.betThisRound += applied;
    me.lastAction = applied < total ? "Raise (All-in)" : "Raise";

    if (me.stack === 0) me.allIn = true;
    me.hasActedThisRound = true;

    snap[0] = me;

    setRaiseCountThisRound((c) => c + 1);

    setBetHead(0);
    setLastAggressor(0);

    logAction(0, me.lastAction, {
      toCall,
      raise: raiseAmt,
      pay: applied,
      newBet: me.betThisRound,
      raiseCount: raiseCountThisRound + 1,
    });

    const newMax = maxBetThisRound(snap);
    if (currentBet !== newMax) setCurrentBet(newMax);

    recordActionToLog({
      phase: "BET",
      round: currentBetRoundIndex(),
      seat: 0,
      playerState: me,
      type: me.lastAction,
      stackBefore,
      stackAfter: me.stack,
      betBefore,
      betAfter: me.betThisRound,
      raiseCountTable: raiseCountThisRound + 1,
    });

    afterBetActionWithSnapshot(snap, 0);
  }

  /* --- actions: DRAW --- */
  function drawSelected() {
    debugLog(
      `[CHECK] phase=${phase}, drawRound=${drawRound}, MAX_DRAWS=${MAX_DRAWS}`,
    );
    const drawActionPhase = controlsPhase ?? phase;
    const drawActionSeat =
      typeof heroSeatIndex === "number" && heroSeatIndex >= 0
        ? heroSeatIndex
        : 0;
    const drawActionTurn =
      typeof controllerTurn === "number" && !Number.isNaN(controllerTurn)
        ? controllerTurn
        : turn;
    if (drawActionPhase !== "DRAW" || drawActionTurn !== drawActionSeat) return;
    const currentPlayers = playersRef.current ?? players;
    const player = currentPlayers?.[drawActionSeat];
    if (!player || !isSeatEligibleForDraw(player)) {
      logE2EError("Hero draw attempted while draw-ineligible", {
        seat: drawActionSeat,
        context: "drawSelected",
      });
      return;
    }
    if (!ensureSeatCanAct(drawActionSeat, "playerDraw")) return;

    const deckManager = getDeckManager();
    const basePlayers = playersRef.current ?? players;
    const newPlayers = basePlayers.map(clonePlayerState).filter(Boolean);
    const p = newPlayers[drawActionSeat]
      ? {
          ...newPlayers[drawActionSeat],
          hand: Array.isArray(newPlayers[drawActionSeat].hand)
            ? [...newPlayers[drawActionSeat].hand]
            : [],
        }
      : null;
    if (!p) return;

    const sel = heroDrawSelection.slice(
      0,
      heroMaxDrawSelection,
    );
    // Draw-lowball tournament tables are controller-driven too.  Routing them
    // through the legacy deck first duplicates cards because the tournament
    // controller owns a separate canonical deck.  Submit even a zero-card
    // draw directly so "Draw Selected" also acts as a legal stand-pat.
    if (isDrawLowballControllerGame || isSingleTableDramaha) {
      const controllerDrawOutcome = tryControllerBetAction({
        actionType: "draw",
        seatIndex: drawActionSeat,
        metadata: {
          discardIndexes: sel.map((idx) => idx),
          drawIndexes: sel.map((idx) => idx),
          drawRound,
        },
      });
      if (controllerDrawOutcome?.snapshot) {
        const { actionPlayers, actorAfter: heroAfter, actionLabel } =
          resolveControllerDrawHistory({
            outcome: controllerDrawOutcome,
            seat: drawActionSeat,
            playerBefore: p,
            playersBefore: basePlayers,
            payload: { discardIndexes: sel },
          });
        setHeroDrawSelection([]);
        recordActionToLog({
          phase: "DRAW",
          round: drawRound + 1,
          seat: drawActionSeat,
          playerState: heroAfter,
          // The controller may advance to TURN immediately after the final
          // draw and clear lastAction in the returned snapshot. Preserve the
          // submitted draw intent as the canonical history action instead of
          // depending on that post-transition UI field.
          type: actionLabel,
          stackBefore: p.stack,
          stackAfter: heroAfter.stack ?? p.stack,
          betBefore: p.betThisRound,
          betAfter: heroAfter.betThisRound ?? p.betThisRound,
          raiseCountTable: raiseCountThisRound,
          metadata: {
            drawInfo: {
              drawCount: sel.length,
              drawIndexes: sel.map((idx) => idx),
              before: Array.isArray(p.hand) ? [...p.hand] : [],
              after: Array.isArray(heroAfter.hand) ? [...heroAfter.hand] : [],
            },
          },
          playersAfterSnapshot: actionPlayers,
        });
        syncLegacyFromControllerSnapshot(controllerDrawOutcome.snapshot, {
          seatIndex: drawActionSeat,
        });
        return;
      }
      if (controllerDrawOutcome?.rejected) {
        console.warn("[CTRL][DRAW] hero draw rejected", {
          code: controllerDrawOutcome?.code ?? null,
          message: controllerDrawOutcome?.message ?? "action rejected",
        });
        return;
      }
      console.warn(
        "[CTRL][DRAW] controller-driven hero draw returned no snapshot; legacy deck fallback blocked",
      );
      return;
    }
    const activeCardsBeforeDraw = collectActiveCards(basePlayers);
    const stackBefore = p.stack;
    const betBefore = p.betThisRound;
    debugLog("[HERO][DRAW_REQUEST]", {
      heroSeatIndex,
      selectedIndices: sel,
      canDraw: heroCanDraw,
      phase: controlsPhase,
    });

    try {
      assertNoDuplicateCards("[DRAW][HERO][BEFORE]", {
        deck: deckManager?.deck,
        discard: deckManager?.discardPile,
        burn: deckManager?.burnPile,
        ...buildSeatCardBuckets(basePlayers),
      });
    } catch (err) {
      console.error(err);
      throw err;
    }

    const heroSeatHandsBefore = snapshotSeatHands(basePlayers);
    const heroDeckSnapshotBefore =
      typeof deckManager?.snapshot === "function"
        ? deckManager.snapshot()
        : null;
    if (heroDeckSnapshotBefore) {
      console.log("[DECK][UI_BEFORE_DRAW]", {
        context: "[DRAW][HERO]",
        snapshot: heroDeckSnapshotBefore,
        seats: heroSeatHandsBefore,
      });
    }

    let heroDrawLogEntry = null;
    if (sel.length > 0) {
      const beforeHand = [...p.hand];
      const replaced = [];
      const newHand = [...p.hand];

      sel.forEach((i) => {
        let pack = deckManager.draw(1, { activeCards: activeCardsBeforeDraw });
        if (!pack || pack.length === 0) {
          recycleFoldedAndDiscardsBeforeCurrent(newPlayers, 0);
          pack = deckManager.draw(1, {
            activeCards: collectActiveCards(newPlayers),
          });
        }

        if (pack && pack.length > 0) {
          const newCard = pack[0];
          deckManager.discard([newHand[i]]);
          replaced.push({ index: i, oldCard: newHand[i], newCard });
          newHand[i] = newCard;
        } else {
          debugLog(`[DRAW] No card for slot[${i}] -> keep current card`);
        }
      });

      p.hand = [...newHand];

      console.log(`[DRAW] You exchanged ${replaced.length} card(s):`);
      replaced.forEach(({ index, oldCard, newCard }) =>
        console.log(`   slot[${index}] ${oldCard} -> ${newCard}`),
      );

      p.lastAction = `DRAW(${replaced.length})`;
      heroDrawLogEntry = {
        phase: "DRAW",
        round: drawRound + 1,
        seat: 0,
        type: `DRAW (${replaced.length})`,
        stackBefore,
        stackAfter: p.stack,
        betBefore,
        betAfter: p.betThisRound,
        raiseCountTable: raiseCountThisRound,
        metadata: {
          drawInfo: {
            drawCount: replaced.length,
            replacedCards: replaced.map((entry) => ({ ...entry })),
            before: beforeHand,
            after: [...p.hand],
          },
        },
      };
    } else {
      p.lastAction = "Pat";
      heroDrawLogEntry = {
        phase: "DRAW",
        round: drawRound + 1,
        seat: 0,
        type: "Pat",
        stackBefore,
        stackAfter: p.stack,
        betBefore,
        betAfter: p.betThisRound,
        raiseCountTable: raiseCountThisRound,
        metadata: {
          drawInfo: {
            drawCount: 0,
            replacedCards: [],
            before: [...p.hand],
            after: [...p.hand],
          },
        },
      };
    }

    const heroDeckSnapshotAfter =
      typeof deckManager?.snapshot === "function"
        ? deckManager.snapshot()
        : null;
    if (heroDeckSnapshotAfter) {
      console.log("[DECK][UI_AFTER_DRAW]", {
        context: "[DRAW][HERO]",
        snapshot: heroDeckSnapshotAfter,
        seats: snapshotSeatHands(newPlayers),
      });
    }

    verifyDeckIntegrityOrThrow("[DRAW][HERO][AFTER]", newPlayers);

    p.selected = [];
    p.hasDrawn = true;
    p.hasActedThisRound = true;
    p.lastDrawCount = sel.length;
    newPlayers[0] = p;
    setHeroDrawSelection([]);

    try {
      const deckManagerState = getDeckManager();
      assertNoDuplicateCards("[DRAW][HERO]", {
        deck: deckManagerState?.deck,
        discard: deckManagerState?.discardPile,
        burn: deckManagerState?.burnPile,
        ...buildSeatCardBuckets(newPlayers),
      });
    } catch (err) {
      console.error(err);
      throw err;
    }

    const heroDrawInfo = heroDrawLogEntry?.metadata?.drawInfo;
    const controllerDrawMetadata = {
      drawCount: heroDrawInfo?.drawCount ?? sel.length,
      replacedCards: heroDrawInfo?.replacedCards
        ? heroDrawInfo.replacedCards.map((entry) => ({ ...entry }))
        : [],
      handAfter: heroDrawInfo?.after ? [...heroDrawInfo.after] : [...p.hand],
      drawIndexes: sel.map((idx) => idx),
      drawRound,
      actionLabel: heroDrawLogEntry?.type ?? p.lastAction,
    };
    const controllerDrawOutcome = tryControllerBetAction({
      actionType: "draw",
      seatIndex: 0,
      metadata: controllerDrawMetadata,
    });
    if (controllerDrawOutcome?.snapshot) {
      const controllerPlayers = controllerDrawOutcome.snapshot.players ?? [];
      const heroAfter = controllerPlayers[0] ?? p;
      const controllerDrawPhase = String(
        controllerDrawOutcome.snapshot.phase ??
          controllerDrawOutcome.snapshot.street ??
          "",
      ).toUpperCase();
      const controllerDrawActor =
        controllerDrawOutcome.snapshot.currentActor ??
        controllerDrawOutcome.snapshot.actingPlayerIndex ??
        controllerDrawOutcome.snapshot.nextTurn ??
        controllerDrawOutcome.snapshot.turn ??
        null;
      const controllerDrawProgressed =
        controllerDrawPhase !== "DRAW" ||
        heroAfter?.hasDrawn === true ||
        (typeof controllerDrawActor === "number" && controllerDrawActor !== 0);
      if (controllerDrawProgressed) {
        if (heroDrawLogEntry) {
          recordActionToLog({
            ...heroDrawLogEntry,
            playerState: heroAfter,
          });
        }
        syncLegacyFromControllerSnapshot(controllerDrawOutcome.snapshot, {
          seatIndex: 0,
          scheduleAfterBet: true,
        });
        return;
      }
      console.warn(
        "[CTRL][DRAW] controller returned a non-progressing hero snapshot; using committed table draw",
      );
    }
    if (isSingleTableBadugi) {
      warnLegacySingleTablePath("hero-draw fallback");
    }

    const committedSnapshot = newPlayers.map(clonePlayerState).filter(Boolean);
    if (heroDrawLogEntry) {
      recordActionToLog({
        ...heroDrawLogEntry,
        playerState: committedSnapshot[0] ?? p,
      });
    }
    setPlayerSnapshot(committedSnapshot);
    const nextHeroTurn = findNextDrawActorSeat(committedSnapshot, 1);
    if (nextHeroTurn === null) {
      forceFinishRoundRef.current({
        reason: "hero-draw-complete",
        phaseOverride: "DRAW",
        playersSnapshot: committedSnapshot,
      });
      return;
    }
    const safeHeroDrawTurn = nextHeroTurn;
    const heroDrawSnapshot = applyDeckSnapshot({
      players: committedSnapshot,
      pots,
      nextTurn: safeHeroDrawTurn,
      turn: safeHeroDrawTurn,
      metadata: {
        currentBet,
        betHead,
        lastAggressor,
        actingPlayerIndex: safeHeroDrawTurn,
      },
    });
    syncEngineSnapshot(heroDrawSnapshot);
    setTimeout(
      () =>
        afterBetActionWithSnapshot(
          committedSnapshot.map(clonePlayerState).filter(Boolean),
          0,
        ),
      0,
    );
  }

  /* --- NPC auto --- */
  useEffect(() => {
    if (e2eStaticMobileFixtureRef.current) return;
    if (modeRef.current === "tournament-mtt" &&
        tournamentCompletedHandIdRef.current === handIdRef.current && handIdRef.current) return;
    if (modeRef.current === "tournament-mtt" && tournamentStateRef.current?.isFinished) return;
    const activePlayers = playersRef.current ?? [];
    if (!Array.isArray(activePlayers) || activePlayers.length === 0) return;
    const betHelpers = forcedBetHelpersRef.current;
    const drawHelpers = autoDrawHelpersRef.current;
    const seatCount = activePlayers.length;
    const shouldUseControllerActorForAuto = preferControllerActionActor;
    const canonicalActionSeat = shouldUseControllerActorForAuto
      ? resolveCanonicalActionSeat({
          phase,
          controllerTurn,
          legacyTurn: turn,
          players: activePlayers,
        })
      : null;
    const autoTurn =
      shouldUseControllerActorForAuto && typeof canonicalActionSeat === "number"
        ? canonicalActionSeat
        : turn;
    if (
      shouldUseControllerActorForAuto &&
      shouldSyncLegacyTurnToController({
        phase,
        controllerTurn,
        legacyTurn: turn,
        players: activePlayers,
      })
    ) {
      setTurn(controllerTurn);
    }

    if (
      (phase === "BET" || phase === "DRAW") &&
      checkIfOneLeftThenEnd(activePlayers)
    ) {
      return;
    }

    if (
      typeof autoTurn !== "number" ||
      Number.isNaN(autoTurn) ||
      autoTurn < 0 ||
      autoTurn >= seatCount
    ) {
      if (phase === "DRAW") {
        const drawFallback =
          drawHelpers.findNextDrawActorSeat?.(activePlayers) ?? null;
        if (drawFallback === null) {
          forceFinishRoundRef.current({
            reason: "draw-invalid-turn",
            phaseOverride: "DRAW",
            playersSnapshot: activePlayers,
          });
        } else {
          setTurn(drawFallback);
        }
      } else {
        const maxNow = maxBetThisRound(activePlayers);
        const nextBetSeat = findNextBetActorSeat(activePlayers, 0, maxNow);
        if (nextBetSeat !== null) {
          setTurn(nextBetSeat);
        } else {
          forceFinishRoundRef.current({
            reason: "bet-invalid-turn-no-actionable-seat",
            phaseOverride: "BET",
            playersSnapshot: activePlayers,
          });
        }
      }
      return;
    }

    if (phase === "BET" && forcedSeatActionsRef.current.size > 0) {
      const entries = Array.from(forcedSeatActionsRef.current.entries());
      for (const [seat, payload] of entries) {
        if (applyForcedBetAction(seat, payload)) {
          return;
        }
      }
    }
    if (autoTurn === 0) {
      const hero = activePlayers[0];
      const heroCannotBet =
        !hero ||
        isFoldedOrOut(hero) ||
        hero.allIn ||
        Math.max(0, Number(hero.stack) || 0) <= 0;
      if (phase === "BET" && heroCannotBet) {
        const maxNow = maxBetThisRound(activePlayers);
        const nextActor = findNextBetActorSeat(activePlayers, 1, maxNow);
        if (nextActor !== null) {
          setTurn(nextActor);
          return;
        }
        forceFinishRoundRef.current({
          reason: "bet-hero-cannot-act-no-next",
          phaseOverride: "BET",
          playersSnapshot: activePlayers,
        });
        return;
      }
      if (
        phase === "BET" &&
        hero &&
        !needsActionForBet(hero, maxBetThisRound(activePlayers))
      ) {
        const maxNow = maxBetThisRound(activePlayers);
        const nextActor = findNextBetActorSeat(activePlayers, 1, maxNow);
        if (nextActor !== null) {
          setTurn(nextActor);
          return;
        }
        forceFinishRoundRef.current({
          reason: "bet-hero-has-no-pending-action",
          phaseOverride: "BET",
          playersSnapshot: activePlayers,
        });
        return;
      }
      if (phase === "DRAW" && !isSeatEligibleForDraw(hero)) {
        const nextDrawActor =
          drawHelpers.findNextDrawActorSeat?.(activePlayers, 1) ?? null;
        if (nextDrawActor !== null) {
          setTurn(nextDrawActor);
          return;
        }
        forceFinishRoundRef.current({
          reason: "draw-hero-cannot-act-no-next",
          phaseOverride: "DRAW",
          playersSnapshot: activePlayers,
        });
        return;
      }
      const effectiveDrawTurn =
        phase === "DRAW" &&
        typeof controllerTurn === "number" &&
        !Number.isNaN(controllerTurn)
          ? controllerTurn
          : turn;
      if (
        shouldWaitForHeroDrawTurn({
          phase,
          turn: effectiveDrawTurn,
          players: activePlayers,
        })
      ) {
        return;
      }
      if (phase === "DRAW") {
        autoResolveCpuDrawIfNeeded();
        return;
      }
      return;
    }

    const p = activePlayers[autoTurn];
    if (!p || isFoldedOrOut(p)) {
      betHelpers.logE2ESkip?.(autoTurn, "folded_or_out");
      const nxt = nextAliveFrom(activePlayers, autoTurn);
      if (nxt !== null) setTurn(nxt);
      return;
    }

    if (
      runNpcDrawAllInAutoFastPath({
        phase,
        seatIndex: autoTurn,
        player: p,
        autoResolveCpuDrawIfNeeded,
      })
    ) {
      return;
    }

    if (phase === "BET" && (p.allIn || p.stack <= 0)) {
      const maxNow = maxBetThisRound(activePlayers);
      const nextActor = findNextBetActorSeat(
        activePlayers,
        autoTurn + 1,
        maxNow,
      );
      if (nextActor !== null) {
        setTurn(nextActor);
        return;
      }
      forceFinishRoundRef.current({
        reason: "bet-all-in-no-next-actor",
        phaseOverride: "BET",
        playersSnapshot: activePlayers,
      });
      return;
    }

    if (phase === "BET" && isSingleTableStudGame) {
      const remainingPauseMs = studStreetPauseUntilRef.current - Date.now();
      if (remainingPauseMs > 0) {
        const pauseTimer = setTimeout(
          () => {
            setStudStreetPauseToken((token) => token + 1);
          },
          Math.min(remainingPauseMs, STUD_STREET_AUTOPLAY_PAUSE_MS),
        );
        return () => clearTimeout(pauseTimer);
      }
    }

    if (phase === "BET" && isSingleTableBoardGame) {
      const seatToActHint = autoTurn;
      const timer = setTimeout(() => {
        const decisionStartedAt = Date.now();
        if (e2eStaticMobileFixtureRef.current) return;
        const liveControllerSnapshot =
          gameControllerRef.current &&
          typeof gameControllerRef.current.getSnapshot === "function"
            ? gameControllerRef.current.getSnapshot()
            : null;
        const liveControllerActor =
          typeof liveControllerSnapshot?.currentActor === "number"
            ? liveControllerSnapshot.currentActor
            : typeof liveControllerSnapshot?.turn === "number"
              ? liveControllerSnapshot.turn
              : null;
        const seatToAct =
          typeof liveControllerActor === "number"
            ? liveControllerActor
            : seatToActHint;
        if (
          typeof liveControllerActor === "number" &&
          liveControllerActor !== seatToActHint
        ) {
          setTurn(liveControllerActor);
        }
        if (seatToAct === 0) return;
        const snap = (
          liveControllerSnapshot?.players ??
          playersRef.current ??
          activePlayers
        )
          .map(clonePlayerState)
          .filter(Boolean);
        const actor = snap[seatToAct];
        if (!actor || isFoldedOrOut(actor) || actor.allIn || actor.stack <= 0) {
          const nextActor = nextAliveFrom(snap, seatToAct);
          if (nextActor !== null) setTurn(nextActor);
          return;
        }
        const maxNow =
          Number(liveControllerSnapshot?.currentBet ?? maxBetThisRound(snap)) ||
          0;
        const actorBet =
          Number(actor.betThisStreet ?? actor.betThisRound ?? 0) || 0;
        const toCall = Math.max(0, maxNow - actorBet);
        applyForcedBetAction(seatToAct, {
          type: toCall === 0 ? "check" : "call",
          amount: toCall,
          __forceInstant: true,
          decisionSource: "board-controller-auto",
          inferenceTrace: buildNonModelDecisionTrace({
            variantId: gameVariantRef.current, tierId: activeAiTierConfig?.id ?? "standard",
            phase: "BET", reason: "automatic-check-call", startedAt: decisionStartedAt,
          }),
        });
      }, BOARD_NPC_AUTO_ACTION_DELAY_MS);
      return () => clearTimeout(timer);
    }

    const timer = setTimeout(async () => {
      if (e2eStaticMobileFixtureRef.current) return;
      if (phase === "BET") {
        if ((phaseRef.current ?? phase) !== "BET") return;
        const basePlayers = playersRef.current ?? activePlayers;
        const snap = basePlayers.map(clonePlayerState).filter(Boolean);
        const activeSeat = autoTurn;
        const maxNowForClosure = maxBetThisRound(snap);
        if (
          isBetRoundComplete({ players: snap, currentBet: maxNowForClosure })
        ) {
          forceFinishRoundRef.current({
            reason: "npc-bet-round-complete-before-auto",
            phaseOverride: "BET",
            playersSnapshot: snap,
          });
          return;
        }
        if (!betHelpers.ensureSeatCanAct?.(activeSeat, "npcBetAction")) {
          const nxt = nextAliveFrom(snap, activeSeat);
          if (nxt !== null) setTurn(nxt);
          else {
            forceFinishRoundRef.current({
              reason: "npc-bet-seat-cannot-act-no-next",
              phaseOverride: "BET",
              playersSnapshot: snap,
            });
          }
          return;
        }
        if (checkIfOneLeftThenEnd(snap)) {
          return;
        }
        const me = snap[activeSeat] ? { ...snap[activeSeat] } : null;
        if (!me) return;
        if (
          sessionControllerRef.current &&
          typeof sessionControllerRef.current.getCpuAction === "function" &&
          !(normalizedGameVariant === APP_VARIANT_IDS.BADUGI &&
            activeAiTierConfig?.id === "beginner")
        ) {
          const controller = sessionControllerRef.current;
          const controllerState = sessionControllerStateRef.current;
          const legalActions =
            typeof controller?.getLegalActions === "function"
              ? controller.getLegalActions(controllerState, activeSeat)
              : [];
          if (legalActions.length === 0) {
            debugLog(
              "[CPU][WARN]",
              `legalActions empty seat=${activeSeat} actingIdx=${controllerState?.actingPlayerIndex} phase=${phase}`,
              {
                activeSeat,
                actingPlayerIndex: controllerState?.actingPlayerIndex,
                phase,
              },
            );
          }
          const currentControllerBet = maxBetThisRound(snap);
          const actorBet = me.betThisRound ?? me.betThisStreet ?? me.bet ?? 0;
          const safePayload = buildSafeControllerBetAction({
            legalActions,
            currentBet: currentControllerBet,
            actorBet,
          });
          let cpuAction = null;
          try {
            cpuAction =
              typeof controller?.getCpuActionAsync === "function"
                ? await controller.getCpuActionAsync(controllerState, activeSeat, {
                    tierConfig: activeAiTierConfig,
                    personalityId: me?.personalityId ?? "balanced",
                    personality: me?.personality ?? null,
                  })
                : typeof controller?.getCpuAction === "function"
                  ? controller.getCpuAction(controllerState, activeSeat, {
                      tierConfig: activeAiTierConfig,
                      personalityId: me?.personalityId ?? "balanced",
                      personality: me?.personality ?? null,
                    })
                  : null;
          } catch (error) {
            console.warn(
              "[CTRL][CPU] getCpuAction failed; using safe controller fallback",
              error,
            );
          }
          // A watchdog or another action may have advanced while inference
          // was pending. Never apply a decision to a different controller state.
          if (
            sessionControllerRef.current !== controller ||
            sessionControllerStateRef.current !== controllerState ||
            phaseRef.current !== "BET"
          ) return;
          const payload =
            cpuAction?.payload ?? cpuAction ?? safePayload ?? null;
          const applyControllerPayload = (actionPayload) => {
            if (!actionPayload?.type) return null;
            const actionType =
              actionPayload.type ??
              (currentControllerBet > actorBet ? "CALL" : "CHECK");
            const amount =
              typeof actionPayload.amount === "number"
                ? actionPayload.amount
                : Math.max(0, currentControllerBet - actorBet);
            return tryControllerBetAction({
              actionType,
              amount,
              seatIndex: activeSeat,
              metadata: actionPayload ?? {},
            });
          };
          let controllerOutcome = applyControllerPayload(payload);
          if (
            !controllerOutcome?.snapshot &&
            safePayload &&
            payload !== safePayload
          ) {
            controllerOutcome = applyControllerPayload(safePayload);
          }
          if (controllerOutcome?.snapshot) {
            const actionPlayers =
              controllerOutcome.actionSnapshot?.players ??
              controllerOutcome.snapshot.players ??
              [];
            const actorAfter =
              actionPlayers[activeSeat] ?? me;
            betHelpers.logAction?.(
              activeSeat,
              actorAfter?.lastAction ??
                payload?.type ??
                safePayload?.type ??
                "CALL",
              { controller: true },
            );
            betHelpers.recordActionToLog?.({
              phase: "BET",
              round:
                betHelpers.currentBetRoundIndex?.() ?? betRoundTracker.current,
              seat: activeSeat,
              playerState: actorAfter,
              type:
                actorAfter?.lastAction ??
                payload?.type ??
                safePayload?.type ??
                "CALL",
              stackBefore: me.stack,
              stackAfter: actorAfter?.stack ?? me.stack,
              betBefore: me.betThisRound ?? 0,
              betAfter: actorAfter?.betThisRound ?? me.betThisRound ?? 0,
              raiseCountTable: raiseCountThisRound,
              metadata: {
                ...(payload?.metadata ?? {}),
                ...payload,
              },
              playersAfterSnapshot: actionPlayers,
            });
            betHelpers.syncLegacyFromControllerSnapshot?.(
              controllerOutcome.snapshot,
              {
                seatIndex: activeSeat,
              },
            );
            return;
          }
          if (isDrawLowballControllerGame) {
            lastControllerActionFailureRef.current = {
              seat: activeSeat,
              payload,
              code: controllerOutcome?.code ?? "controller-cpu-action-rejected",
              message:
                controllerOutcome?.message ?? "controller CPU action rejected",
              events: Array.isArray(controllerOutcome?.events)
                ? controllerOutcome.events
                : [],
            };
            return;
          }
        }
        const maxNow = maxBetThisRound(snap);
        const toCall = Math.max(0, maxNow - me.betThisRound);
        const evalResult = betHelpers.evaluateBadugi?.(me.hand) ?? {
          ranks: [],
        };
        const madeCards = Array.isArray(evalResult?.ranks)
          ? evalResult.ranks.length
          : 0;
        const activeOpponents = snap.filter(
          (player, seatIndex) =>
            seatIndex !== activeSeat &&
            player &&
            !isFoldedOrOut(player) &&
            !player.allIn,
        ).length;
        const badugiControllerSnapshot =
          normalizedGameVariant === APP_VARIANT_IDS.BADUGI
            ? sessionControllerRef.current?.getUiSnapshot?.(
                sessionControllerStateRef.current,
              )
            : null;
        const effectiveRaiseCount = badugiControllerSnapshot
          ? Number(badugiControllerSnapshot.raiseCountThisRound ?? 0)
          : raiseCountThisRound;
        const effectiveRaiseCap = badugiControllerSnapshot
          ? Number(badugiControllerSnapshot.raiseCap ?? 4)
          : 4;
        const canRaise =
          !me.allIn && me.stack > 0 && activeOpponents > 0 &&
          effectiveRaiseCount < effectiveRaiseCap;
        const standardBetDecision = computeBetDecision({
          context: getAiDecisionContextForActor(me),
          toCall,
          canRaise,
          madeCards,
          betSize,
          actor: me,
          evaluation: evalResult,
          activeOpponents,
          drawRound,
          betRound: betRoundIndex,
        });
        const onnxTier = activeAiTierConfig?.id;
        const shouldUseOnnx = ["beginner", "standard", "pro"].includes(onnxTier);
        const betDecisionStartedAt = Date.now();
        let betInferenceTrace = null;
        let onnxBetDecision = null;
        let onnxBetTimedOut = false;
        if (shouldUseOnnx) {
          const inferenceHandId = handIdRef.current;
          const inferenceBet = me.betThisRound ?? 0;
          const pendingInference = {
            handId: inferenceHandId,
            phase: "BET",
            seatIndex: activeSeat,
          };
          if (
            matchesPendingOnnxInference(
              onnxInferencePendingRef.current,
              pendingInference,
            )
          ) {
            return;
          }
          onnxInferencePendingRef.current = pendingInference;
          const canModelIncreaseBet = canBadugiTrainingModelIncreaseBet({
            stack: me.stack, toCall, liveBetSize: betSize,
            trainerBetSize: drawRound >= 2 ? BB * 2 : BB, canRaise,
          });
          const onnxLegalActions = toCall > 0
            ? ["FOLD", "CALL", ...(canModelIncreaseBet ? ["RAISE"] : [])]
            : ["CHECK", ...(canModelIncreaseBet ? ["BET"] : [])];
          const observation = buildBadugiObservationPayload({
            state: {
              variantId: "D03",
              players: snap,
              phase: "BET",
              street: "BET",
              drawRoundIndex: drawRound,
              maxDrawRounds: MAX_DRAWS,
              currentBet: maxNow,
              raiseCount: raiseCountThisRound,
              dealerIndex: dealerIdx,
              actingPlayerIndex: activeSeat,
              turn: activeSeat,
              pots: potsRef.current,
            },
            seatIndex: activeSeat,
            legalActions: onnxLegalActions,
          });
          const inferenceResult = await runTracedOnnxInferenceWithDeadline(
            onnxTier === "beginner"
              ? inferBadugiBeginnerControllerV2Bet
              : onnxTier === "standard"
                ? inferBadugiStandardControllerV2Bet
                : onnxTier === "pro"
                  ? inferBadugiProControllerV2Bet
                  : inferBetActionWithOnnx, {
              phase: "BET",
              variantId: "D03",
              tierId: onnxTier,
              characterId: me?.characterId ?? me?.cpuCharacterId ?? null,
              observation,
              legalActions: onnxLegalActions,
              betSize,
              v2Controller: sessionControllerRef.current,
              v2State: sessionControllerStateRef.current,
              v2SeatIndex: activeSeat,
              v2Events: handHistoryRef.current?.events ?? [],
              v2Tournament: isTournament,
            },
          );
          if (onnxInferencePendingRef.current === pendingInference) {
            onnxInferencePendingRef.current = null;
          }
          if (inferenceResult.error) {
            console.warn("[ONNX] bet inference failed before fallback", inferenceResult.error);
          }
          betInferenceTrace = inferenceResult.inferenceTrace;
          onnxBetDecision = inferenceResult.decision;
          onnxBetTimedOut = inferenceResult.timedOut;
          const livePlayers = playersRef.current ?? [];
          const liveSeat = livePlayers[activeSeat];
          if (
            phaseRef.current !== "BET" ||
            handIdRef.current !== inferenceHandId ||
            turnRef.current !== activeSeat ||
            !liveSeat ||
            isFoldedOrOut(liveSeat) ||
            liveSeat.allIn ||
            (liveSeat.betThisRound ?? 0) !== inferenceBet ||
            maxBetThisRound(livePlayers) !== maxNow
          ) {
            return;
          }
        }
        const betDecision =
          activeAiTierConfig?.id === "pro" && !shouldUseOnnx
            ? chooseProAction({
                variantId: "D03",
                family: "badugi",
                snapshot: {
                  phase: "BET",
                  street: "BET",
                  drawRoundIndex: drawRound,
                  players: [{ ...me }],
                  actingPlayerIndex: 0,
                },
                legalActions: [
                  "FOLD",
                  toCall === 0 ? "CHECK" : "CALL",
                  ...(canRaise ? ["RAISE"] : []),
                ],
                standardAction: {
                  type: standardBetDecision?.action,
                  confidence: 0.55,
                  reason: standardBetDecision?.reason,
                },
                context: {
                  actor: me,
                  personalityId: me?.personalityId ?? "balanced",
                  personality: me?.personality ?? null,
                },
              })
            : onnxBetDecision
              ? {
                  ...standardBetDecision,
                  ...onnxBetDecision,
                  source: "onnx",
                }
              : shouldUseOnnx
                ? {
                    ...standardBetDecision,
                    source: "onnx-fallback",
                    tierId: onnxTier,
                    fallbackReason: onnxBetTimedOut
                      ? "ONNX_INFERENCE_TIMEOUT"
                      : "ONNX_INFERENCE_UNAVAILABLE",
                  }
                : standardBetDecision;
        const legalBetActions = [
          "FOLD",
          toCall === 0 ? "CHECK" : "CALL",
          ...(canRaise ? ["RAISE"] : []),
        ];
        const badugiValueTelemetry = buildBadugiValueTelemetryFields({
          hand: me.hand,
          phase: "BET",
          drawRound,
          betRound: betRoundIndex,
          legalActions: legalBetActions,
          toCall,
          activeOpponents,
        });
        const normalizedCpuAction = normalizeCpuAction(betDecision, {
          phase: "BET",
          legalActions: legalBetActions,
          toCall,
          fixedLimit: true,
        });
        const fallbackAction = toCall === 0 ? "check" : "call";
        const decisionAction = normalizedCpuAction.legal
          ? normalizedCpuAction.action
          : fallbackAction;
        const fallbackReason =
          normalizedCpuAction.fallbackReason ??
          betDecision?.fallbackReason ??
          betDecision?.fallbackReasonCategory ??
          null;
        const actionPayload = {
          type:
            decisionAction === "fold" ||
            decisionAction === "raise" ||
            decisionAction === "check" ||
            decisionAction === "call"
              ? decisionAction
              : fallbackAction,
          amount: decisionAction === "raise" ? betSize : toCall,
          action: decisionAction,
          selectedAction: decisionAction,
          finalAction: decisionAction,
          __forceInstant: true,
          inferenceTrace: betInferenceTrace ?? buildNonModelDecisionTrace({
            variantId: "D03", tierId: onnxTier, phase: "BET",
            reason: onnxTier === "pro" ? "pro-overlay" : "policy-router", startedAt: betDecisionStartedAt,
          }),
          decisionSource: betDecision?.source ?? "policy-router",
          tierId: betDecision?.tierId ?? activeAiTierConfig?.id,
          modelId: betDecision?.modelId ?? null,
          decisionReason: betDecision?.reason,
          rlRequestSent: shouldUseOnnx,
          rlResponseValid: Boolean(onnxBetDecision),
          rawDecisionType: betDecision?.type ?? null,
          rawDecisionAction: betDecision?.action ?? null,
          rawActionSource: normalizedCpuAction.sourceActionField,
          sourceActionField: normalizedCpuAction.sourceActionField,
          normalizedAction: normalizedCpuAction.action,
          normalized: normalizedCpuAction.normalized,
          normalizationWarnings: normalizedCpuAction.warnings,
          fallbackReason,
          fallbackReasonCategory: fallbackReason,
          legacyTypeAliasNormalized:
            normalizedCpuAction.sourceActionField === "type" &&
            Boolean(betDecision?.type) &&
            normalizedCpuAction.legal,
          adapterMismatch: Boolean(normalizedCpuAction.fallbackReason),
          illegalActionRejected:
            normalizedCpuAction.valid && !normalizedCpuAction.legal,
          legalActions: legalBetActions,
          ...badugiValueTelemetry,
        };

        lastControllerActionFailureRef.current = null;
        if (applyForcedBetAction(activeSeat, actionPayload)) {
          return;
        }
        if (actionPayload?.type === "raise") {
          const fallbackPayload = buildControllerRaiseFallbackPayload(
            actionPayload,
            toCall,
            lastControllerActionFailureRef.current?.code ?? null,
          );
          if (applyForcedBetAction(activeSeat, fallbackPayload)) {
            return;
          }
        }

        if (isSingleTableBadugi) {
          warnLegacySingleTablePath(`npc-bet fallback seat=${activeSeat}`);
        }
      } else if (phase === "DRAW") {
        if ((phaseRef.current ?? phase) !== "DRAW") return;
        autoResolveCpuDrawIfNeeded();
        return;
      }
    }, npcAutoActionDelayMs({ isTournament }));

    return () => clearTimeout(timer);
  }, [
    turn,
    controllerTurn,
    preferControllerActionActor,
    phase,
    deck,
    currentBet,
    transitioning,
    raiseCountThisRound,
    dealerIdx,
    betSize,
    betRoundIndex,
    drawRound,
    MAX_DRAWS,
    debugLog,
    getAiDecisionContextForActor,
    activeAiTierConfig,
    isTournament,
    normalizedGameVariant,
    applyForcedBetAction,
    autoResolveCpuDrawIfNeeded,
    checkIfOneLeftThenEnd,
    isSingleTableBadugi,
    isSingleTableBoardGame,
    isSingleTableDrawLowball,
    isDrawLowballControllerGame,
    isSingleTableStudGame,
    studStreetPauseToken,
    tryControllerBetAction,
  ]);

  useEffect(() => {
    if (phase !== "BET") return;
    const pending = forcedSeatActionsRef.current.get(turn);
    if (pending) {
      applyForcedBetAction(turn, pending);
    }
  }, [phase, turn, applyForcedBetAction]);

  useEffect(() => {
    if (phase !== "DRAW") {
      scheduledFinishDrawRef.current = false;
    }
  }, [phase]);

  useEffect(() => {
    if (phase !== "BET" && phase !== "DRAW") {
      autoProgressWatchdogRef.current = { key: null, at: 0 };
      onnxInferencePendingRef.current = null;
      return;
    }
    const roster = playersRef.current ?? [];
    if (!Array.isArray(roster) || roster.length === 0) return;
    const maxNow = maxBetThisRound(roster);
    const key = JSON.stringify({
      phase,
      turn,
      drawRound,
      maxNow,
      players: roster.map((player) => ({
        folded: !!player?.folded || !!player?.hasFolded,
        allIn: !!player?.allIn,
        seatOut: !!player?.seatOut || !!player?.isBusted,
        stack: Number(player?.stack) || 0,
        bet: Number(player?.betThisRound ?? player?.bet) || 0,
        acted: !!player?.hasActedThisRound,
        drawn: !!player?.hasDrawn,
      })),
    });
    if (autoProgressWatchdogRef.current.key !== key) {
      autoProgressWatchdogRef.current = { key, at: Date.now() };
    }

    const timer = setTimeout(() => {
      const stable = autoProgressWatchdogRef.current;
      if (stable.key !== key || Date.now() - stable.at < 1400) return;
      const live = (playersRef.current ?? [])
        .map(clonePlayerState)
        .filter(Boolean);
      if (!live.length) return;
      const currentPhase = phaseRef.current ?? phase;
      if (currentPhase === "BET") {
        if (isSingleTableBoardGame) {
          const liveControllerSnapshot =
            gameControllerRef.current &&
            typeof gameControllerRef.current.getSnapshot === "function"
              ? gameControllerRef.current.getSnapshot()
              : null;
          const liveControllerActor =
            typeof liveControllerSnapshot?.currentActor === "number"
              ? liveControllerSnapshot.currentActor
              : typeof liveControllerSnapshot?.turn === "number"
                ? liveControllerSnapshot.turn
                : null;
          if (typeof liveControllerActor !== "number") return;
          if (liveControllerActor !== turn) {
            setTurn(liveControllerActor);
          }
          if (liveControllerActor === 0) return;
          const actor =
            liveControllerSnapshot?.players?.[liveControllerActor] ?? null;
          if (
            !actor ||
            isFoldedOrOut(actor) ||
            actor.allIn ||
            (Number(actor.stack) || 0) <= 0
          ) {
            return;
          }
          const liveMax = Number(liveControllerSnapshot?.currentBet ?? 0) || 0;
          const actorBet =
            Number(actor.betThisStreet ?? actor.betThisRound ?? 0) || 0;
          const toCall = Math.max(0, liveMax - actorBet);
          applyForcedBetAction(liveControllerActor, {
            type: toCall === 0 ? "check" : "call",
            amount: toCall,
            __forceInstant: true,
            decisionSource: "board-controller-watchdog",
          });
          return;
        }
        const liveMax = maxBetThisRound(live);
        const currentSeat =
          typeof turn === "number" && needsActionForBet(live[turn], liveMax)
            ? turn
            : findNextBetActorSeat(
                live,
                typeof turn === "number" ? turn + 1 : 0,
                liveMax,
              );
        if (currentSeat === null || typeof currentSeat !== "number") {
          forceFinishRoundRef.current({
            reason: "bet-watchdog-no-actionable-seat",
            phaseOverride: "BET",
            playersSnapshot: live,
          });
          return;
        }
        if (
          (activeAiTierConfig?.id === "beginner" ||
            activeAiTierConfig?.id === "standard" ||
            activeAiTierConfig?.id === "pro") &&
          matchesPendingOnnxInference(onnxInferencePendingRef.current, {
            handId: handIdRef.current,
            phase: "BET",
            seatIndex: currentSeat,
          })
        ) {
          return;
        }
        if (currentSeat !== turn) {
          setTurn(currentSeat);
          return;
        }
        if (currentSeat === 0) {
          const hero = live[0];
          if (
            !hero ||
            isFoldedOrOut(hero) ||
            hero.allIn ||
            (Number(hero.stack) || 0) <= 0
          ) {
            const nextSeat = findNextBetActorSeat(live, 1, liveMax);
            if (nextSeat !== null) {
              setTurn(nextSeat);
            } else {
              forceFinishRoundRef.current({
                reason: "bet-watchdog-hero-blocked",
                phaseOverride: "BET",
                playersSnapshot: live,
              });
            }
          }
          return;
        }
        const actor = live[currentSeat];
        if (
          !actor ||
          isFoldedOrOut(actor) ||
          actor.allIn ||
          (Number(actor.stack) || 0) <= 0
        ) {
          const nextSeat = findNextBetActorSeat(live, currentSeat + 1, liveMax);
          if (nextSeat !== null) setTurn(nextSeat);
          else {
            forceFinishRoundRef.current({
              reason: "bet-watchdog-blocked-actor",
              phaseOverride: "BET",
              playersSnapshot: live,
            });
          }
          return;
        }
        const toCall = Math.max(0, liveMax - (Number(actor.betThisRound) || 0));
        const advanced = applyForcedBetAction(currentSeat, {
          type: toCall === 0 ? "check" : "call",
          amount: toCall,
          __forceInstant: true,
          decisionSource: "bet-watchdog",
        });
        if (!advanced) {
          forceFinishRoundRef.current({
            reason: "bet-watchdog-action-rejected",
            phaseOverride: "BET",
            playersSnapshot: live,
          });
        }
        return;
      }
      if (currentPhase === "DRAW") {
        const currentSeat =
          typeof turn === "number" && isSeatEligibleForDraw(live[turn])
            ? turn
            : findNextDrawActorSeat(
                live,
                typeof turn === "number" ? turn + 1 : 0,
              );
        if (currentSeat === null || typeof currentSeat !== "number") {
          forceFinishRoundRef.current({
            reason: "draw-watchdog-no-actionable-seat",
            phaseOverride: "DRAW",
            playersSnapshot: live,
          });
          return;
        }
        if (
          (activeAiTierConfig?.id === "beginner" ||
            activeAiTierConfig?.id === "standard" ||
            activeAiTierConfig?.id === "pro") &&
          matchesPendingOnnxInference(onnxInferencePendingRef.current, {
            handId: handIdRef.current,
            phase: "DRAW",
            seatIndex: currentSeat,
          })
        ) {
          return;
        }
        if (currentSeat !== turn) {
          setTurn(currentSeat);
          return;
        }
        if (currentSeat !== 0) {
          autoResolveCpuDrawIfNeeded();
        }
      }
    }, 1700);
    return () => clearTimeout(timer);
  }, [
    phase,
    turn,
    drawRound,
    currentBet,
    players,
    activeAiTierConfig,
    isSingleTableBoardGame,
    applyForcedBetAction,
    autoResolveCpuDrawIfNeeded,
    findNextDrawActorSeat,
  ]);

  useEffect(() => {
    if (phase !== "SHOWDOWN") return;
    if (handSavedRef.current) return;

    trySaveHandOnce({ playersSnap: players, dealerIdx, pots });
  }, [phase, showNextButton]); // eslint-disable-line react-hooks/exhaustive-deps

  function trySaveHandOnce({ playersSnap, dealerIdx, pots, potOverride }) {
    if (guestTrial || tournamentStateRef.current?.config?.practiceOnly) { handSavedRef.current = true; return; }
    debugLog("[HISTORY] trySaveHandOnce called");
    try {
      const fallbackTableId =
        tableMetadataRef.current?.tableId ??
        heroTableIdRef.current ??
        heroTableMetaRef.current?.tableId ??
        stageGameId ??
        DEFAULT_GAME_ID;
      const handId =
        handIdRef.current ??
        formatHandIdentifier({
          tableId: fallbackTableId,
          handNumber: handCountRef.current,
          dealerSeat: dealerIdx,
        });
      handIdRef.current = handId;
      const buttonSeat =
        typeof tableMetadataRef.current?.buttonSeat === "number"
          ? tableMetadataRef.current.buttonSeat
          : dealerIdx;
      const sbSeat =
        typeof tableMetadataRef.current?.sbSeat === "number"
          ? tableMetadataRef.current.sbSeat
          : null;
      const bbSeat =
        typeof tableMetadataRef.current?.bbSeat === "number"
          ? tableMetadataRef.current.bbSeat
          : null;

      const pot =
        typeof potOverride === "number"
          ? potOverride
          : Number(
              ((pots || []).reduce((s, p) => s + (p?.amount || 0), 0) || 0) +
                ((playersSnap || []).reduce(
                  (s, p) => s + (p?.betThisRound || 0),
                  0,
                ) || 0),
            ) || 0;

      const active = (playersSnap || []).filter((p) => !isFoldedOrOut(p));
      if (active.length === 0) return;
      let best = active[0];
      for (const p of active) {
        if (compareBadugi(p.hand, best.hand) < 0) best = p;
      }

      const normalizedRecordVariant = normalizeAppVariantId(
        gameVariantRef.current,
      );
      const recordVariantProfile =
        GAME_VARIANTS[normalizedRecordVariant] ?? null;
      const recordVariantId =
        recordVariantProfile?.variantId ?? normalizedRecordVariant;
      const completedHistory = findCompletedHandHistory({
        current: currentHandHistoryRef.current,
        buffer: handHistoryBufferRef.current,
        handId,
      });
      const recordedSeats = completedHistory?.seats ?? [];
      const recordedActions = recordedSeats.flatMap((seatRecord) =>
        (Array.isArray(seatRecord?.actions) ? seatRecord.actions : []).map(
          (action) => ({
            ...action,
            seat:
              typeof action?.seat === "number"
                ? action.seat
                : (seatRecord?.seat ?? null),
          }),
        ),
      );
      const cpuModelEntries = (playersSnap || []).slice(1).map((_player, index) =>
        modelUsedBySeat({
          actions: recordedActions,
          seat: index + 1,
          variantId: recordVariantId,
          tierId: activeAiTierConfig?.id ?? "standard",
        }),
      );
      const cpuModelEntry = sharedModelUsedByHand(cpuModelEntries);
      const resolveStartStack = (seatIndex, player) => {
        const historyStart = Number(recordedSeats?.[seatIndex]?.startStack);
        if (Number.isFinite(historyStart)) return historyStart;
        const runtimeStart = Number(handStartStacksRef.current?.[seatIndex]);
        if (Number.isFinite(runtimeStart)) return runtimeStart;
        const invested = Number(player?.totalInvested);
        if (Number.isFinite(invested)) {
          return Math.max(0, Number(player?.stack ?? 0) + invested);
        }
        return Number(player?.stack ?? 0);
      };
      const recordPlayers = (playersSnap || []).map((p, i) => {
        const isCPU = i !== 0;
        const seatModelEntry = isCPU ? cpuModelEntries[i - 1] : null;
        const startStack = resolveStartStack(i, p);
        const endStack = Number(p?.stack ?? 0);
        return {
          name: p.name ?? `P${i + 1}`,
          seat: i,
          stack: endStack,
          startStack,
          endStack,
          net: Math.round((endStack - startStack) * 1000) / 1000,
          folded: !!p.folded,
          isCPU,
          cpuTier: isCPU
            ? (activeAiTierConfig?.id ?? seatModelEntry?.tier ?? null)
            : null,
          cpuModelId: isCPU
            ? (seatModelEntry?.id ?? null)
            : null,
          cpuModelVersion: isCPU ? (seatModelEntry?.version ?? null) : null,
          featureSet: isCPU ? (seatModelEntry?.featureSet ?? null) : null,
          trainingRun: isCPU ? (seatModelEntry?.trainingRun ?? null) : null,
          trainingCheckpoint: isCPU
            ? (seatModelEntry?.trainingCheckpoint ?? null)
            : null,
          trainingStatus: isCPU
            ? (seatModelEntry?.trainingStatus ?? null)
            : null,
        };
      });
      const heroPlayerRecord = recordPlayers[0] ?? null;
      const heroNet = Number(heroPlayerRecord?.net);
      const heroResult = Number.isFinite(heroNet)
        ? heroNet > 0
          ? "win"
          : heroNet < 0
            ? "loss"
            : "tie"
        : null;

      // NOTE (G-09): Persist the same identifiers/seat metadata that drive
      // action logs so backend HandLog payloads stay aligned with UI history.
      const record = {
        handId,
        ts: Date.now(),
        variantId: recordVariantId,
        variantName:
          recordVariantProfile?.label ??
          completedHistory?.variantName ??
          formatVariantLabel(normalizedRecordVariant),
        tableId: fallbackTableId,
        tableSize: (playersSnap || []).length,
        dealerIdx,
        buttonSeat,
        sbSeat,
        bbSeat,
        heroSeat: 0,
        heroNet,
        heroResult,
        players: recordPlayers,
        actions: recordedActions,
        pot,
        showdown: playersSnap.map((p) => ({
          name: p.name,
          hand: p.hand,
          folded: !!p.folded,
          badugiEval: evaluateBadugi(p.hand),
        })),
        winners: (() => {
          const active = playersSnap.filter((p) => !isFoldedOrOut(p));
          if (active.length === 0) return [];
          let best = active[0];
          for (const p of active) {
            if (compareBadugi(p.hand, best.hand) < 0) best = p;
          }
          return active
            .filter((p) => compareBadugi(p.hand, best.hand) === 0)
            .map((p) => p.name);
        })(),
        winner: (() => {
          const w = (() => {
            const active = playersSnap.filter((p) => !isFoldedOrOut(p));
            if (active.length === 0) return [];
            let best = active[0];
            for (const p of active) {
              if (compareBadugi(p.hand, best.hand) < 0) best = p;
            }
            return active
              .filter((p) => compareBadugi(p.hand, best.hand) === 0)
              .map((p) => p.name);
          })();
          return w.length > 1 ? "split" : (w[0] ?? "-");
        })(),

        raiseStats: {
          perRound: raisePerRound,
          perSeatPerRound: raisePerSeatRound,
          totalRaises: raisePerRound.reduce((a, b) => a + b, 0),
          roundsPlayed: Math.max(1, Math.min(drawRound + 1, 4)),
          lastRoundIndex: Math.min(drawRound, 3), // 0..3
          actionLog: actionLog,
        },
        humanBenchmark: {
          enabled: true,
          schemaVersion: "human-benchmark-v1",
          source: "cash-game",
          heroSeat: 0,
          heroStartStack: heroPlayerRecord?.startStack ?? null,
          heroEndStack: heroPlayerRecord?.endStack ?? null,
          heroNet,
          heroResult,
          variantId: recordVariantId,
          variantName:
            recordVariantProfile?.label ??
            completedHistory?.variantName ??
            formatVariantLabel(normalizedRecordVariant),
          cpuTier: activeAiTierConfig?.id ?? cpuModelEntry?.tier ?? null,
          cpuModelId: cpuModelEntry?.id ?? cpuModelEntry?.modelId ?? null,
          cpuModelVersion: cpuModelEntry?.version ?? null,
          featureSet: cpuModelEntry?.featureSet ?? null,
          trainingRun: cpuModelEntry?.trainingRun ?? null,
          trainingCheckpoint: cpuModelEntry?.trainingCheckpoint ?? null,
          trainingStatus: cpuModelEntry?.trainingStatus ?? null,
        },
      };

      saveRLHandHistory(record);
      // Hand completion trigger: trySaveHandOnce runs after SHOWDOWN and builds the final record.
      const sendId = record.handId ?? record.hand_id ?? record.id;
      if (!sendId) {
        console.warn("[sync] hand-history missing handId", record);
      } else if (!sentHandIdsRef.current.has(sendId)) {
        try {
          enqueueHandRecord(record, { flushNow: true });
          sentHandIdsRef.current.add(sendId);
        } catch (err) {
          console.warn("[sync] hand-history enqueue failed", err);
        }
      }
      console.log("[HISTORY] saveRLHandHistory() called successfully");
      debugLog("[HISTORY] saved:", record.handId, record.winner);
      const heroOutcome = deriveHeroOutcome(record);
      const ratingMode = phase?.includes("TOURNAMENT") ? "tournament" : "ring";
      const stageId = phase?.includes("TOURNAMENT")
        ? `stage-${currentStructure?.level ?? blindLevelIndex + 1}`
        : "ring";
      const preGlobal = ratingState.globalRating ?? 1500;
      const ratingAfter = applyMatchRatings({
        result: heroOutcome?.value ?? 0,
        opponentRating: ratingState.skillRating,
        mixedResult: heroOutcome?.value ?? 0,
        mode: ratingMode,
        stageId,
        metadata: {
          tableSize: record.tableSize,
          blindLevel: blindLevelIndex,
        },
      });
      const ratingDelta = (ratingAfter.globalRating ?? preGlobal) - preGlobal;
      recordHeroTracker(record, heroOutcome, ratingAfter, ratingDelta);
      handSavedRef.current = true;
      // console.debug("Hand saved:", record);
    } catch {
      // console.error("save hand failed", e);
    }
  }

  /* --- UI --- */
  const heroTrackerTotal =
    heroTracker.wins + heroTracker.losses + heroTracker.draws;
  const heroWinRate = heroTrackerTotal
    ? Math.round(
        ((heroTracker.wins + heroTracker.draws * 0.5) / heroTrackerTotal) * 100,
      )
    : 0;
  const seatLayouts = useMemo(() => {
    const drawCashLayouts = [
      "absolute bottom-[-2%] left-1/2 -translate-x-1/2 w-[min(31%,240px)]", // Hero (BTN)
      "absolute bottom-[27%] left-0 w-[min(30%,220px)]", // SB
      "absolute top-[7%] left-0 w-[min(30%,220px)]", // BB
      "absolute top-0 left-1/2 -translate-x-1/2 w-[min(31%,240px)]", // UTG
      "absolute top-[7%] right-0 w-[min(30%,220px)]", // MP
      "absolute bottom-[27%] right-0 w-[min(30%,220px)]", // CO
    ];
    const cashLayouts = [
      "absolute bottom-0 left-1/2 -translate-x-1/2 w-[min(30%,240px)]", // Hero (BTN)
      "absolute bottom-0 left-[1%] w-[min(28%,220px)]", // SB
      "absolute top-0 left-[1%] w-[min(28%,220px)]", // BB
      "absolute top-0 left-1/2 -translate-x-1/2 w-[min(30%,240px)]", // UTG
      "absolute top-0 right-[1%] w-[min(28%,220px)]", // MP
      "absolute bottom-0 right-[1%] w-[min(28%,220px)]", // CO
    ];
    // Tournament tables follow a fixed 6-max oval layout (BTN bottom-center, clockwise SB→CO).
    const tournamentLayouts = [
      "absolute bottom-[-2%] left-1/2 -translate-x-1/2 w-[clamp(190px,21vw,255px)]", // Hero (BTN)
      "absolute bottom-[10%] left-[14%] -translate-x-1/2 w-[clamp(136px,16vw,198px)]", // SB
      "absolute top-[17%] left-[14%] -translate-x-1/2 w-[clamp(136px,16vw,198px)]", // BB
      "absolute top-[0%] left-1/2 -translate-x-1/2 w-[clamp(150px,18vw,220px)]", // UTG
      "absolute top-[17%] left-[86%] -translate-x-1/2 w-[clamp(136px,16vw,198px)]", // MP
      "absolute bottom-[10%] left-[86%] -translate-x-1/2 w-[clamp(136px,16vw,198px)]", // CO
    ];
    const isDrawCashLayout =
      layoutProfile?.layoutGroup === LAYOUT_GROUPS.BADUGI ||
      layoutProfile?.layoutGroup === LAYOUT_GROUPS.DRAW_LOWBALL_5CARD;
    return mode === "tournament-mtt"
      ? tournamentLayouts
      : isDrawCashLayout
        ? drawCashLayouts
        : cashLayouts;
  }, [layoutProfile, mode]);

  const presentationPhase = resolveTablePresentationPhase({
    controllerPhase: effectiveControllerSnapshot?.phase,
    controlsPhase: controlsConfig?.phase,
    legacyPhase: tablePhase,
    resultVisible: handResultVisible || Boolean(sessionSnapshot?.overlays?.handResult?.visible),
    tableFinished: tournamentHeroBustTerminal,
  });
  const {
    tableOuterBg,
    tableSurfaceBg,
    tableBorderColor,
    tableAccentRing,
    phaseTone,
  } = getTablePhaseColors(presentationPhase);

  const tableSummaryProps = {
    phaseTag: hudInfo?.phaseTag ?? phaseTagLocal(),
    drawRound: hudInfo?.drawRound ?? drawRoundSrc,
    maxDraws: hudInfo?.maxDraws ?? MAX_DRAWS,
    betRoundIndex: hudInfo?.betRoundIndex ?? betRoundIndexSrc,
    levelNumber:
      hudInfo?.levelNumber ?? currentStructure.level ?? blindLevelIndex + 1,
    sbValue: hudInfo?.sbValue ?? SB,
    bbValue: hudInfo?.bbValue ?? BB,
    anteValue: hudInfo?.anteValue ?? currentAnte,
    handCount: hudInfo?.handCount ?? handsInLevelDisplay,
    handsCap: hudInfo?.handsCap ?? handsCapDisplay,
    startingStack: hudInfo?.startingStack ?? startingStack,
    showRaiseCount: presentationPhase === "BET",
    raiseCount: raiseStatsSrc?.raiseCountThisRound ?? raiseCountThisRound,
    dealerName:
      hudInfo?.dealerName ??
      seatViews.find((seat) => seat.seatIndex === controllerDealerIdx)?.name ??
      playersSrc[controllerDealerIdx]?.name ??
      "-",
  };
  const heroSeatView = seatViews.find((seat) => seat?.seatIndex === 0) ?? null;
  const badugiBetControls = normalizedGameVariant === APP_VARIANT_IDS.BADUGI
    ? resolveBadugiBetControls(effectiveControllerSnapshot)
    : null;
  const heroPlayerForControlsBase = heroSeatView
    ? {
        ...(playersSrc[0] ? clonePlayerState(playersSrc[0]) : {}),
        ...heroSeatView,
      }
    : (playersSrc[0] ?? null);
  const heroPlayerForControls = badugiBetControls && heroPlayerForControlsBase
    ? { ...heroPlayerForControlsBase, betThisRound: badugiBetControls.heroBet, stack: badugiBetControls.heroStack }
    : heroPlayerForControlsBase;
  const controllerRaiseCountForUi =
    (isSingleTableBoardGame || isSingleTableBadugi) &&
    typeof gameControllerRef.current?.raiseCountThisStreet === "number"
      ? gameControllerRef.current.raiseCountThisStreet
      : null;

  const controlsPhase =
    effectiveControllerSnapshot?.phase ?? controlsConfig?.phase ?? tablePhase;
  const controlsCurrentBet = badugiBetControls?.currentBet ?? resolveActionCurrentBet({
    preferController: preferControllerActionActor,
    controllerCurrentBet: effectiveControllerSnapshot?.currentBet,
    legacyCurrentBet: controlsConfig?.currentBet ?? currentBetSrc,
  });
  const heroBetThisRound = Math.max(
    0,
    Number(
      badugiBetControls?.heroBet ??
        heroPlayerForControls?.betThisStreet ??
        heroPlayerForControls?.betThisRound,
    ) || 0,
  );
  const heroToCall = Math.max(
    0,
    Number(controlsCurrentBet || 0) - heroBetThisRound,
  );
  const currentRaiseCount = Math.max(
    0,
    Number(
      controllerRaiseCountForUi ??
        effectiveControllerSnapshot?.raiseStats?.raiseCountThisRound ??
        effectiveControllerSnapshot?.raiseCountThisRound ??
        effectiveControllerSnapshot?.metadata?.raiseCountThisRound ??
        controlsConfig?.raiseCount ??
        raiseStatsSrc?.raiseCountThisRound ??
        raiseCountThisRound,
    ) || 0,
  );
  const fixedLimitRaiseCap = Math.max(
    1,
    Number(
      effectiveControllerSnapshot?.raiseStats?.raiseCap ??
        effectiveControllerSnapshot?.raiseCap ??
        effectiveControllerSnapshot?.metadata?.raiseCap ??
        controlsConfig?.raiseCap ??
        raiseStatsSrc?.raiseCap,
    ) || 4,
  );
  const currentRaiseUnit = getFixedLimitBetSize({
    baseBet: BB,
    drawRound:
      effectiveControllerSnapshot?.drawRound ??
      effectiveControllerSnapshot?.drawRoundIndex ??
      effectiveControllerSnapshot?.metadata?.drawRound ??
      effectiveControllerSnapshot?.metadata?.drawRoundIndex ??
      drawRoundSrc,
    betRound:
      effectiveControllerSnapshot?.betRoundIndex ??
      effectiveControllerSnapshot?.metadata?.betRoundIndex ??
      betRoundIndexSrc,
    firstBigBetRound: normalizedGameVariant === APP_VARIANT_IDS.BADUGI ? 2 : 1,
  });
  const variableBettingStructure = getVariableBettingStructure(
    normalizedGameVariant,
  );
  const betSizingModel = buildBetSizingModel({
    structure: variableBettingStructure,
    currentBet: controlsCurrentBet,
    heroBet: heroBetThisRound,
    heroStack: heroPlayerForControls?.stack,
    pot: totalPotForDisplay,
    bigBlind: BB,
    lastFullRaiseSize:
      effectiveControllerSnapshot?.lastFullRaiseSize ??
      effectiveControllerSnapshot?.metadata?.lastFullRaiseSize ??
      BB,
  });
  const heroSeatIndex =
    typeof heroSeatView?.seatIndex === "number" ? heroSeatView.seatIndex : 0;
  const badugiLegalActions = badugiBetControls
    ? (sessionControllerRef.current ?? gameControllerRef.current)?.getLegalActions?.(
        { snapshot: effectiveControllerSnapshot }, heroSeatIndex,
      ) ?? null
    : null;
  const currentActorSeat =
    typeof controllerTurn === "number" ? controllerTurn : null;
  const currentActorView =
    currentActorSeat !== null
      ? (seatViews.find((seat) => seat?.seatIndex === currentActorSeat) ??
        playersSrc[currentActorSeat] ??
        null)
      : null;
  const currentActorPosition =
    currentActorSeat !== null
      ? positionName(
          currentActorSeat,
          dealerSeatSrc,
          playersSrc?.length ?? NUM_PLAYERS,
        )
      : null;
  const heroPositionLabel = positionName(
    heroSeatIndex,
    dealerSeatSrc,
    playersSrc?.length ?? NUM_PLAYERS,
  );
  const displayedHandHistory = findCompletedHandHistory({
    current: handHistoryRef.current,
    buffer: handHistoryBufferRef.current,
    handId: handIdRef.current,
  });
  const recentTableActions = (displayedHandHistory?.events ?? [])
    .filter(
      (event) =>
        event?.type === "BET_ACTION" ||
        event?.type === "DRAW_ACTION" ||
        event?.type === "PHASE_TRANSITION",
    )
    .map((event) => {
      if (event.type === "PHASE_TRANSITION") {
        return {
          type: "phase",
          label: `${event.from ?? "START"} -> ${event.to}`,
        };
      }
      const seat = typeof event.seat === "number" ? event.seat : null;
      const player =
        seat !== null
          ? (seatViews.find((entry) => entry?.seatIndex === seat) ??
            playersSrc[seat])
          : null;
      const position =
        seat !== null
          ? positionName(seat, dealerSeatSrc, playersSrc?.length ?? NUM_PLAYERS)
          : null;
      const action = event.type === "DRAW_ACTION" ? "draw" : event.action;
      const amount = Number(event.amount ?? 0) > 0 ? ` ${event.amount}` : "";
      const discarded = Array.isArray(event.discarded)
        ? ` (${event.discarded.length})`
        : "";
      return {
        type: event.type === "DRAW_ACTION" ? "draw" : "bet",
        seat,
        seatName:
          player?.name ?? (seat !== null ? `Seat ${seat + 1}` : "Table"),
        position,
        label: `${position ? `${position} ` : ""}${player?.name ?? "Seat"} ${action}${amount}${discarded}`,
      };
    });
  const actionPanelInfo = {
    handId: handIdRef.current,
    currentBet: Math.max(0, Number(controlsCurrentBet) || 0),
    heroBet: heroBetThisRound,
    toCall: heroToCall,
    raiseCount: currentRaiseCount,
    raiseCap: fixedLimitRaiseCap,
    raiseUnit: currentRaiseUnit,
    capReached: normalizedGameVariant === "deuce_to_seven_single_draw" ? Boolean(heroPlayerForControls?.hasActedThisRound) : currentRaiseCount >= fixedLimitRaiseCap,
    heroPosition: heroPositionLabel,
    currentActorSeat,
    currentActorName: currentActorView?.name ?? null,
    currentActorPosition,
    waitingLabel:
      currentActorSeat === null
        ? (language === "ja" ? "ラウンドを処理中" : "Resolving round")
        : currentActorSeat === heroSeatIndex
          ? (language === "ja" ? `あなたの番 / ${heroPositionLabel}` : `Your action / ${heroPositionLabel}`)
          : `${language === "ja" ? "操作待ち: " : "Waiting for "}${currentActorView?.name ?? `${language === "ja" ? "席" : "Seat"} ${currentActorSeat + 1}`}${
              currentActorPosition ? ` / ${currentActorPosition}` : ""
            }`,
    recentActions: recentTableActions,
  };
  const heroEligible =
    heroPlayerForControls &&
    !heroPlayerForControls.folded &&
    !heroPlayerForControls.seatOut;
  const isActionPhase = controlsPhase === "BET" || controlsPhase === "DRAW";

  const enginePlayersSnapshot =
    isControllerDrivenSingleTable &&
    Array.isArray(effectiveControllerSnapshot?.players)
      ? effectiveControllerSnapshot.players
      : Array.isArray(engineState?.players)
        ? engineState.players
        : playersSrc;
  const heroEngineSeat =
    enginePlayersSnapshot &&
    typeof heroSeatIndex === "number" &&
    enginePlayersSnapshot[heroSeatIndex]
      ? enginePlayersSnapshot[heroSeatIndex]
      : null;
  const heroHasDrawn = Boolean(heroEngineSeat?.hasDrawn);
  const heroAllIn = Boolean(heroEngineSeat?.allIn);
  const heroMaxBetThisRound = maxBetThisRound(
    enginePlayersSnapshot ?? playersSrc ?? [],
  );
  const heroNeedsBetAction =
    controlsPhase === "BET" &&
    heroEligible &&
    needsActionForBet(
      heroEngineSeat ?? playersSrc[heroSeatIndex],
      heroMaxBetThisRound,
    );
  const heroDrawAllowedByEngine =
    controlsPhase === "DRAW" && heroEligible && !heroHasDrawn;
  const heroPhaseNeedsAction =
    controlsPhase === "BET"
      ? heroNeedsBetAction
      : controlsPhase === "DRAW"
        ? heroDrawAllowedByEngine
        : false;

  // Hero controls must follow the same acting seat used by action handlers.
  const heroCanAct =
    isActionPhase &&
    heroEligible &&
    heroPhaseNeedsAction &&
    controllerTurn === heroSeatIndex;
  const heroCanDraw = controlsPhase === "DRAW" && heroCanAct;
  const heroMaxDrawSelection = isSingleTableDramaha
    ? Math.max(0, Number(controllerSnapshot?.maxDiscard ?? 5))
    : MAX_DRAW_SELECTION;

  useEffect(() => {
    if (!heroCanDraw && heroDrawSelection.length > 0) {
      setHeroDrawSelection([]);
    }
  }, [heroCanDraw, heroDrawSelection.length]);

  const handleCardClick = useCallback(
    (cardIdx) => {
      if (!heroCanDraw) return;
      setHeroDrawSelection((prev) => {
        let nextSelection = prev;
        if (prev.includes(cardIdx)) {
          nextSelection = prev.filter((idx) => idx !== cardIdx);
        } else if (prev.length < heroMaxDrawSelection) {
          nextSelection = [...prev, cardIdx].sort((a, b) => a - b);
        }
        return nextSelection;
      });
    },
    [heroCanDraw, heroMaxDrawSelection],
  );

  useEffect(() => {
    if (!isActionPhase) return;
    debugLogRef.current("[HERO][TURN_FLAGS]", {
      phase: controlsPhase,
      heroSeatIndex,
      controllerTurn,
      heroEligible,
      heroCanAct,
      heroNeedsBetAction,
      heroPhaseNeedsAction,
      heroDrawAllowedByEngine,
      heroHasDrawn,
      heroAllIn,
      heroName: heroPlayerForControls?.name ?? "unknown",
    });
  }, [
    isActionPhase,
    controlsPhase,
    heroSeatIndex,
    controllerTurn,
    heroEligible,
    heroCanAct,
    heroNeedsBetAction,
    heroPhaseNeedsAction,
    heroDrawAllowedByEngine,
    heroHasDrawn,
    heroAllIn,
    heroPlayerForControls?.name,
  ]);

  useEffect(() => {
    if (controlsPhase !== "BET" && controlsPhase !== "DRAW") return;
    debugLogRef.current("[TURN_SYNC]", {
      phase: controlsPhase,
      controllerTurn,
      heroSeatIndex,
      heroCanAct,
      seatFlags: seatViews.map((seat, idx) => ({
        idx,
        name: seat?.name ?? players[idx]?.name ?? `Seat ${idx}`,
        isTurn: seat?.isTurn ?? false,
      })),
    });
  }, [
    controlsPhase,
    controllerTurn,
    heroSeatIndex,
    heroCanAct,
    seatViews,
    players,
  ]);

  const loadWarning = uiPerf.loadTime != null && uiPerf.loadTime > 3000;
  const interactionWarning =
    uiPerf.lastInteractionDuration != null &&
    uiPerf.lastInteractionDuration > 100;
  const notificationVariant =
    loadWarning || interactionWarning
      ? "warning"
      : uiPerf.loadTime == null
        ? "info"
        : "success";
  const loadStatus =
    uiPerf.loadTime == null ? "measuring..." : `${uiPerf.loadTime}ms`;
  const interactionStatus =
    uiPerf.lastInteractionDuration == null
      ? "waiting..."
      : `${uiPerf.lastInteractionDuration}ms${uiPerf.lastInteractionLabel ? ` (${uiPerf.lastInteractionLabel})` : ""}`;
  const notificationMessage = formatComment(
    "uiPerfNotification",
    { load: loadStatus, interaction: interactionStatus },
    locale,
  );
  const cashRebuyRequired =
    mode === "cash" &&
    (!canContinueGame(playersSrc) || Number(playersSrc?.[0]?.stack) <= 0);
  const nextHandLabel = formatComment(
    cashRebuyRequired ? "rebuyNextHandButton" : "nextHandButton",
    {},
    language,
  );
  function handleAuthSuccess() {
    setCurrentScreen("menu");
  }
  function handleAuthStateChange(state) {
    authUserIdRef.current = state?.user?.id ?? null;
    setAuthUserId(state?.user?.id ?? null);
    setAuthUsername(state?.user?.username ?? null);
    setAuthToken(state?.accessToken ?? null);
    setAuthTokenType(state?.tokenType ?? null);
    if (typeof state?.isAuthenticated === "boolean") {
      setAuthIsAuthenticated(state.isAuthenticated);
    }
  }

  if (currentScreen === "title") {
    return (
      <>
        <TitleScreen onEnter={handleEnterFromTitle} />
        <SaveFailureNotice language={language} />
        <DebugHud
          enabled={debugFlags.enabled}
          deviceProfile={deviceProfile}
          shouldGateOrientation={shouldGateOrientation}
          debugScale={debugScale}
          screenLabel={screenLabel}
        />
      </>
    );
  }

  if (currentScreen === "menu") {
    return (
      <>
        <AuthProvider>
          <AuthGate allowGuest={guestTrial}
            onAuthenticated={handleAuthSuccess}
            onAuthStateChange={handleAuthStateChange}
          >
            {(cashLaunchRequestRef.current || guestTrial || location.state?.learningVariant || location.state?.mixedProfileId || location.state?.multiGameConfig || location.state?.multiGameResume) ? <LearningGameLaunch
              variantId={guestTrial ? trialVariant : location.state?.learningVariant ?? cashLaunchRequestRef.current?.variantId ?? location.state?.mixedProfileId ?? 'multi-game'}
              onLaunch={(variantId) => {
                const cashTierId = cashLaunchRequestRef.current?.cashTierId;
                cashLaunchRequestRef.current = null;
                navigate(`${location.pathname}${location.search}`, { replace: true, state: null });
                if (guestTrial) { handleSelectRing(trialVariant); return; }
                if (location.state?.multiGameConfig || location.state?.multiGameResume) {
                  if (computeUnlockState(getPlayerProgressFromConsolidated()).multiGameLocked) { navigate('/multigame', { replace: true }); return; }
                  if (location.state.multiGameResume) {
                    const snapshot = loadActiveMTTSnapshot();
                    if (snapshot?.config?.multiGame) resumeTournamentMTT(snapshot);
                    else navigate('/multigame', { replace: true });
                  } else {
                    startTournamentMTT(location.state.multiGameConfig);
                    setCurrentScreen('gameTournament');
                  }
                  return;
                }
                if (location.state?.mixedProfileId) {
                  if (computeUnlockState(getPlayerProgressFromConsolidated()).mixedGameLocked) {
                    navigate("/mixed", { replace: true });
                    return;
                  }
                  const result = mixedGameRef.current?.activateProfile(variantId);
                  if (!result) { navigate("/mixed", { replace: true }); return; }
                  cashMixActiveRef.current = true;
                  dealerChoiceActiveRef.current = Boolean(location.state?.dealerChoice);
                  if (dealerChoiceActiveRef.current) shiftDealerChoiceVariant();
                  handleSelectRing(normalizeAppVariantId(result.gameId), { keepMixed: true });
                } else handleSelectRing(variantId, { cashTierId });
              }}
            /> : <MenuScreenWithLogout
              language={language}
              onChangeLanguage={(nextLanguage) => {
                const next =
                  nextLanguage && MGX_LOCALES[nextLanguage]
                    ? nextLanguage
                    : MGX_DEFAULT_LOCALE;
                setLanguage(next);
                if (typeof window !== "undefined") {
                  try {
                    window.localStorage.setItem(LANGUAGE_STORAGE_KEY, next);
                  } catch (err) {
                    console.warn("language persistence failed", err);
                  }
                }
              }}
              onSelectRing={handleOpenGameSelector}
              onSelectTournament={handleSelectTournament}
              onSelectCareer={handleOpenCareerScreen}
              onSelectSettings={handleSelectSettings}
              onSelectHandHistory={handleOpenHandHistoryScreen}
              coachingPreviewEnabled={coachingPreviewEnabled}
              onLogoutComplete={handleNavigateToTitle}
            />}
          </AuthGate>
        </AuthProvider>
        <SaveFailureNotice language={language} />
        <DebugHud
          enabled={debugFlags.enabled}
          deviceProfile={deviceProfile}
          shouldGateOrientation={shouldGateOrientation}
          debugScale={debugScale}
          screenLabel={screenLabel}
        />
      </>
    );
  }

  if (currentScreen === "settings") {
    return (
      <>
        <div className="min-h-screen bg-slate-950">
          <TitleSettingsScreen embedded onClose={handleBackToMenu}
            backLabel={language === "ja" ? "メニューへ戻る" : "Back to menu"} />
        </div>
        <SaveFailureNotice language={language} />
        <DebugHud
          enabled={debugFlags.enabled}
          deviceProfile={deviceProfile}
          shouldGateOrientation={shouldGateOrientation}
          debugScale={debugScale}
          screenLabel={screenLabel}
        />
      </>
    );
  }

  if (currentScreen === "gameSelector") {
    return (
      <>
        <GameSelectorScreen
          language={language}
          onBack={handleBackToMenu}
          onLaunchVariant={handleSelectRing}
        />
        <SaveFailureNotice language={language} />
        <DebugHud
          enabled={debugFlags.enabled}
          deviceProfile={deviceProfile}
          shouldGateOrientation={shouldGateOrientation}
          debugScale={debugScale}
          screenLabel={screenLabel}
        />
      </>
    );
  }

  if (currentScreen === "tournamentHub") {
    return (
      <>
        <TournamentHubScreen
          activeSnapshot={hubActiveSnapshot}
          onBack={handleBackToMenu}
          onStartTournament={handleStartTournamentFromHub}
          onResumeTournament={handleResumeTournamentFromHub}
          onRetireTournament={handleRetireTournamentFromHub}
        />
        <SaveFailureNotice language={language} />
        <DebugHud
          enabled={debugFlags.enabled}
          deviceProfile={deviceProfile}
          shouldGateOrientation={shouldGateOrientation}
          debugScale={debugScale}
          screenLabel={screenLabel}
        />
      </>
    );
  }

  if (currentScreen === "career") {
    return (
      <>
        <CareerScreen onBack={handleBackToMenu} />
        <SaveFailureNotice language={language} />
        <DebugHud
          enabled={debugFlags.enabled}
          deviceProfile={deviceProfile}
          shouldGateOrientation={shouldGateOrientation}
          debugScale={debugScale}
          screenLabel={screenLabel}
        />
      </>
    );
  }

  if (currentScreen === "handHistory") {
    return (
      <>
        <HandHistoryScreen
          onClose={handleCloseHandHistoryScreen}
          onReplay={handleOpenReplayFromHistory}
          language={language}
        />
        <SaveFailureNotice language={language} />
        <DebugHud
          enabled={debugFlags.enabled}
          deviceProfile={deviceProfile}
          shouldGateOrientation={shouldGateOrientation}
          debugScale={debugScale}
          screenLabel={screenLabel}
        />
      </>
    );
  }

  if (currentScreen === "handReplay") {
    return (
      <>
        <ReplayScreen
          language={language}
          handId={replayHandId}
          target={replayTarget}
          onBack={handleBackFromReplayToHistory}
          onClose={handleExitReplayToMenu}
          backLabel={
            replayTarget?.replayReview?.reviewMode === "tournament"
              ? (language === "ja" ? "結果へ戻る" : "Back to Results")
              : (language === "ja" ? "履歴へ戻る" : "Back to History")
          }
        />
        <SaveFailureNotice language={language} />
        <DebugHud
          enabled={debugFlags.enabled}
          deviceProfile={deviceProfile}
          shouldGateOrientation={shouldGateOrientation}
          debugScale={debugScale}
          screenLabel={screenLabel}
        />
      </>
    );
  }

  if (currentScreen === "chinesePoker" || currentScreen === 'openFaceChinese') {
    return (
      <>
        <AuthProvider>
          <AuthGate allowGuest={guestTrial}
            onAuthenticated={handleAuthSuccess}
            onAuthStateChange={handleAuthStateChange}
          >
            {currentScreen === 'openFaceChinese' ? <OpenFaceChineseScreen guest={guestTrial} onBack={guestTrial ? () => navigate('/try') : handleOpenGameSelector} /> : <ChinesePokerGameScreen guest={guestTrial}
              language={language}
              onBack={guestTrial ? () => navigate('/try') : handleOpenGameSelector}
            />}
          </AuthGate>
        </AuthProvider>
        <SaveFailureNotice language={language} />
        <DebugHud
          enabled={debugFlags.enabled}
          deviceProfile={deviceProfile}
          shouldGateOrientation={shouldGateOrientation}
          debugScale={debugScale}
          screenLabel={screenLabel}
        />
      </>
    );
  }

  const headerLabels =
    MGX_LOCALES[language]?.header ?? MGX_LOCALES[MGX_DEFAULT_LOCALE].header;
  const currentGameVariantId = normalizeAppVariantId(
    gameVariantRef.current ?? gameVariant,
  );
  const currentGameTitle =
    GAME_VARIANTS[currentGameVariantId]?.label ??
    GameRegistry.get(currentGameVariantId)?.label ??
    formatVariantLabel(currentGameVariantId) ??
    "MGX Poker";

  const headerProps = {
    language,
    ratingState,
    rankInfo,
    gameTitle: guestTrial
      ? `${currentGameTitle} · ${language === 'ja' ? '体験' : 'Trial'}${currentGameVariantId === APP_VARIANT_IDS.BADUGI ? ` · ${language === 'ja' ? 'CPU設定' : 'CPU setting'} ${activeAiTierConfig?.label ?? activeAiTierConfig?.id ?? 'Standard'}` : ''}`
      : currentGameTitle,
    labels: headerLabels,
    onNavigateTitle: handleBackToMenu,
    onNavigateLeaderboard: () => navigate("/leaderboard"),
    onNavigateSettings: () => handleOpenGameUtilityModal("settings"),
    onNavigateProfile: () => handleOpenGameUtilityModal("profile"),
    onNavigateHistory: () => handleOpenGameUtilityModal("history"),
  };

  const sidePanelProps = {
    show: !isTournament,
    statusBoardOpen,
    onToggleStatusBoard: () => setStatusBoardOpen((value) => !value),
    seatViews,
    dealerIdx: controllerDealerIdx,
    heroIndex: 0,
    turn: controllerTurn,
    totalPot: totalPotForDisplay,
    seatLabels,
    notificationVariant,
    notificationMessage,
    seatManagerOpen,
    onOpenSeatManager: () => setSeatManagerOpen(true),
    onCloseSeatManager: () => setSeatManagerOpen(false),
    autoRotateSeats,
    onToggleAutoRotateSeats: (value) => setAutoRotateSeats(value),
    seatConfig,
    seatTypeOptions,
    onSeatTypeChange: handleSeatTypeChange,
    startingStack,
    onStartingStackChange: handleStartingStackChange,
    onRotateSeatConfig: () => rotateSeatConfigOnce(1),
    onResetSeatConfig: resetSeatConfigToDefault,
    onRedeal: () => startNextHandRef.current({ dealerOverride: 0 }),
    heroTracker,
    heroTrackerTotal,
    heroWinRate,
    tierOptions,
    devTierOverride,
    onTierOverrideChange: handleTierOverrideChange,
    onClearTierOverride: clearTierOverride,
    p2pCaptureEnabled,
    onToggleP2pCapture: toggleP2pCapture,
    onExportP2pMatches: handleExportP2pMatches,
    aiDecisionSummary,
  };

  const tablePlayers = playersSrc;
  const tablePots = potsSrc;

  const tableProps = {
    mixedRotation: cashMixActiveRef.current && mode === "cash" ? { ...mixedGame?.runtimeState, nextName: dealerChoiceActiveRef.current ? null : mixedGame?.nextVariant?.name, nextId: dealerChoiceActiveRef.current ? null : mixedGame?.nextVariant?.id } : null,
    tableOuterBg,
    tournamentHud,
    tableSurfaceBg,
    tableBorderColor,
    tableAccentRing,
    phaseTone,
    heroTableAnimating,
    isTournament,
    tableSummaryProps,
    seatViews: tableSeatViews,
    eliminatedRailEntries,
    seatLayouts,
    players: tablePlayers,
    pots: tablePots,
    heroSeatIndex,
    heroDrawSelection,
    heroCanDraw,
    controllerTurn,
    controllerDealerIdx: dealerSeatSrc,
    positionNameFn: positionName,
    clonePlayerStateFn: clonePlayerState,
    handleCardClick,
    tablePhase: presentationPhase,
    phase: presentationPhase,
    drawRoundValue: drawRoundSrc,
    betRoundValue: betRoundIndexSrc,
    boardCards: hudInfo?.boardCards ?? controllerSnapshot?.boardCards ?? [],
    streetLabel: hudInfo?.streetLabel ?? "",
    gameVariant: normalizedGameVariant,
    layoutProfile,
  };

  const resultHandId = handIdRef.current;
  const canAutoAdvanceResult = !guestTrial && Boolean(resultHandId) &&
    (sessionSnapshot?.overlays?.showNextButton ?? showNextButton) &&
    (mode === "cash" || mode === "tournament-mtt") &&
    !cashRebuyRequired &&
    (mode !== "tournament-mtt" || (!tournamentBreakState && !tournamentStateRef.current?.isFinished)) &&
    Number(playersSrc?.[heroSeatIndex]?.stack) > 0 && canContinueGame(playersSrc);

  const overlaysProps = {
    guestTrial,
    reviewHandId: guestTrial ? null : handIdRef.current,
    handResultVisible:
      !heroBustOverlayVisible && !tournamentOverlayVisible &&
      (sessionSnapshot?.overlays?.handResult?.visible ?? handResultVisible),
    handResultSummary:
      sessionSnapshot?.overlays?.handResult?.summary ?? handResultSummary,
    onNextHand: guestTrial ? () => navigate('/try') : startNextHand,
    onAutoNextHand: canAutoAdvanceResult ? () =>
      handIdRef.current === resultHandId && !dealingRef.current && startNextHand() : undefined,
    autoNextBlocked: Boolean(gameUtilityModal || cashOutSummary),
    nextHandLabel: guestTrial ? (language === 'ja' ? '体験を終了・種目を選ぶ' : 'Finish trial / choose a game') : nextHandLabel,
    onReplayTarget: handleOpenReplayTarget,
    mode,
    heroBustOverlayVisible,
    heroBustSummary,
    tournamentTitle,
    tournamentOverlayVisible,
    tournamentPlacements,
    tournamentReview,
    tournamentEvent: liveTournamentHudState?.tournamentEvent ?? null,
    onOpenTournamentReviewReplay: handleOpenTournamentReviewReplay,
    onTournamentBackToMenu: handleTournamentBackToMenu,
    onEnterNewTournament: handleEnterNewTournament,
  };

  const controlsProps = {
    heroCanAct,
    heroPlayerForControls,
    controlsPhase,
    controlsCurrentBet,
    legalActions: badugiLegalActions,
    actionPanelInfo,
    betSizingModel,
    playerFold,
    playerCall,
    playerCheck,
    playerRaise,
    drawSelected,
    showNextButton: sessionSnapshot?.overlays?.showNextButton ?? showNextButton,
    heroCanDraw,
    nextHandLabel: guestTrial ? (language === 'ja' ? '体験を終了・種目を選ぶ' : 'Finish trial / choose a game') : nextHandLabel,
    onNextHand: guestTrial ? () => navigate('/try') : startNextHand,
    isCashGame: mode === "cash",
    onCashOut: guestTrial ? () => navigate('/try') : handleCashOut,
  };

  const debugProps = {
    debugMode,
    onToggleDebugMode: () => setDebugMode((value) => !value),
    onEmergencyReset: () =>
      resetTableStateToSafeDefaults({
        reason: "debug-emergency-reset",
        preserveHandCount: false,
      }),
  };

  const gameScreen = (
    <GameScreen
      headerProps={headerProps}
      sidePanelProps={sidePanelProps}
      tableProps={tableProps}
      overlaysProps={overlaysProps}
      controlsProps={controlsProps}
      debugProps={debugProps}
      debugFlags={debugFlags}
      onDebugScale={setDebugScale}
      layoutMode={layoutMode}
    />
  );
  const renderedGameScreen = shouldUseDesktopCanvasScale ? (
    <div
      className="relative w-screen overflow-hidden bg-gray-900"
      style={{ height: "100dvh" }}
    >
      <div
        style={{
          position: "absolute",
          left: 0,
          top: 0,
          width: `${desktopCanvasScale.baseWidth}px`,
          height: `${desktopCanvasScale.baseHeight}px`,
          transformOrigin: "top left",
          transform: `translate(${desktopCanvasScale.offsetX}px, ${desktopCanvasScale.offsetY}px) scale(${desktopCanvasScale.scale})`,
          willChange: "transform",
        }}
      >
        {gameScreen}
      </div>
    </div>
  ) : (
    gameScreen
  );
  const utilityModal = gameUtilityModal ? (
    <GameUtilityModal
      modalName={gameUtilityModal}
      language={language}
      onClose={handleCloseGameUtilityModal}
      onReplay={(handId, target) => {
        handleCloseGameUtilityModal();
        handleOpenReplayFromHistory(handId, target, currentScreen);
      }}
    />
  ) : null;

  return (
    <>
      <AuthProvider>
        <AuthGate allowGuest={guestTrial}
          onAuthenticated={handleAuthSuccess}
          onAuthStateChange={handleAuthStateChange}
        >
          <MobileOrientationGate
            enabled={shouldGateOrientation}
            isPortrait={deviceProfile.isPortrait}
            debugFlags={debugFlags}
          >
            {renderedGameScreen}
          </MobileOrientationGate>
          {utilityModal}
          {cashOutSummary && (
            <CashOutResultModal
              summary={cashOutSummary}
              onClose={handleCloseCashOut}
              onBackToMenu={handleCashOutBackToMenu}
              onNewSession={handleCashOutNewSession}
            />
          )}
        </AuthGate>
      </AuthProvider>
      <SaveFailureNotice language={language} />
      <DebugHud
        enabled={debugFlags.enabled}
        deviceProfile={deviceProfile}
        shouldGateOrientation={shouldGateOrientation}
        debugScale={debugScale}
        screenLabel={screenLabel}
      />
      <MobileQaDebugPanel
        enabled={mobileQaEnabled}
        onReturnToMenu={handleTournamentBackToMenu}
      />
      <BuildInfoBadge visible={showBuildInfo} />
    </>
  );
}

function BuildInfoBadge({ visible }) {
  const forcedVisible =
    typeof window !== "undefined" &&
    window.localStorage.getItem("mgx.showBuildInfo") === "true";
  if (!visible && !forcedVisible) return null;
  const shortCommit = String(BUILD_INFO.commit ?? "unknown").slice(0, 12);
  return (
    <div
      data-testid="mgx-build-info"
      className="fixed bottom-2 left-2 z-[9998] max-w-[92vw] rounded bg-black/75 px-2 py-1 text-[10px] leading-tight text-white shadow"
    >
      <div>commit: {shortCommit}</div>
      <div>build: {BUILD_INFO.buildTime}</div>
      <div>version: {BUILD_INFO.appVersion}</div>
    </div>
  );
}

function GameUtilityModal({ modalName, language, onClose, onReplay }) {
  const titleByModal = {
    settings: language === "ja" ? "設定" : "Settings",
    profile: language === "ja" ? "プロフィール" : "Profile",
    history: language === "ja" ? "履歴" : "History",
  };
  const title = titleByModal[modalName] ?? titleByModal.settings;

  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-[310] flex items-center justify-center bg-black/75 px-4 py-6 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label={title}
      data-testid="game-utility-modal"
    >
      <div className="relative max-h-[88dvh] w-full max-w-6xl overflow-y-auto rounded-3xl border border-white/15 bg-slate-950/95 shadow-2xl">
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-white/10 bg-slate-950/95 px-5 py-4 backdrop-blur">
          <div>
            <p className="text-[10px] uppercase tracking-[0.4em] text-emerald-300">
              MGX
            </p>
            <h2 className="text-lg font-bold text-white">{title}</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full border border-white/25 px-4 py-2 text-xs font-semibold uppercase tracking-[0.25em] text-white/90 transition hover:border-emerald-300/70 hover:text-emerald-200"
          >
            {language === "ja" ? "閉じる" : "Close"}
          </button>
        </div>
        <div className="p-2 sm:p-4">
          {modalName === "settings" && (
            <TitleSettingsScreen embedded onClose={onClose} />
          )}
          {modalName === "profile" && (
            <ProfileStats embedded onClose={onClose} />
          )}
          {modalName === "history" && (
            <HandHistoryScreen
              embedded
              language={language}
              onClose={onClose}
              onReplay={onReplay}
            />
          )}
        </div>
      </div>
    </div>
  );
}

function CashOutResultModal({ summary, onClose, onBackToMenu, onNewSession }) {
  const ja = useLanguage() === "ja";
  const net = Number(summary?.net ?? 0);
  const netLabel = net >= 0 ? `+${net}` : `${net}`;
  const netClass = net >= 0 ? "text-emerald-300" : "text-red-300";
  return (
    <div
      className="fixed inset-0 z-[320] flex items-center justify-center bg-black/70 px-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label={ja ? "精算結果" : "Cash out result"}
    >
      <div className="w-full max-w-md rounded-3xl border border-emerald-300/20 bg-slate-950 p-6 text-white shadow-2xl">
        <div className="mb-5">
          <p className="text-[11px] font-black uppercase tracking-[0.24em] text-emerald-300">
            {ja ? "精算結果" : "Cash Out"}
          </p>
          <h2 className="mt-2 text-2xl font-black">
            {summary?.variantName ?? (ja ? "キャッシュゲーム" : "Cash Game")}
          </h2>
          <p className="mt-1 text-sm text-slate-400">
            {ja ? "今回のキャッシュゲーム結果です。続行するか、ゲーム選択へ戻れます。" : "Review this cash session, continue playing or return to game selection."}
          </p>
        </div>

        <div className="grid grid-cols-2 gap-3 text-sm">
          <div className="rounded-2xl border border-white/10 bg-white/5 p-3">
            <p className="text-slate-500">{ja ? "参加時の持ち点" : "Buy-in"}</p>
            <p className="text-xl font-black">{summary?.buyIn ?? 0}</p>
          </div>
          <div className="rounded-2xl border border-white/10 bg-white/5 p-3">
            <p className="text-slate-500">{ja ? "精算時の持ち点" : "Cash out stack"}</p>
            <p className="text-xl font-black">{summary?.stack ?? 0}</p>
          </div>
          <div className="rounded-2xl border border-white/10 bg-white/5 p-3">
            <p className="text-slate-500">{ja ? "ハンド数" : "Hands"}</p>
            <p className="text-xl font-black" data-testid="cash-out-hands">
              {summary?.hands ?? 0}
            </p>
          </div>
          <div className="rounded-2xl border border-white/10 bg-white/5 p-3">
            <p className="text-slate-500">{ja ? "収支" : "Net"}</p>
            <p className={`text-xl font-black ${netClass}`}>{netLabel}</p>
          </div>
        </div>

        <div className="mt-6 grid gap-2 sm:grid-cols-3">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-white/15 px-3 py-2 text-sm font-bold text-slate-200 hover:bg-white/10"
          >
            {ja ? "続行" : "Continue"}
          </button>
          <button
            type="button"
            onClick={onNewSession}
            className="rounded-xl bg-emerald-500 px-3 py-2 text-sm font-black text-slate-950 hover:bg-emerald-400"
          >
            {ja ? "新しい卓" : "New table"}
          </button>
          <button
            type="button"
            onClick={onBackToMenu}
            className="rounded-xl bg-yellow-400 px-3 py-2 text-sm font-black text-slate-950 hover:bg-yellow-300"
          >
            {ja ? "ゲーム選択" : "Select game"}
          </button>
        </div>
      </div>
    </div>
  );
}

function DebugHud({
  enabled,
  deviceProfile,
  shouldGateOrientation,
  debugScale,
  screenLabel,
}) {
  const [metrics, setMetrics] = useState(() => readDebugMetrics());

  useEffect(() => {
    if (!enabled) return undefined;
    const update = () => setMetrics(readDebugMetrics());
    update();
    const interval = window.setInterval(update, 500);
    window.addEventListener("resize", update);
    window.addEventListener("orientationchange", update);
    const vv = window.visualViewport;
    if (vv) {
      vv.addEventListener("resize", update);
      vv.addEventListener("scroll", update);
    }
    return () => {
      window.clearInterval(interval);
      window.removeEventListener("resize", update);
      window.removeEventListener("orientationchange", update);
      if (vv) {
        vv.removeEventListener("resize", update);
        vv.removeEventListener("scroll", update);
      }
    };
  }, [enabled]);

  if (!enabled) return null;

  const vvText =
    metrics.visualViewportWidth != null && metrics.visualViewportHeight != null
      ? `${metrics.visualViewportWidth}x${metrics.visualViewportHeight}`
      : "n/a";
  const scaleText =
    typeof debugScale === "number" && Number.isFinite(debugScale)
      ? debugScale.toFixed(3)
      : "n/a";

  return (
    <div className="pointer-events-none fixed top-2 left-2 z-[9999] max-w-[92vw] rounded bg-black/70 px-2 py-1 text-[10px] leading-tight text-white shadow">
      <div>href: {metrics.href}</div>
      <div>
        inner: {metrics.innerWidth}x{metrics.innerHeight}
      </div>
      <div>vv: {vvText}</div>
      <div>
        flags: mobile={String(deviceProfile.isMobile)} portrait=
        {String(deviceProfile.isPortrait)} gate={String(shouldGateOrientation)}
      </div>
      <div>scale: {scaleText}</div>
      <div>root children: {metrics.rootChildCount}</div>
      <div>screen: {screenLabel}</div>
    </div>
  );
}

function AuthGate({ children, onAuthenticated, onAuthStateChange, allowGuest = false }) {
  const { authState } = useAuth();
  useEffect(() => {
    if (typeof onAuthStateChange === "function") {
      onAuthStateChange(authState);
    }
  }, [authState, onAuthStateChange]);
  useEffect(() => {
    if (allowGuest || !authState.isAuthenticated || !authState.accessToken) {
      return undefined;
    }
    const stopAutoSync = startAutoSync(30000, {
      accessToken: authState.accessToken,
      tokenType: authState.tokenType,
    });
    return () => {
      if (typeof stopAutoSync === "function") {
        stopAutoSync();
      }
    };
  }, [authState.accessToken, authState.isAuthenticated, authState.tokenType, allowGuest]);
  if (!allowGuest && !authState.isAuthenticated) {
    return <AuthScreen onAuthenticated={onAuthenticated} />;
  }
  return children;
}

function MenuScreenWithLogout({ onLogoutComplete, ...menuProps }) {
  const { authState, logout } = useAuth();
  const [pending, setPending] = useState(false);

  const handleLogout = useCallback(async () => {
    if (pending) return;
    setPending(true);
    const token = authState?.accessToken;
    const tokenType = authState?.tokenType ?? "Bearer";
    try {
      await fetch(`${API_BASE}/auth/logout`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `${tokenType} ${token}` } : {}),
        },
      });
    } catch (err) {
      console.warn("[auth] logout request failed", err);
    } finally {
      logout();
      if (typeof onLogoutComplete === "function") {
        onLogoutComplete();
      }
      setPending(false);
    }
  }, [
    authState?.accessToken,
    authState?.tokenType,
    logout,
    onLogoutComplete,
    pending,
  ]);

  return (
    <div className="relative min-h-screen">
      <MainMenuScreen {...menuProps} />
      <div className="pointer-events-none fixed top-0 right-0 z-50 p-4">
        <button
          type="button"
          onClick={handleLogout}
          disabled={pending}
          className="pointer-events-auto rounded-full border border-white/30 bg-black/60 px-4 py-2 text-xs font-semibold uppercase tracking-[0.4em] text-white backdrop-blur transition hover:border-emerald-400/60 hover:text-emerald-200 disabled:opacity-50"
        >
          {pending
            ? menuProps.language === "ja"
              ? "ログアウト中..."
              : "Logging out..."
            : menuProps.language === "ja"
              ? "ログアウト"
              : "Logout"}
        </button>
      </div>
    </div>
  );
}
