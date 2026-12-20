/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, lazy, Suspense } from 'react';
import { 
  Player, 
  EnvelopeNumber, 
  AccusationSubmission, 
  GameView,
  RoleType,
  CaseScenario,
  EvidenceItem,
  SharedPin,
  getScenarioTotalEnvelopes
} from './types';
import { CASE_SCENARIOS, ROLES } from './data/cases';
import { PlayerSimulatorBar } from './components/PlayerSimulatorBar';
import { PlayerInboxView } from './components/PlayerInboxView';
import { LobbyView } from './components/LobbyView';
import { soundManager } from './utils/audioEffects';
import { mergeScenarios } from './utils/scenarioUtils';
import { shouldShowEnvelopeAd } from './services/monetization';
import {
  ActiveGameSession,
  loadActiveSession,
  saveActiveSession,
  clearActiveSession,
} from './utils/gameSession';

const BriefingView = lazy(() =>
  import('./components/BriefingView').then((m) => ({ default: m.BriefingView }))
);
const WaitingTurnView = lazy(() =>
  import('./components/WaitingTurnView').then((m) => ({ default: m.WaitingTurnView }))
);
const AccusationPhase = lazy(() =>
  import('./components/AccusationPhase').then((m) => ({ default: m.AccusationPhase }))
);
const CaseResolution = lazy(() =>
  import('./components/CaseResolution').then((m) => ({ default: m.CaseResolution }))
);
const AuthModal = lazy(() =>
  import('./components/AuthModal').then((m) => ({ default: m.AuthModal }))
);
const SuspectNotesDrawer = lazy(() =>
  import('./components/SuspectNotesDrawer').then((m) => ({ default: m.SuspectNotesDrawer }))
);
const OnlineRoomModal = lazy(() =>
  import('./components/OnlineRoomModal').then((m) => ({ default: m.OnlineRoomModal }))
);
const AdminDashboardModal = lazy(() =>
  import('./components/AdminDashboardModal').then((m) => ({ default: m.AdminDashboardModal }))
);
const AdGateModal = lazy(() =>
  import('./components/AdGateModal').then((m) => ({ default: m.AdGateModal }))
);
const EnvelopeGateModal = lazy(() =>
  import('./components/EnvelopeGateModal').then((m) => ({ default: m.EnvelopeGateModal }))
);
const LeaderboardModal = lazy(() =>
  import('./components/LeaderboardModal').then((m) => ({ default: m.LeaderboardModal }))
);
const HowToPlayModal = lazy(() =>
  import('./components/HowToPlayModal').then((m) => ({ default: m.HowToPlayModal }))
);
import { 
  auth, 
  testFirestoreConnection,
  checkRedirectResult,
  subscribeToRoom, 
  subscribeToRoomMembers, 
  subscribeToRoomPins,
  subscribeToRoomVotes,
  addOnlineRoomPin,
  advanceOnlineRoomEnvelope,
  submitOnlineVote,
  setOnlineRoomStatus,
  incrementOnlineGateAttempts,
  finishBriefingAndStartFirstEnvelope,
  passEnvelopeInspectorTurn,
  OnlineRoom, 
  OnlineMember,
  DetectiveProfile,
  subscribeToDetectiveAuth,
  subscribeToCustomCases
} from './services/firebase';

export default function App() {
  // Authentication & Online Room State
  const [currentUser, setCurrentUser] = useState<DetectiveProfile | null>(null);
  const [onlineRoomCode, setOnlineRoomCode] = useState<string | null>(null);
  const [onlineRoom, setOnlineRoom] = useState<OnlineRoom | null>(null);
  const [onlineMembers, setOnlineMembers] = useState<OnlineMember[]>([]);
  const [onlinePins, setOnlinePins] = useState<SharedPin[]>([]);
  const [isOnlineModalOpen, setIsOnlineModalOpen] = useState<boolean>(false);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState<boolean>(false);
  const [isAdminModalOpen, setIsAdminModalOpen] = useState<boolean>(false);
  const [isLeaderboardOpen, setIsLeaderboardOpen] = useState<boolean>(false);
  const [isGuideOpen, setIsGuideOpen] = useState<boolean>(false);
  const [pendingNextEnvelope, setPendingNextEnvelope] = useState<number | null>(null);
  const [pendingGateEnvelope, setPendingGateEnvelope] = useState<number | null>(null);
  const [isOffline, setIsOffline] = useState<boolean>(
    typeof navigator !== 'undefined' ? !navigator.onLine : false
  );

  // Scenario and lobby state
  const [selectedScenarioId, setSelectedScenarioId] = useState<string>('bogazda-kayip-koleksiyon');
  const [playerCount, setPlayerCount] = useState<number>(2);
  const [playerNames, setPlayerNames] = useState<string[]>([
    'Dr. Selim (Adli Tıp & Kripto)',
    'Başkomiser Hakan (Profil & Sorgu)',
    'Aslı (Kripto)',
    'Murat (Saha)',
    'Zeynep (Kriminalistik)',
    'Can (Arşiv)',
  ]);

  // Active game view
  const [gameView, setGameView] = useState<GameView>('LOBBY');
  const [currentEnvelope, setCurrentEnvelope] = useState<EnvelopeNumber>(1);
  const [viewingEnvelope, setViewingEnvelope] = useState<EnvelopeNumber>(1);
  const [activePlayerId, setActivePlayerId] = useState<string>('p-1');
  const [isMuted, setIsMuted] = useState<boolean>(false);

  // Evidence tracking
  const [gateAttempts, setGateAttempts] = useState<number>(0);

  // Local turn tracking for offline/simulator
  const [localInspectorId, setLocalInspectorId] = useState<string | null>(null);
  const [localEnvelopeCompleted, setLocalEnvelopeCompleted] = useState<boolean>(false);
  const [savedSession, setSavedSession] = useState<ActiveGameSession | null>(() => loadActiveSession());

  // Dynamic custom cases state
  const [customCases, setCustomCases] = useState<CaseScenario[]>([]);
  const [playtestScenario, setPlaytestScenario] = useState<CaseScenario | null>(null);

  // Accusation submissions: playerId -> submission
  const [submissions, setSubmissions] = useState<Record<string, AccusationSubmission>>({});

  // Merge built-in cases with uploaded custom cases (excluding drafts from lobby)
  const allScenarios = mergeScenarios(CASE_SCENARIOS, customCases, { includeDrafts: false });
  const scenario =
    playtestScenario ||
    allScenarios.find((s) => s.id === selectedScenarioId) ||
    allScenarios[0] ||
    CASE_SCENARIOS[0];
  const totalEnvelopes = getScenarioTotalEnvelopes(scenario);
  const matchedSavedScenario = savedSession
    ? allScenarios.find((s) => s.id === savedSession.scenarioId)
    : undefined;

  // Auto-persist local session during active gameplay and clear on verdict
  useEffect(() => {
    if (onlineRoomCode) return;

    if (
      gameView === 'BRIEFING' ||
      gameView === 'ENVELOPE_ACTIVE' ||
      gameView === 'ACCUSATION'
    ) {
      const nextSession: ActiveGameSession = {
        scenarioId: selectedScenarioId,
        gameView,
        currentEnvelope,
        viewingEnvelope,
        playerCount,
        playerNames,
        activePlayerId,
        localInspectorId,
        localEnvelopeCompleted,
        submissions,
        gateAttempts,
        updatedAt: Date.now(),
      };
      saveActiveSession(nextSession);
      setSavedSession(nextSession);
    } else if (gameView === 'FINAL_VERDICT') {
      clearActiveSession();
      setSavedSession(null);
    }
  }, [
    onlineRoomCode,
    gameView,
    selectedScenarioId,
    currentEnvelope,
    viewingEnvelope,
    playerCount,
    playerNames,
    activePlayerId,
    localInspectorId,
    localEnvelopeCompleted,
    submissions,
    gateAttempts,
  ]);

  // Subscribe to uploaded custom cases from Firestore
  useEffect(() => {
    const unsub = subscribeToCustomCases((cases) => {
      setCustomCases(cases);
    });
    return () => unsub();
  }, []);

  // Auth observer & offline detection + first-visit guide
  useEffect(() => {
    testFirestoreConnection();
    checkRedirectResult().catch((err) => {
      console.warn('Redirect result check:', err);
    });
    const unsub = subscribeToDetectiveAuth((profile) => {
      setCurrentUser(profile);
    });

    const handleOnline = () => setIsOffline(false);
    const handleOffline = () => setIsOffline(true);
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    try {
      const hasRoom = new URLSearchParams(window.location.search).has('room');
      if (!hasRoom && !localStorage.getItem('suc_dosyasi_seen_guide_v1')) {
        setIsGuideOpen(true);
      }
    } catch {
      // ignore
    }

    return () => {
      unsub();
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  // URL Query Parser (?room=KND-884, ?admin=1, or ?autostart=1)
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      const roomParam = params.get('room');
      if (roomParam) {
        setOnlineRoomCode(roomParam.toUpperCase());
        setIsOnlineModalOpen(true);
      }
      if (params.get('autostart') === '1') {
        setGameView('ENVELOPE_ACTIVE');
      }
      if (params.get('admin') === '1' || params.get('yonetici') === '1' || params.get('panel') === '1') {
        setIsAdminModalOpen(true);
      }
    }
  }, []);

  // Real-time Firestore Room Sync
  useEffect(() => {
    if (!onlineRoomCode) return;

    const unsubRoom = subscribeToRoom(onlineRoomCode, (room) => {
      setOnlineRoom(room);
      if (room) {
        setCurrentEnvelope(room.currentEnvelope);
        setSelectedScenarioId(room.scenarioId);
        setGateAttempts(room.gateAttempts || 0);

        if (room.currentEnvelope) {
          setViewingEnvelope((prev) =>
            room.status === 'briefing' || room.currentEnvelope === 1
              ? room.currentEnvelope
              : room.currentEnvelope > prev
              ? room.currentEnvelope
              : prev
          );
        }

        if (room.status === 'briefing') {
          setGameView('BRIEFING');
          setIsOnlineModalOpen(false);
        } else if (room.status === 'playing') {
          setGameView('ENVELOPE_ACTIVE');
          setIsOnlineModalOpen(false);
        } else if (room.status === 'accusation') {
          setGameView('ACCUSATION');
        } else if (room.status === 'finished') {
          setGameView('FINAL_VERDICT');
        }
      }
    });

    const unsubMembers = subscribeToRoomMembers(onlineRoomCode, (members) => {
      setOnlineMembers(members);
    });

    const unsubPins = subscribeToRoomPins(onlineRoomCode, (pins) => {
      setOnlinePins(pins);
    });

    const unsubVotes = subscribeToRoomVotes(onlineRoomCode, (votes) => {
      setSubmissions(votes);
    });

    return () => {
      unsubRoom();
      unsubMembers();
      unsubPins();
      unsubVotes();
    };
  }, [onlineRoomCode]);

  // Build current players list:
  // If in online room with members, use online members; otherwise fallback to local table simulator
  const activeCount = onlineRoom?.playerCount || playerCount;
  const isSolo = activeCount === 1;
  const isTwoPlayer = activeCount === 2;

  const roleKeys: RoleType[] = isSolo
    ? ['forensics']
    : isTwoPlayer
    ? ['forensics', 'profiler']
    : ['forensics', 'cryptology', 'profiler', 'field', 'ballistics', 'archive'];

  const players: Player[] = onlineRoomCode && onlineMembers.length > 0
    ? onlineMembers.map((m, idx) => ({
        id: m.userId,
        name: m.displayName,
        role: m.role,
        avatar: m.photoURL || '',
        isHost: onlineRoom ? m.userId === onlineRoom.hostId : idx === 0,
      }))
    : Array.from({ length: playerCount }).map((_, idx) => ({
        id: `p-${idx + 1}`,
        name: isSolo ? (playerNames[0] || 'Dedektif') : (playerNames[idx] || `Dedektif ${idx + 1}`),
        role: roleKeys[idx % roleKeys.length],
        avatar: '',
        isHost: idx === 0,
      }));

  // If in online mode with members, ensure activePlayer strictly locks to the current user
  useEffect(() => {
    if (onlineRoomCode && onlineMembers.length > 0) {
      let myUid = currentUser?.uid;
      if (!myUid) {
        try {
          const saved = localStorage.getItem('detective_local_user');
          if (saved) {
            const parsed = JSON.parse(saved);
            myUid = parsed.uid;
          }
        } catch (e) {}
      }
      if (myUid) {
        const myMember = onlineMembers.find((m) => m.userId === myUid);
        if (myMember) {
          setActivePlayerId(myMember.userId);
        }
      }
    }
  }, [onlineRoomCode, currentUser, onlineMembers]);

  // Match active player
  const activePlayer = players.find((p) => p.id === activePlayerId) || players[0];

  // Turn management: which players participate in current envelope
  const currentEnvelopeEvidence = scenario.evidence.filter((ev) => ev.envelope === currentEnvelope);

  const participatingPlayers = isSolo
    ? players
    : players.filter((p) => {
        return currentEnvelopeEvidence.some((ev) => {
          if (isTwoPlayer) {
            if (p.role === 'forensics') {
              return ev.roleAccess.includes('forensics') || ev.roleAccess.includes('cryptology');
            }
            if (p.role === 'profiler') {
              const isLab = ev.roleAccess.includes('forensics') || ev.roleAccess.includes('cryptology');
              return !isLab;
            }
          }
          return ev.roleAccess.includes(p.role);
        });
      });

  const activeInspectorIdFromRoom = onlineRoom?.activeInspectorId;
  const isEnvelopeCompleted = Boolean(
    onlineRoomCode
      ? activeInspectorIdFromRoom === 'DONE'
      : localEnvelopeCompleted
  );

  const currentInspectorId = onlineRoomCode
    ? activeInspectorIdFromRoom || (participatingPlayers[0]?.id || players[0]?.id)
    : localInspectorId || (participatingPlayers[0]?.id || players[0]?.id);

  const currentInspectorPlayer = players.find((p) => p.id === currentInspectorId) || participatingPlayers[0] || players[0];
  const currentInspectorName = onlineRoom?.activeInspectorName || currentInspectorPlayer?.name || 'Dedektif';
  const currentInspectorRole = onlineRoom?.activeInspectorRole || currentInspectorPlayer?.role || 'forensics';

  const currentInspectorIndex = participatingPlayers.findIndex((p) => p.id === currentInspectorId);
  const nextInspector = !isSolo && (currentInspectorIndex >= 0 && currentInspectorIndex < participatingPlayers.length - 1)
    ? participatingPlayers[currentInspectorIndex + 1]
    : null;

  // In online multiplayer rooms, every player investigates the active envelope simultaneously on their own device!
  // WaitingTurnView is only for single-device pass-and-play offline mode.
  const isMyTurn = Boolean(onlineRoomCode) || isSolo || isEnvelopeCompleted || (
    activePlayerId === currentInspectorId
  );

  // Host starts the game from Lobby (moves to Briefing)
  const handleStartGame = async () => {
    if (onlineRoomCode) {
      await setOnlineRoomStatus(onlineRoomCode, 'briefing');
      await advanceOnlineRoomEnvelope(onlineRoomCode, 1);
      setViewingEnvelope(1);
    } else {
      clearActiveSession();
      setSavedSession(null);
      setGameView('BRIEFING');
      setCurrentEnvelope(1);
      setViewingEnvelope(1);
      setActivePlayerId(players[0].id);
      setLocalInspectorId(null);
      setLocalEnvelopeCompleted(false);
      setSubmissions({});
      setGateAttempts(0);
    }
  };

  const handleBackToLobby = () => {
    setGameView('LOBBY');
    setOnlineRoomCode(null);
    setOnlineRoom(null);
    setOnlineMembers([]);
    setOnlinePins([]);
    setPlaytestScenario(null);
  };

  const handlePlaytestCase = (sc: CaseScenario) => {
    soundManager.playKeyClick();
    setPlaytestScenario(sc);
    setIsAdminModalOpen(false);
    setOnlineRoomCode(null);
    setSelectedScenarioId(sc.id);
    setCurrentEnvelope(1);
    setViewingEnvelope(1);
    setSubmissions({});
    setGateAttempts(0);
    setLocalInspectorId(null);
    setLocalEnvelopeCompleted(false);
    setGameView('BRIEFING');
  };

  const handleSharePinToRoom = async (ev: EvidenceItem) => {
    if (!onlineRoomCode) return;
    const safeEvidenceId = ev.id.replace(/[^a-zA-Z0-9_-]/g, '_');
    const pin: SharedPin = {
      id: `pin_${safeEvidenceId}_${Date.now()}`,
      evidenceId: ev.id,
      title: ev.title,
      excerpt: (ev.summary || ev.fullReport).slice(0, 400),
      category: ev.category,
      pinnedByPlayerName: activePlayer.name,
      pinnedByRole: activePlayer.role,
      envelope: ev.envelope,
      timestamp: new Date().toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' }),
    };
    await addOnlineRoomPin(onlineRoomCode, pin);
  };

  const handleResumeSavedSession = () => {
    if (!savedSession || !matchedSavedScenario) return;
    soundManager.playKeyClick();
    setSelectedScenarioId(savedSession.scenarioId);
    setPlayerCount(savedSession.playerCount);
    setPlayerNames((prev) =>
      savedSession.playerNames.length >= prev.length
        ? savedSession.playerNames
        : prev.map((name, idx) => savedSession.playerNames[idx] ?? name)
    );
    setCurrentEnvelope(savedSession.currentEnvelope);
    setViewingEnvelope(savedSession.viewingEnvelope);
    setActivePlayerId(savedSession.activePlayerId);
    setLocalInspectorId(savedSession.localInspectorId);
    setLocalEnvelopeCompleted(savedSession.localEnvelopeCompleted);
    setSubmissions(savedSession.submissions);
    setGateAttempts(savedSession.gateAttempts);
    setGameView(savedSession.gameView);
  };

  const handleDiscardSavedSession = () => {
    soundManager.playKeyClick();
    clearActiveSession();
    setSavedSession(null);
  };

  // Host finishes reading briefing aloud and hands first envelope to first specialist
  const handleFinishBriefing = async () => {
    const firstInspector = participatingPlayers[0] || players[0];
    if (onlineRoomCode) {
      await finishBriefingAndStartFirstEnvelope(onlineRoomCode, {
        id: firstInspector.id,
        name: firstInspector.name,
        role: firstInspector.role,
      });
    } else {
      setGameView('ENVELOPE_ACTIVE');
      setLocalInspectorId(firstInspector.id);
      setActivePlayerId(firstInspector.id);
      setLocalEnvelopeCompleted(false);
    }
  };

  // Active inspector closes dossier and passes turn to next player in envelope
  const handlePassTurn = async () => {
    if (nextInspector) {
      if (onlineRoomCode) {
        await passEnvelopeInspectorTurn(onlineRoomCode, {
          id: nextInspector.id,
          name: nextInspector.name,
          role: nextInspector.role,
        });
      } else {
        setLocalInspectorId(nextInspector.id);
        setActivePlayerId(nextInspector.id);
      }
    } else {
      // All participating players have reviewed files in this envelope
      if (onlineRoomCode) {
        await passEnvelopeInspectorTurn(onlineRoomCode, null);
      } else {
        setLocalEnvelopeCompleted(true);
      }
    }
  };

  const handleNameChange = (index: number, newName: string) => {
    setPlayerNames((prev) => {
      const next = [...prev];
      next[index] = newName;
      return next;
    });
  };

  const handleSelectEnvelope = (envNum: number) => {
    setViewingEnvelope(envNum as EnvelopeNumber);
  };

  const executeAdvanceToNextEnvelope = async (nextEnv: number) => {
    if (nextEnv <= totalEnvelopes) {
      const nextEnvelopeEvidence = scenario.evidence.filter((ev) => ev.envelope === nextEnv);
      const nextParticipants = players.filter((p) => {
        return nextEnvelopeEvidence.some((ev) => {
          if (isTwoPlayer) {
            if (p.role === 'forensics') return ev.roleAccess.includes('forensics') || ev.roleAccess.includes('cryptology');
            if (p.role === 'profiler') return !ev.roleAccess.includes('forensics') && !ev.roleAccess.includes('cryptology');
          }
          return ev.roleAccess.includes(p.role);
        });
      });
      const firstInspector = nextParticipants[0] || players[0];

      if (onlineRoomCode) {
        await advanceOnlineRoomEnvelope(onlineRoomCode, nextEnv, totalEnvelopes);
        setViewingEnvelope(nextEnv);
        await passEnvelopeInspectorTurn(onlineRoomCode, {
          id: firstInspector.id,
          name: firstInspector.name,
          role: firstInspector.role,
        });
      } else {
        setCurrentEnvelope(nextEnv);
        setViewingEnvelope(nextEnv);
        setLocalInspectorId(firstInspector.id);
        setActivePlayerId(firstInspector.id);
        setLocalEnvelopeCompleted(false);
      }
    } else {
      if (onlineRoomCode) {
        await setOnlineRoomStatus(onlineRoomCode, 'accusation');
      } else {
        setGameView('ACCUSATION');
      }
    }
  };

  const proceedAfterGate = async (nextEnv: number) => {
    if (nextEnv <= totalEnvelopes && shouldShowEnvelopeAd(scenario)) {
      setPendingNextEnvelope(nextEnv);
      return;
    }
    await executeAdvanceToNextEnvelope(nextEnv);
  };

  const handleAdvanceToNextEnvelope = async () => {
    const nextEnv = currentEnvelope + 1;
    const gateForCurrent = scenario.gates?.[currentEnvelope];

    // Show EnvelopeGateModal only for real multi-option deduction gates
    if (gateForCurrent && gateForCurrent.options.length > 1) {
      setPendingGateEnvelope(currentEnvelope);
      return;
    }

    await proceedAfterGate(nextEnv);
  };

  const handleGoToAccusation = async () => {
    if (onlineRoomCode) {
      await setOnlineRoomStatus(onlineRoomCode, 'accusation');
    } else {
      setGameView('ACCUSATION');
    }
  };

  const handleSubmitVote = async (sub: AccusationSubmission) => {
    // Optimistically update local submissions state immediately
    setSubmissions((prev) => ({
      ...prev,
      [sub.playerId]: sub,
    }));
    if (onlineRoomCode) {
      try {
        await submitOnlineVote(onlineRoomCode, sub);
      } catch (err) {
        console.error('Error submitting vote to room:', err);
      }
    }
  };

  const handleProceedToVerdict = async () => {
    soundManager.playSuccessSound();
    if (onlineRoomCode) {
      await setOnlineRoomStatus(onlineRoomCode, 'finished');
    } else {
      setGameView('FINAL_VERDICT');
      setCurrentEnvelope(totalEnvelopes + 1);
      setViewingEnvelope(totalEnvelopes + 1);
    }
  };

  const handleToggleMute = () => {
    const muted = soundManager.toggleMute();
    setIsMuted(muted);
  };

  const handleGateIncrement = () => {
    if (onlineRoomCode) {
      incrementOnlineGateAttempts(onlineRoomCode);
    } else {
      setGateAttempts((c) => c + 1);
    }
  };

  const unlockedEnvelope = onlineRoom?.currentEnvelope || currentEnvelope;

  return (
    <div className="min-h-screen bg-paper-desk text-[#1f1c18] flex flex-col font-typewriter">
      {playtestScenario && (
        <div className="bg-[#1f1c18] text-[#faf6ed] px-4 py-1.5 text-xs font-typewriter flex flex-wrap items-center justify-between gap-2">
          <span className="truncate">
            PLAYTEST MODU (TASLAK): <strong>{playtestScenario.title}</strong>
          </span>
          <button
            type="button"
            onClick={handleBackToLobby}
            className="px-2.5 py-0.5 rounded-sm bg-[#8b1e1e] hover:bg-[#701616] text-[#faf6ed] text-[11px] font-bold cursor-pointer shrink-0"
          >
            Testten Çık
          </button>
        </div>
      )}
      {isOffline && (
        <div className="bg-[#8b1e1e] text-[#faf6ed] px-4 py-1.5 text-center text-[11px] font-typewriter">
          İnternet bağlantısı kesildi — indirilmiş dosyalarla yerel oyuna devam edebilirsiniz.
        </div>
      )}
      {/* Top Bar (only visible when actively playing an envelope or viewing board) */}
      {gameView !== 'LOBBY' && gameView !== 'BRIEFING' && (
        <PlayerSimulatorBar
          players={players}
          activePlayerId={activePlayerId}
          onSelectPlayer={(id) => {
            setActivePlayerId(id);
          }}
          currentEnvelope={viewingEnvelope}
          unlockedEnvelope={unlockedEnvelope}
          totalEnvelopes={totalEnvelopes}
          onSelectEnvelope={handleSelectEnvelope}
          isMuted={isMuted}
          onToggleMute={handleToggleMute}
          onBackToLobby={handleBackToLobby}
        />
      )}

      {/* Main View Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 md:p-8">
        {gameView === 'LOBBY' && !onlineRoomCode && savedSession && matchedSavedScenario && (
          <div
            role="region"
            aria-label="Yarım Kalan Soruşturma"
            className="mb-5 bg-[#faf6ed] border border-[#d6cdbc] shadow-[0_2px_12px_rgba(31,28,24,0.07)] rounded-sm px-4 py-3 sm:px-5 sm:py-3.5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3"
          >
            <div className="min-w-0">
              <p className="text-[10px] uppercase tracking-[0.18em] text-[#8b1e1e] font-bold mb-0.5">
                Açık Arşiv Dosyası
              </p>
              <p className="text-xs sm:text-sm font-bold text-[#1f1c18] truncate">
                Yarım Kalan Soruşturma: {matchedSavedScenario.title} (Zarf {savedSession.currentEnvelope})
              </p>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={handleResumeSavedSession}
                className="flex-1 sm:flex-initial px-3.5 py-2 rounded-sm bg-[#1f1c18] text-[#faf6ed] hover:bg-[#36312b] text-xs font-bold transition-all cursor-pointer active:scale-95"
              >
                Kaldığın Yerden Devam Et
              </button>
              <button
                type="button"
                onClick={handleDiscardSavedSession}
                className="px-3 py-2 rounded-sm border border-[#c8bfae] bg-[#fffdf8] text-[#8b1e1e] hover:border-[#8b1e1e] text-xs font-bold transition-all cursor-pointer active:scale-95"
              >
                Sıfırla
              </button>
            </div>
          </div>
        )}

        {gameView === 'LOBBY' && (
          <LobbyView
            scenarios={allScenarios}
            selectedScenarioId={selectedScenarioId}
            onSelectScenario={setSelectedScenarioId}
            playerCount={playerCount}
            onChangePlayerCount={setPlayerCount}
            playerNames={playerNames}
            onChangePlayerName={handleNameChange}
            onStartGame={handleStartGame}
            onOpenOnlineModal={() => setIsOnlineModalOpen(true)}
            onOpenAuthModal={() => setIsAuthModalOpen(true)}
            onOpenAdminModal={() => setIsAdminModalOpen(true)}
            onOpenLeaderboard={() => setIsLeaderboardOpen(true)}
            onOpenGuide={() => setIsGuideOpen(true)}
            currentUser={currentUser}
            onlineRoomCode={onlineRoomCode}
          />
        )}

        <Suspense
          fallback={
            <div className="max-w-2xl mx-auto my-8 bg-[#faf6ed] border border-[#d6cdbc] shadow-[0_2px_12px_rgba(31,28,24,0.07)] rounded-sm px-6 py-10 text-center font-typewriter">
              <p className="text-xs uppercase tracking-[0.2em] text-[#7c7265]">
                Arşiv Dosyası Hazırlanıyor...
              </p>
            </div>
          }
        >
          {/* Phase 1: Case Briefing & Prologue Narrative */}
          {gameView === 'BRIEFING' && (
            <BriefingView
              scenario={scenario}
              isHost={onlineRoom ? (currentUser?.uid === onlineRoom.hostId) : true}
              hostName={onlineRoom ? onlineRoom.hostName : (players[0]?.name || 'Masa Şefi')}
              firstInspector={participatingPlayers[0] || players[0]}
              onFinishBriefing={handleFinishBriefing}
            />
          )}

          {/* Active Envelope Inbox Screen: Either the active dossier OR the clean Waiting Screen */}
          {gameView === 'ENVELOPE_ACTIVE' && (
            !isMyTurn ? (
              /* Other players see ONLY logo and active inspector name */
              <WaitingTurnView
                currentEnvelope={viewingEnvelope}
                totalEnvelopes={totalEnvelopes}
                activeInspectorName={currentInspectorName}
                activeInspectorRole={currentInspectorRole}
              />
            ) : (
              /* Active inspector sees their confidential dossier */
              <PlayerInboxView
                player={activePlayer}
                allPlayers={players}
                totalPlayers={onlineRoom?.playerCount || playerCount}
                scenarioId={scenario.id}
                currentEnvelope={viewingEnvelope}
                unlockedEnvelope={unlockedEnvelope}
                totalEnvelopes={totalEnvelopes}
                onSelectEnvelope={handleSelectEnvelope}
                evidenceList={scenario.evidence}
                suspects={scenario.suspects}
                onAdvanceEnvelope={handleAdvanceToNextEnvelope}
                onGoToAccusation={handleGoToAccusation}
                nextInspector={nextInspector}
                onPassTurn={handlePassTurn}
                isEnvelopeCompleted={isEnvelopeCompleted}
                sharedPins={onlinePins}
                onSharePin={onlineRoomCode ? handleSharePinToRoom : undefined}
              />
            )
          )}

          {/* Final Accusation & Debate Phase */}
          {gameView === 'ACCUSATION' && (
            <AccusationPhase
              scenario={scenario}
              players={players}
              suspects={scenario.suspects}
              activePlayerId={activePlayerId}
              submissions={submissions}
              onSubmitVote={handleSubmitVote}
              onProceedToVerdict={handleProceedToVerdict}
            />
          )}

          {/* Final Verdict & Scorecard Screen */}
          {gameView === 'FINAL_VERDICT' && (
            <CaseResolution
              scenario={scenario}
              players={players}
              submissions={submissions}
              gateAttempts={gateAttempts}
              onRestartGame={handleStartGame}
              onBackToLobby={handleBackToLobby}
              currentUser={currentUser}
              onOpenAuthModal={() => setIsAuthModalOpen(true)}
            />
          )}
        </Suspense>
      </main>

      {(gameView === 'BRIEFING' || gameView === 'ENVELOPE_ACTIVE' || gameView === 'ACCUSATION') && (
        <Suspense fallback={null}>
          <SuspectNotesDrawer
            scenarioId={scenario.id}
            suspects={scenario.suspects}
            evidenceList={scenario.evidence}
            unlockedEnvelope={unlockedEnvelope}
          />
        </Suspense>
      )}

      <Suspense fallback={null}>
        {/* Online Room & WhatsApp Modal */}
        {isOnlineModalOpen && (
          <OnlineRoomModal
            currentUser={currentUser}
            currentRoom={onlineRoom}
            roomMembers={onlineMembers}
            scenarios={allScenarios}
            selectedScenarioId={selectedScenarioId}
            onSelectScenario={setSelectedScenarioId}
            playerCount={playerCount}
            onChangePlayerCount={setPlayerCount}
            initialRoomCode={onlineRoomCode}
            onRoomJoined={(code) => {
              setOnlineRoomCode(code);
            }}
            onStartOnlineGame={handleStartGame}
            onClose={() => setIsOnlineModalOpen(false)}
          />
        )}

        {/* Admin Dashboard & Mobile Stores Blueprint Modal */}
        {isAdminModalOpen && (
          <AdminDashboardModal
            currentUser={currentUser}
            customCases={customCases}
            onPlaytestCase={handlePlaytestCase}
            onClose={() => setIsAdminModalOpen(false)}
          />
        )}

        {/* Detective Leaderboard Modal */}
        {isLeaderboardOpen && (
          <LeaderboardModal
            currentUser={currentUser}
            onClose={() => setIsLeaderboardOpen(false)}
          />
        )}

        {/* First-Time How-To-Play Modal */}
        {isGuideOpen && (
          <HowToPlayModal onClose={() => setIsGuideOpen(false)} />
        )}

        {/* Envelope Deduction Gate Modal (when envelope has a multi-option gate) */}
        {pendingGateEnvelope !== null && scenario.gates?.[pendingGateEnvelope] && (
          <EnvelopeGateModal
            gate={scenario.gates[pendingGateEnvelope]}
            currentEnvelope={pendingGateEnvelope}
            totalEnvelopes={totalEnvelopes}
            activeRole={activePlayer.role}
            onIncrementAttempts={handleGateIncrement}
            onClose={() => setPendingGateEnvelope(null)}
            onSuccessNextEnvelope={async () => {
              const target = pendingGateEnvelope + 1;
              setPendingGateEnvelope(null);
              await proceedAfterGate(target);
            }}
          />
        )}

        {/* Ad Gate Between Envelopes (Free Cases Only) */}
        {pendingNextEnvelope !== null && (
          <AdGateModal
            nextEnvelopeNumber={pendingNextEnvelope}
            scenarioTitle={scenario.title}
            onComplete={async () => {
              const target = pendingNextEnvelope;
              setPendingNextEnvelope(null);
              await executeAdvanceToNextEnvelope(target);
            }}
            onCancel={() => setPendingNextEnvelope(null)}
          />
        )}

        {/* Detective Auth & Membership Modal */}
        {isAuthModalOpen && (
          <AuthModal
            currentUser={currentUser}
            onClose={() => setIsAuthModalOpen(false)}
          />
        )}
      </Suspense>

      {/* Footer */}
      <footer className="border-t border-[#d6cdbc] bg-[#e4ddd0]/80 py-4 px-4 text-center text-xs text-[#575046] space-y-1">
        <p>Suç Dosyası: Dedektiflik Oyunu · Asimetrik Çok Oyunculu Türkçe Dedektiflik Deneyimi</p>
        <p className="text-[10px] space-x-3">
          <a href="/privacy.html" target="_blank" rel="noopener noreferrer" className="underline hover:text-[#1f1c18]">
            Gizlilik Politikası
          </a>
          <span>·</span>
          <a href="/terms.html" target="_blank" rel="noopener noreferrer" className="underline hover:text-[#1f1c18]">
            Kullanım Koşulları
          </a>
        </p>
      </footer>
    </div>
  );
}
