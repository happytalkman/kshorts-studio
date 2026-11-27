import { useState, useEffect, lazy, Suspense } from 'react';
import { Wifi, WifiOff, Search, Video, RefreshCw } from 'lucide-react';
import { Sidebar, type NavTab } from './components/Sidebar';
import { DashboardHome } from './components/DashboardHome';
import { CreateStudioView } from './components/CreateStudioView';
import { QuickCommandModal } from './components/QuickCommandModal';
import { UpdateNotificationToast } from './components/UpdateNotificationToast';

// Lazy Loaded Subpages and Modals for Lightning Fast First Paint / TTI
const AISettingsPage = lazy(() => import('./components/AISettingsPage').then((m) => ({ default: m.AISettingsPage })));
const PublishPage = lazy(() => import('./components/PublishPage').then((m) => ({ default: m.PublishPage })));
const AutoPilotPage = lazy(() => import('./components/AutoPilotPage').then((m) => ({ default: m.AutoPilotPage })));
const ProjectManagementPage = lazy(() => import('./components/ProjectManagementPage').then((m) => ({ default: m.ProjectManagementPage })));
const HelpGuidePage = lazy(() => import('./components/HelpGuidePage').then((m) => ({ default: m.HelpGuidePage })));
const PresetsManagementPage = lazy(() => import('./components/PresetsManagementPage').then((m) => ({ default: m.PresetsManagementPage })));

const VideoPlayerModal = lazy(() => import('./components/VideoPlayerModal').then((m) => ({ default: m.VideoPlayerModal })));
const ProjectHistoryModal = lazy(() => import('./components/ProjectHistoryModal').then((m) => ({ default: m.ProjectHistoryModal })));
const SettingsModal = lazy(() => import('./components/SettingsModal').then((m) => ({ default: m.SettingsModal })));
const UpdateModal = lazy(() => import('./components/UpdateModal').then((m) => ({ default: m.UpdateModal })));
const BatchGeneratorModal = lazy(() => import('./components/BatchGeneratorModal').then((m) => ({ default: m.BatchGeneratorModal })));
const LongToShortsModal = lazy(() => import('./components/LongToShortsModal').then((m) => ({ default: m.LongToShortsModal })));
const VideoToShortsPage = lazy(() => import('./components/VideoToShortsPage').then((m) => ({ default: m.VideoToShortsPage })));
const PublishCalendarModal = lazy(() => import('./components/PublishCalendarModal').then((m) => ({ default: m.PublishCalendarModal })));

const PageLoadingFallback = () => (
  <div className="flex flex-col items-center justify-center min-h-[360px] text-slate-400 space-y-3 animate-pulse py-16">
    <div className="w-8 h-8 border-2 border-blue-500/25 border-t-blue-600 rounded-full animate-spin" />
    <span className="text-xs font-semibold tracking-tight text-slate-500">화면을 불러오는 중입니다...</span>
  </div>
);

import type { ShortsProject, AppSettings, ProjectStatus, UpdateCheckResult, SubtitleStyleId, TitleStyleId, SubtitleFontSize, ScriptScene, ShortsPreset } from './types';

const DEFAULT_USER_NAME = '크리에이터';

export default function App() {
  // Navigation & UI Chrome State
  const [currentTab, setCurrentTab] = useState<NavTab>('dashboard');
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState<boolean>(() => {
    try {
      return localStorage.getItem('kshorts_sidebar_collapsed') === 'true';
    } catch {
      return false;
    }
  });
  const [isCommandModalOpen, setIsCommandModalOpen] = useState<boolean>(false);

  const toggleSidebar = () => {
    setIsSidebarCollapsed((prev) => {
      const next = !prev;
      try {
        localStorage.setItem('kshorts_sidebar_collapsed', String(next));
      } catch {}
      return next;
    });
  };

  // Generator State
  const [prompt, setPrompt] = useState('성공한 사람들의 하루 10분 아침 습관');
  const [script, setScript] = useState('');
  const [scenes, setScenes] = useState<ScriptScene[]>([]);
  const [voiceId, setVoiceId] = useState('ko-KR-SunHiNeural');
  const [templateId, setTemplateId] = useState('basic');
  const [fontId, setFontId] = useState('Pretendard');
  const [subtitleStyleId, setSubtitleStyleId] = useState<SubtitleStyleId>('mrbeast');
  const [subtitleFontSize, setSubtitleFontSize] = useState<SubtitleFontSize>('medium');
  const [titleStyleId, setTitleStyleId] = useState<TitleStyleId>('yellow_tape');
  const [durationSeconds, setDurationSeconds] = useState(55);
  const [bgmMood, setBgmMood] = useState<string>('auto');
  const [bgmVolume, setBgmVolume] = useState<number>(0.22);
  const [enableBgm, setEnableBgm] = useState<boolean>(true);
  const [enableHookIntro, setEnableHookIntro] = useState<boolean>(true);
  const [enablePopupSubtitles, setEnablePopupSubtitles] = useState<boolean>(true);
  const [enableKaraoke, setEnableKaraoke] = useState<boolean>(false);
  const [enableEmojiStickers, setEnableEmojiStickers] = useState<boolean>(true);
  const [enableSfx, setEnableSfx] = useState<boolean>(true);
  const [sfxVolume, setSfxVolume] = useState<number>(0.35);
  const [enableStockVideo, setEnableStockVideo] = useState<boolean>(false);
  const [loopMode, setLoopMode] = useState<boolean>(false);
  const [voiceSpeed, setVoiceSpeed] = useState<number>(1.1);
  const [subtitleMotionType, setSubtitleMotionType] = useState<'bounce' | 'slide_up' | 'fade' | 'typewriter'>('bounce');
  const [highlightKeywords, setHighlightKeywords] = useState<boolean>(true);
  const [syncHighlightSfx, setSyncHighlightSfx] = useState<boolean>(true);
  const [transitionType, setTransitionType] = useState<'cut' | 'fade' | 'zoom'>('fade');

  const [isGeneratingScript, setIsGeneratingScript] = useState(false);
  const [isRendering, setIsRendering] = useState(false);
  const [renderStatus, setRenderStatus] = useState<ProjectStatus>('draft');
  const [renderProgress, setRenderProgress] = useState(0);
  const [renderMessage, setRenderMessage] = useState('');
  const [renderErrorDetails, setRenderErrorDetails] = useState<string | undefined>(undefined);

  // App Update State
  const [isUpdateModalOpen, setIsUpdateModalOpen] = useState(false);
  const [isUpdating, setIsUpdating] = useState(false);
  const [updateStatus, setUpdateStatus] = useState('');
  const [updateResult, setUpdateResult] = useState<{ success: boolean; message?: string; error?: string } | null>(null);
  const [updateInfo, setUpdateInfo] = useState<UpdateCheckResult | null>(null);
  const [isToastDismissed, setIsToastDismissed] = useState(false);

  const [projects, setProjects] = useState<ShortsProject[]>([]);
  const [settings, setSettings] = useState<AppSettings>({
    defaultVoiceId: 'ko-KR-SunHiNeural',
    defaultTemplateId: 'basic',
    defaultFontId: 'Pretendard',
  });

  const [currentProject, setCurrentProject] = useState<ShortsProject | null>(null);
  const [isHistoryOpen, setIsHistoryOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isVideoModalOpen, setIsVideoModalOpen] = useState(false);
  const [isBatchModalOpen, setIsBatchModalOpen] = useState(false);
  const [isLongToShortsModalOpen, setIsLongToShortsModalOpen] = useState(false);
  const [isCalendarModalOpen, setIsCalendarModalOpen] = useState(false);

  // Network Connectivity Resilience State
  const [isOnline, setIsOnline] = useState<boolean>(navigator.onLine);
  const [networkToast, setNetworkToast] = useState<{ type: 'offline' | 'restored'; message: string } | null>(null);

  useEffect(() => {
    const handleOnline = () => {
      setIsOnline(true);
      setNetworkToast({ type: 'restored', message: '인터넷 연결이 정상 복구되었습니다.' });
      setTimeout(() => setNetworkToast(null), 4000);
    };

    const handleOffline = () => {
      setIsOnline(false);
      setNetworkToast({
        type: 'offline',
        message: '인터넷 연결이 끊어졌습니다. 네트워크 복구 시까지 온라인 API 기능이 일시 정지됩니다.',
      });
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    // Initial check with backend
    if (window.electronAPI?.checkNetworkStatus) {
      window.electronAPI.checkNetworkStatus().then(({ online }) => {
        setIsOnline(online);
        if (!online) {
          setNetworkToast({
            type: 'offline',
            message: '인터넷 연결이 끊어졌습니다. 네트워크 복구 시까지 온라인 API 기능이 일시 정지됩니다.',
          });
        }
      }).catch(() => {});
    }

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  // Load initial projects & settings from Electron + Check Updates
  useEffect(() => {
    if (window.electronAPI) {
      window.electronAPI.getProjects().then(setProjects).catch(console.error);
      window.electronAPI
        .getSettings()
        .then((s) => {
          setSettings(s);
          if (s.defaultVoiceId) setVoiceId(s.defaultVoiceId);
          if (s.defaultTemplateId) setTemplateId(s.defaultTemplateId);
          if (s.defaultFontId) setFontId(s.defaultFontId);
          if (s.defaultSubtitleStyleId) setSubtitleStyleId(s.defaultSubtitleStyleId);
          if (s.defaultSubtitleFontSize) setSubtitleFontSize(s.defaultSubtitleFontSize);
          if (s.defaultTitleStyleId) setTitleStyleId(s.defaultTitleStyleId);
        })
        .catch(console.error);

      // Check for available updates on launch
      window.electronAPI
        .checkUpdate()
        .then((res) => {
          if (res) {
            setUpdateInfo(res);
          }
        })
        .catch(console.error);

      // 새 버전 확인: 3분마다 + 창을 다시 볼 때(1분 이상 지났으면) → 배포하면 곧바로 알림
      let lastUpdateCheck = Date.now();
      const runUpdateCheck = () => {
        lastUpdateCheck = Date.now();
        window.electronAPI
          ?.checkUpdate()
          .then((res) => {
            if (res) {
              setUpdateInfo(res);
            }
          })
          .catch(() => {});
      };
      const updateInterval = setInterval(runUpdateCheck, 3 * 60 * 1000);
      const onFocusCheck = () => { if (Date.now() - lastUpdateCheck > 60 * 1000) runUpdateCheck(); };
      window.addEventListener('focus', onFocusCheck);

      // Listen for render progress
      const cleanupRender = window.electronAPI.onRenderProgress((data) => {
        setRenderStatus(data.status as ProjectStatus);
        setRenderProgress(data.progress);
        setRenderMessage(data.message);
        if (data.errorDetails) {
          setRenderErrorDetails(data.errorDetails);
        }
      });

      // Listen for live update status
      const cleanupUpdate = window.electronAPI.onUpdateStatus?.((data) => {
        setUpdateStatus(data.message);
      });

      return () => {
        clearInterval(updateInterval);
        window.removeEventListener('focus', onFocusCheck);
        cleanupRender?.();
        cleanupUpdate?.();
      };
    }
  }, []);

  const handleStartUpdate = async () => {
    setIsUpdating(true);
    setUpdateStatus('업데이트 준비 중...');
    setUpdateResult(null);

    try {
      if (window.electronAPI?.performUpdate) {
        const res = await window.electronAPI.performUpdate({
          downloadUrl: updateInfo?.downloadUrl,
          sha256: updateInfo?.sha256,
          latestVersion: updateInfo?.latestVersion,
        });
        setUpdateResult(res);
      } else {
        setUpdateResult({ success: true, message: '업데이트 및 화면 새로고침이 실행되었습니다.' });
      }
    } catch (err: any) {
      setUpdateResult({ success: false, error: err?.message || String(err) });
    } finally {
      setIsUpdating(false);
    }
  };

  // Global keyboard shortcuts: Ctrl/Cmd+K (Quick Command), Alt+1..6 (Fast Tab Switch)
  useEffect(() => {
    const tabMap: Record<string, NavTab> = {
      '1': 'dashboard',
      '2': 'create',
      '3': 'video-to-shorts',
      '4': 'autopilot',
      '5': 'projects',
      '6': 'ai-settings',
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setIsCommandModalOpen((prev) => !prev);
        return;
      }
      if (e.altKey && !e.ctrlKey && !e.metaKey && tabMap[e.key]) {
        e.preventDefault();
        setCurrentTab(tabMap[e.key]);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const handleGenerateScript = async (topicOverride?: string) => {
    const activePrompt = (typeof topicOverride === 'string' ? topicOverride : prompt).trim();
    if (!activePrompt) return;

    if (!navigator.onLine) {
      setNetworkToast({
        type: 'offline',
        message: '인터넷 연결이 끊겨 오프라인 스마트 대본 생성 모드로 작성됩니다.',
      });
    }

    setIsGeneratingScript(true);
    try {
      if (window.electronAPI) {
        const generated = await window.electronAPI.generateScript({
          prompt: activePrompt,
          durationSeconds: 55,
          geminiApiKey: settings.geminiApiKey,
          apiKey: settings.openaiApiKey,
          loopMode,
        });
        setScript(generated);
        if (window.electronAPI.splitScriptScenes) {
          try {
            const splitRes = await window.electronAPI.splitScriptScenes({
              script: generated,
              title: activePrompt,
            });
            if (splitRes && splitRes.length > 0) {
              setScenes(splitRes);
            }
          } catch {}
        }
      }
    } catch (e: any) {
      console.error(e);
      alert(`⚠️ 대본 생성 중 예외가 발생했습니다.\n${e?.message || e}`);
    } finally {
      setIsGeneratingScript(false);
    }
  };

  const handleQuickStart = (topic: string, autoGenerateScript = false) => {
    if (topic.trim()) {
      setPrompt(topic.trim());
    }
    setCurrentTab('create');
    if (autoGenerateScript && topic.trim()) {
      void handleGenerateScript(topic.trim());
    }
  };

  const handleStartRender = async () => {
    if (!prompt.trim() && !script.trim()) return;

    if (!navigator.onLine) {
      alert('⚠️ 인터넷 연결이 끊겨 있습니다.\n\nAI 음성 합성 및 최신 비주얼 생성을 위해 네트워크 연결 상태를 확인하신 후 다시 시도해주세요.');
      return;
    }

    setIsRendering(true);
    setRenderErrorDetails(undefined);
    setRenderStatus('generating_script');
    setRenderProgress(10);
    setRenderMessage('쇼츠 제작 준비 중...');

    const projectId = 'proj-' + Date.now();
    const newProject: ShortsProject = {
      id: projectId,
      title: prompt.trim() || '새로운 쇼츠 프로젝트',
      prompt: prompt.trim(),
      script: script.trim(),
      voiceId,
      templateId,
      fontId,
      subtitleStyleId,
      subtitleFontSize,
      titleStyleId,
      durationSeconds,
      status: 'generating_script',
      progressPercent: 10,
      statusMessage: '쇼츠 제작 준비 중...',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    try {
      // 대본을 직접 고친 뒤라면 장면 타임라인(장면별 이미지 묘사)이 예전 대본 그대로일 수 있다.
      // 장면 글을 합친 것이 지금 대본과 다르면 지금 대본으로 장면을 다시 나눈다 (예전 묘사로 엉뚱한 이미지가 나오지 않도록).
      let scenesForRender: ScriptScene[] | undefined = scenes.length > 0 ? scenes : undefined;
      const looseText = (t: string) => (t || '').replace(/[^0-9A-Za-z\uAC00-\uD7A3]/g, '');
      const scenesMatchScript = (list: ScriptScene[]) => {
        const body = looseText(script);
        const [first, ...rest] = list;
        // 첫 장면은 썸네일 후킹 문구(제목)로 바뀌어 있을 수 있다
        const firstOk = !first || body.includes(looseText(first.text)) || looseText(first.text) === looseText(prompt);
        const restText = looseText(rest.map((sc) => sc.text).join(''));
        return firstOk && (restText === '' || body.includes(restText));
      };
      if (scenesForRender && script.trim() && !scenesMatchScript(scenesForRender)) {
        scenesForRender = undefined;
        try {
          const resplit = await window.electronAPI?.splitScriptScenes?.({ script: script.trim(), title: prompt.trim() });
          if (resplit && resplit.length > 0) {
            scenesForRender = resplit;
            setScenes(resplit);
          }
        } catch {}
      }
      if (window.electronAPI) {
        const result = await window.electronAPI.renderShorts({
          id: projectId,
          title: newProject.title,
          prompt: newProject.prompt,
          script: script.trim(),
          voiceId,
          templateId,
          fontId,
          subtitleStyleId,
          subtitleFontSize,
          titleStyleId,
          durationSeconds,
          bgmMood,
          bgmVolume,
          enableBgm,
          enableHookIntro,
          enablePopupSubtitles,
          enableSfx,
          sfxVolume,
          enableStockVideo,
          loopMode,
          enableKaraoke: enableKaraoke || subtitleStyleId === 'karaoke',
          enableEmojiStickers,
          voiceSpeed,
          subtitleMotionType,
          highlightKeywords,
          syncHighlightSfx,
          transitionType,
          customScenes: scenesForRender,
        });

        newProject.status = 'done';
        newProject.progressPercent = 100;
        newProject.statusMessage = '쇼츠 제작 완료!';
        newProject.videoPath = result.videoPath;
        newProject.videoUrl = result.videoUrl;

        await window.electronAPI.saveProject(newProject);
        setProjects((prev) => [newProject, ...prev.filter((p) => p.id !== projectId)]);
        setCurrentProject(newProject);
        setIsVideoModalOpen(true);

        // Auto-Upload to YouTube if enabled in settings
        if (settings.youtubeAutoUpload && settings.youtubeClientId && result.videoPath) {
          console.log('[Auto-Upload] Triggering automatic YouTube upload...');
          window.electronAPI
            .uploadToYoutube({
              videoPath: result.videoPath,
              title: newProject.title || newProject.prompt,
              description: newProject.script || newProject.prompt,
              tags: ['Shorts', '쇼츠', 'AI쇼츠', '꿀팁'],
              privacyStatus: 'public',
              autoComment: settings.youtubeAutoComment,
              commentText: settings.youtubeCommentText,
            })
            .then((upRes) => {
              if (upRes.success && upRes.videoUrl) {
                console.log('[Auto-Upload] Successfully uploaded to YouTube:', upRes.videoUrl);
              } else if (!upRes.success) {
                console.warn('[Auto-Upload Warning]:', upRes.error);
                alert(`⚠️ [유튜브 자동 업로드 실패]\n${upRes.error || '알 수 없는 오류'}\n\n[플랫폼 연동] 메뉴에서 구글 OAuth 토큰 상태를 확인해주세요.`);
              }
              if (upRes.commentPosted) {
                console.log('[Auto-Upload] Comment successfully posted for video:', upRes.videoId);
              } else if (upRes.commentError) {
                console.warn('[Auto-Upload] Comment warning:', upRes.commentError);
              }
            })
            .catch((upErr) => {
              console.warn('[Auto-Upload Error]:', upErr);
              alert(`⚠️ [유튜브 자동 업로드 오류]\n${upErr?.message || upErr}`);
            });
        }
      }
    } catch (err: any) {
      console.error('Render error:', err);
      const errMsg = err?.message || String(err);
      setRenderStatus('error');
      setRenderMessage(errMsg.split('\n')[0] || '영상 렌더링 중 오류가 발생했습니다.');
      setRenderErrorDetails(errMsg);
    } finally {
      setIsRendering(false);
    }
  };

  const handleDismissProgress = () => {
    setRenderStatus('draft');
    setRenderProgress(0);
    setRenderMessage('');
    setRenderErrorDetails(undefined);
  };

  const handleDeleteProject = async (id: string) => {
    const target = projects.find((p) => p.id === id);
    const title = target?.title || '해당 쇼츠 영상';
    if (!window.confirm(`"${title}" 프로젝트를 정말로 삭제하시겠습니까?`)) {
      return;
    }

    if (window.electronAPI) {
      await window.electronAPI.deleteProject(id);
      setProjects((prev) => prev.filter((p) => p.id !== id));
      if (currentProject?.id === id) setCurrentProject(null);
    }
  };

  const handleShowInFolder = (path: string) => {
    if (window.electronAPI) {
      window.electronAPI.showInFolder(path);
    }
  };

  const handleOpenVideoFile = (path: string) => {
    if (window.electronAPI) {
      window.electronAPI.openVideoFile(path);
    }
  };

  const handleSaveSettings = async (newSettings: AppSettings) => {
    setSettings(newSettings);
    if (window.electronAPI) {
      await window.electronAPI.saveSettings(newSettings);
    }
  };

  const handleSelectOutputDirectory = async () => {
    if (window.electronAPI) {
      return await window.electronAPI.selectOutputDirectory();
    }
    return null;
  };

  const handleApplyPreset = (preset: ShortsPreset) => {
    setVoiceId(preset.voiceId);
    setTemplateId(preset.templateId);
    setFontId(preset.fontId);
    setSubtitleStyleId(preset.subtitleStyleId);
    setSubtitleFontSize(preset.subtitleFontSize);
    setTitleStyleId(preset.titleStyleId);
    setBgmMood(preset.bgmMood);
    setBgmVolume(preset.bgmVolume);
    setEnableBgm(preset.enableBgm);
    setEnableHookIntro(preset.enableHookIntro);
    setEnablePopupSubtitles(preset.enablePopupSubtitles);
  };

  return (
    <div className="flex h-screen bg-[#f8fafc] text-slate-800 overflow-hidden select-none font-sans relative">
      {/* Network Connectivity Resilience Notification Toast */}
      {networkToast && (
        <div
          className={`fixed top-4 left-1/2 -translate-x-1/2 z-[100] px-4 py-2.5 rounded-xl shadow-xl flex items-center gap-2.5 text-xs font-bold transition-all animate-in fade-in slide-in-from-top-3 duration-200 border ${
            networkToast.type === 'offline'
              ? 'bg-amber-600/95 text-white border-amber-500 backdrop-blur-md shadow-amber-900/20'
              : 'bg-emerald-600/95 text-white border-emerald-500 backdrop-blur-md shadow-emerald-900/20'
          }`}
        >
          {networkToast.type === 'offline' ? (
            <WifiOff className="w-4 h-4 animate-pulse shrink-0" />
          ) : (
            <Wifi className="w-4 h-4 shrink-0" />
          )}
          <span>{networkToast.message}</span>
          <button
            onClick={() => setNetworkToast(null)}
            className="ml-2 px-1.5 py-0.5 rounded-md hover:bg-white/20 text-white/80 hover:text-white transition-colors"
          >
            ✕
          </button>
        </div>
      )}

      {/* 1. Left Dark Sidebar Navigation */}
      <Sidebar
        currentTab={currentTab}
        onSelectTab={setCurrentTab}
        projectCount={projects.length}
        isCollapsed={isSidebarCollapsed}
        onToggleCollapse={toggleSidebar}
        onOpenUpdate={() => setIsUpdateModalOpen(true)}
        onOpenCalendarModal={() => setIsCalendarModalOpen(true)}
        hasUpdate={updateInfo?.hasUpdate}
        latestVersion={updateInfo?.latestVersion}
        currentVersion={updateInfo?.currentVersion || (typeof __APP_VERSION__ !== 'undefined' ? __APP_VERSION__ : '1.4.16')}
      />

      {/* 2. Main Bright Studio Area */}
      <div className="flex-1 flex flex-col min-w-0 h-screen overflow-hidden bg-[#f8fafc]">
        {/* Top Clean Navbar */}
        <header className="h-16 px-5 md:px-7 border-b border-slate-200/90 bg-white flex items-center justify-between gap-3 shrink-0 z-10 shadow-sm">
          <div className="flex items-center gap-3 min-w-0">
            <h2 className="text-base font-extrabold text-slate-900 tracking-tight truncate">
              {currentTab === 'dashboard' && '대시보드 개요'}
              {currentTab === 'create' && 'AI 쇼츠 자동 제작 스튜디오'}
              {currentTab === 'video-to-shorts' && '🎬 사용자 영상 분석 쇼츠 제작 스튜디오'}
              {currentTab === 'autopilot' && 'AI 오토파일럿 완전 자동 예약 발행'}
              {currentTab === 'ai-settings' && 'AI 모델 및 API 설정'}
              {currentTab === 'projects' && '작성글 및 비디오 보관함'}
              {currentTab === 'templates' && '템플릿 및 보이스 프리셋'}
              {currentTab === 'publish' && '유튜브 자동 연동 및 발행'}
              {currentTab === 'help' && '도움말 및 가이드'}
            </h2>

            {/* Global Mini Render Progress Indicator when browsing other tabs */}
            {isRendering && currentTab !== 'create' && (
              <button
                type="button"
                onClick={() => setCurrentTab('create')}
                className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-rose-50 hover:bg-rose-100 border border-rose-200 text-rose-700 text-[11px] font-extrabold transition-all shrink-0"
                title="클릭하여 렌더링 진행 화면으로 이동"
              >
                <span className="w-2 h-2 rounded-full bg-rose-500 animate-ping" />
                <span>렌더링 중 {renderProgress}%</span>
              </button>
            )}
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {/* Quick Command Search Button (Ctrl+K) */}
            <button
              type="button"
              onClick={() => setIsCommandModalOpen(true)}
              className="hidden sm:flex items-center gap-2 px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200/80 text-slate-500 hover:text-slate-800 border border-slate-200/90 text-xs font-semibold transition-all"
              title="빠른 검색 및 이동 (Ctrl+K)"
            >
              <Search className="w-3.5 h-3.5 text-slate-400" />
              <span className="hidden md:inline">빠른 이동...</span>
              <kbd className="text-[10px] px-1.5 py-0.5 rounded bg-white border border-slate-200 font-mono font-bold text-slate-500">
                Ctrl+K
              </kbd>
            </button>

            <button
              type="button"
              onClick={() => {
                setIsUpdateModalOpen(true);
                setIsToastDismissed(true);
              }}
              className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold transition-all active:scale-95 shadow-sm relative ${
                updateInfo?.hasUpdate
                  ? 'bg-blue-600 hover:bg-blue-700 text-white shadow-blue-500/20 animate-pulse'
                  : 'bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-300/80'
              }`}
              title={
                updateInfo?.hasUpdate
                  ? `새로운 업데이트 v${updateInfo.latestVersion || '1.4.16'}`
                  : `현재 버전 v${updateInfo?.currentVersion || (typeof __APP_VERSION__ !== 'undefined' ? __APP_VERSION__ : '1.4.16')}`
              }
            >
              <RefreshCw className={`w-3.5 h-3.5 ${updateInfo?.hasUpdate ? 'text-white animate-spin' : 'text-blue-600'}`} />
              <span className="hidden lg:inline">
                {updateInfo?.hasUpdate
                  ? `v${updateInfo.latestVersion || '1.4.16'} 업데이트`
                  : `v${updateInfo?.currentVersion || (typeof __APP_VERSION__ !== 'undefined' ? __APP_VERSION__ : '1.4.16')}`}
              </span>
              {updateInfo?.hasUpdate && (
                <span className="w-2 h-2 rounded-full bg-rose-500 absolute -top-0.5 -right-0.5 ring-2 ring-white" />
              )}
            </button>

            {currentTab !== 'create' && (
              <button
                type="button"
                onClick={() => setCurrentTab('create')}
                className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-extrabold shadow-md shadow-blue-500/20 transition-all active:scale-95"
              >
                <Video className="w-3.5 h-3.5" />
                <span>새 쇼츠 만들기</span>
              </button>
            )}
          </div>
        </header>

        {/* Dynamic Tab Body */}
        <main className="flex-1 overflow-y-auto p-5 md:p-7 bg-[#f8fafc]">
          <Suspense fallback={<PageLoadingFallback />}>
            {/* Dashboard Tab */}
            {currentTab === 'dashboard' && (
              <DashboardHome
                userName={DEFAULT_USER_NAME}
                projects={projects}
                settings={settings}
                onNavigate={setCurrentTab}
                onQuickStart={handleQuickStart}
                onSelectProject={(p) => {
                  setCurrentProject(p);
                  setIsVideoModalOpen(true);
                }}
                onOpenBatchModal={() => setIsBatchModalOpen(true)}
                onOpenLongToShortsModal={() => setIsLongToShortsModalOpen(true)}
                onOpenCalendarModal={() => setIsCalendarModalOpen(true)}
              />
            )}

            {/* Create Shorts Tab (3-Step Studio + Sticky 9:16 Live Preview) */}
            {currentTab === 'create' && (
              <CreateStudioView
                prompt={prompt}
                setPrompt={setPrompt}
                script={script}
                setScript={setScript}
                scenes={scenes}
                setScenes={setScenes}
                voiceId={voiceId}
                setVoiceId={setVoiceId}
                voiceSpeed={voiceSpeed}
                setVoiceSpeed={setVoiceSpeed}
                templateId={templateId}
                setTemplateId={setTemplateId}
                fontId={fontId}
                setFontId={setFontId}
                subtitleStyleId={subtitleStyleId}
                setSubtitleStyleId={setSubtitleStyleId}
                subtitleFontSize={subtitleFontSize}
                setSubtitleFontSize={setSubtitleFontSize}
                titleStyleId={titleStyleId}
                setTitleStyleId={setTitleStyleId}
                bgmMood={bgmMood}
                setBgmMood={setBgmMood}
                bgmVolume={bgmVolume}
                setBgmVolume={setBgmVolume}
                enableBgm={enableBgm}
                setEnableBgm={setEnableBgm}
                enableHookIntro={enableHookIntro}
                setEnableHookIntro={setEnableHookIntro}
                enablePopupSubtitles={enablePopupSubtitles}
                setEnablePopupSubtitles={setEnablePopupSubtitles}
                enableEmojiStickers={enableEmojiStickers}
                setEnableEmojiStickers={setEnableEmojiStickers}
                enableSfx={enableSfx}
                setEnableSfx={setEnableSfx}
                sfxVolume={sfxVolume}
                setSfxVolume={setSfxVolume}
                enableStockVideo={enableStockVideo}
                setEnableStockVideo={setEnableStockVideo}
                loopMode={loopMode}
                setLoopMode={setLoopMode}
                subtitleMotionType={subtitleMotionType}
                setSubtitleMotionType={setSubtitleMotionType}
                highlightKeywords={highlightKeywords}
                setHighlightKeywords={setHighlightKeywords}
                syncHighlightSfx={syncHighlightSfx}
                setSyncHighlightSfx={setSyncHighlightSfx}
                transitionType={transitionType}
                setTransitionType={setTransitionType}
                settings={settings}
                isGeneratingScript={isGeneratingScript}
                isRendering={isRendering}
                renderStatus={renderStatus}
                renderProgress={renderProgress}
                renderMessage={renderMessage}
                renderErrorDetails={renderErrorDetails}
                onGenerateScript={() => handleGenerateScript()}
                onStartRender={handleStartRender}
                onDismissProgress={handleDismissProgress}
                onApplyPreset={handleApplyPreset}
                onNavigate={setCurrentTab}
              />
            )}

            {/* Video-to-Shorts Analysis Studio Tab */}
            {currentTab === 'video-to-shorts' && (
              <VideoToShortsPage
                onNavigate={setCurrentTab}
                onProjectCreated={() => {
                  window.electronAPI.getProjects().then(setProjects).catch(console.error);
                }}
              />
            )}

            {/* Auto-Pilot Scheduler Tab */}
            {currentTab === 'autopilot' && (
              <AutoPilotPage
                settings={settings}
                onNavigateToProjects={() => setCurrentTab('projects')}
                onNavigateToPublish={() => setCurrentTab('publish')}
              />
            )}

            {/* AI Settings Tab */}
            {currentTab === 'ai-settings' && (
              <AISettingsPage
                settings={settings}
                onSaveSettings={handleSaveSettings}
                onSelectOutputDirectory={handleSelectOutputDirectory}
                onNavigateToPublish={() => setCurrentTab('publish')}
              />
            )}

            {/* Projects Management Tab */}
            {currentTab === 'projects' && (
              <ProjectManagementPage
                projects={projects}
                onSelectProject={(p) => {
                  setCurrentProject(p);
                  setIsVideoModalOpen(true);
                }}
                onDeleteProject={handleDeleteProject}
                onShowInFolder={handleShowInFolder}
                onOpenVideoFile={handleOpenVideoFile}
                onNavigateToCreate={() => setCurrentTab('create')}
              />
            )}

            {/* Templates & Presets Management Hub Tab */}
            {currentTab === 'templates' && (
              <PresetsManagementPage
                onApplyPresetAndNavigate={(preset) => {
                  handleApplyPreset(preset);
                  setCurrentTab('create');
                }}
                onNavigate={setCurrentTab}
                currentVoiceId={voiceId}
                onChangeVoiceId={setVoiceId}
                currentTemplateId={templateId}
                onChangeTemplateId={setTemplateId}
                currentImageEngine={settings.imageEngine}
              />
            )}

            {/* Publish / YouTube Tab */}
            {currentTab === 'publish' && (
              <PublishPage settings={settings} onSaveSettings={handleSaveSettings} />
            )}

            {/* Help Tab */}
            {currentTab === 'help' && <HelpGuidePage onNavigate={setCurrentTab} />}

          </Suspense>
        </main>
      </div>

      {/* Lazy Modals with Suspense */}
      <Suspense fallback={null}>
        {/* Video Modal */}
        {isVideoModalOpen && (
          <VideoPlayerModal
            isOpen={isVideoModalOpen}
            project={currentProject}
            onClose={() => setIsVideoModalOpen(false)}
            onShowInFolder={handleShowInFolder}
            onOpenVideoFile={handleOpenVideoFile}
          />
        )}

        {/* History Modal */}
        {isHistoryOpen && (
          <ProjectHistoryModal
            isOpen={isHistoryOpen}
            onClose={() => setIsHistoryOpen(false)}
            projects={projects}
            onSelectProject={(p) => {
              setCurrentProject(p);
              setIsVideoModalOpen(true);
            }}
            onDeleteProject={handleDeleteProject}
            onShowInFolder={handleShowInFolder}
          />
        )}

        {/* Settings Modal */}
        {isSettingsOpen && (
          <SettingsModal
            isOpen={isSettingsOpen}
            onClose={() => setIsSettingsOpen(false)}
            settings={settings}
            onSaveSettings={handleSaveSettings}
            onSelectOutputDirectory={handleSelectOutputDirectory}
            onNavigateToPublish={() => setCurrentTab('publish')}
          />
        )}

        {/* Update Modal */}
        {isUpdateModalOpen && (
          <UpdateModal
            isOpen={isUpdateModalOpen}
            onClose={() => setIsUpdateModalOpen(false)}
            isUpdating={isUpdating}
            updateStatus={updateStatus}
            updateResult={updateResult}
            updateInfo={updateInfo}
            onStartUpdate={handleStartUpdate}
          />
        )}

        {/* Excel/CSV Batch Bulk Generator Modal */}
        {isBatchModalOpen && (
          <BatchGeneratorModal
            isOpen={isBatchModalOpen}
            onClose={() => setIsBatchModalOpen(false)}
            onBatchDone={() => {
              if (window.electronAPI) {
                window.electronAPI.getProjects().then(setProjects).catch(console.error);
              }
            }}
          />
        )}

        {/* Long-to-Shorts Video Clipper Modal */}
        {isLongToShortsModalOpen && (
          <LongToShortsModal
            isOpen={isLongToShortsModalOpen}
            onClose={() => setIsLongToShortsModalOpen(false)}
            onClipExtracted={() => {
              if (window.electronAPI) {
                window.electronAPI.getProjects().then(setProjects).catch(console.error);
              }
            }}
          />
        )}

        {/* Shorts Publish Calendar & Distribute Modal */}
        {isCalendarModalOpen && (
          <PublishCalendarModal
            isOpen={isCalendarModalOpen}
            onClose={() => setIsCalendarModalOpen(false)}
            projects={projects}
            onScheduleUpdated={() => {
              if (window.electronAPI) {
                window.electronAPI.getProjects().then(setProjects).catch(console.error);
              }
            }}
          />
        )}
      </Suspense>

      {/* Quick Command Palette (Ctrl+K) */}
      <QuickCommandModal
        isOpen={isCommandModalOpen}
        onClose={() => setIsCommandModalOpen(false)}
        onNavigate={setCurrentTab}
        onOpenBatchModal={() => setIsBatchModalOpen(true)}
        onOpenLongToShortsModal={() => setIsLongToShortsModalOpen(true)}
        onOpenCalendarModal={() => setIsCalendarModalOpen(true)}
        onOpenUpdateModal={() => {
          setIsUpdateModalOpen(true);
          setIsToastDismissed(true);
        }}
      />

      {/* In-App Push Notification Toast when update is found */}
      {!isToastDismissed && (
        <UpdateNotificationToast
          updateInfo={updateInfo}
          onOpenUpdate={() => {
            setIsUpdateModalOpen(true);
            setIsToastDismissed(true);
          }}
          onDismiss={() => setIsToastDismissed(true)}
        />
      )}
    </div>
  );
}
