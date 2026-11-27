import React, { useState, lazy, Suspense } from 'react';
import {
  Sparkles,
  FileText,
  Mic,
  Palette,
  ChevronLeft,
  ChevronRight,
  Check,
  Smartphone,
  LayoutList,
  Layers,
  ChevronDown,
  ChevronUp,
  Wand2,
} from 'lucide-react';
import { PromptSection } from './PromptSection';
import { ScriptEditor } from './ScriptEditor';
import { VoiceSelector, VOICES } from './VoiceSelector';
import { FontSelector, FONTS } from './FontSelector';
import { SubtitleStyleSelector, SUBTITLE_STYLES, TITLE_STYLES } from './SubtitleStyleSelector';
import { TemplateSelector, TEMPLATES } from './TemplateSelector';
import { BgmSelector } from './BgmSelector';
import { RenderProgress } from './RenderProgress';
import { PresetBar } from './PresetBar';
import { ShortsPhonePreview } from './ShortsPhonePreview';
import type {
  AppSettings,
  ProjectStatus,
  SubtitleStyleId,
  TitleStyleId,
  SubtitleFontSize,
  ScriptScene,
  ShortsPreset,
} from '../types';
import type { NavTab } from './Sidebar';

const ThumbnailABEditor = lazy(() =>
  import('./ThumbnailABEditor').then((m) => ({ default: m.ThumbnailABEditor }))
);

type StudioStep = 1 | 2 | 3;

interface CreateStudioViewProps {
  prompt: string;
  setPrompt: (v: string) => void;
  script: string;
  setScript: (v: string) => void;
  scenes: ScriptScene[];
  setScenes: (v: ScriptScene[]) => void;
  voiceId: string;
  setVoiceId: (v: string) => void;
  voiceSpeed: number;
  setVoiceSpeed: (v: number) => void;
  templateId: string;
  setTemplateId: (v: string) => void;
  fontId: string;
  setFontId: (v: string) => void;
  subtitleStyleId: SubtitleStyleId;
  setSubtitleStyleId: (v: SubtitleStyleId) => void;
  subtitleFontSize: SubtitleFontSize;
  setSubtitleFontSize: (v: SubtitleFontSize) => void;
  titleStyleId: TitleStyleId;
  setTitleStyleId: (v: TitleStyleId) => void;
  bgmMood: string;
  setBgmMood: (v: string) => void;
  bgmVolume: number;
  setBgmVolume: (v: number) => void;
  enableBgm: boolean;
  setEnableBgm: (v: boolean) => void;
  enableHookIntro: boolean;
  setEnableHookIntro: (v: boolean) => void;
  enablePopupSubtitles: boolean;
  setEnablePopupSubtitles: (v: boolean) => void;
  enableEmojiStickers: boolean;
  setEnableEmojiStickers: (v: boolean) => void;
  enableSfx: boolean;
  setEnableSfx: (v: boolean) => void;
  sfxVolume: number;
  setSfxVolume: (v: number) => void;
  enableStockVideo: boolean;
  setEnableStockVideo: (v: boolean) => void;
  loopMode: boolean;
  setLoopMode: (v: boolean) => void;
  subtitleMotionType: 'bounce' | 'slide_up' | 'fade' | 'typewriter';
  setSubtitleMotionType: (v: 'bounce' | 'slide_up' | 'fade' | 'typewriter') => void;
  highlightKeywords: boolean;
  setHighlightKeywords: (v: boolean) => void;
  syncHighlightSfx: boolean;
  setSyncHighlightSfx: (v: boolean) => void;
  transitionType: 'cut' | 'fade' | 'zoom';
  setTransitionType: (v: 'cut' | 'fade' | 'zoom') => void;
  settings: AppSettings;
  isGeneratingScript: boolean;
  isRendering: boolean;
  renderStatus: ProjectStatus;
  renderProgress: number;
  renderMessage: string;
  renderErrorDetails?: string;
  onGenerateScript: () => void;
  onStartRender: () => void;
  onDismissProgress: () => void;
  onApplyPreset: (preset: ShortsPreset) => void;
  onNavigate: (tab: NavTab) => void;
}

export const CreateStudioView: React.FC<CreateStudioViewProps> = ({
  prompt,
  setPrompt,
  script,
  setScript,
  scenes,
  setScenes,
  voiceId,
  setVoiceId,
  voiceSpeed,
  setVoiceSpeed,
  templateId,
  setTemplateId,
  fontId,
  setFontId,
  subtitleStyleId,
  setSubtitleStyleId,
  subtitleFontSize,
  setSubtitleFontSize,
  titleStyleId,
  setTitleStyleId,
  bgmMood,
  setBgmMood,
  bgmVolume,
  setBgmVolume,
  enableBgm,
  setEnableBgm,
  enableHookIntro,
  setEnableHookIntro,
  enablePopupSubtitles,
  setEnablePopupSubtitles,
  enableEmojiStickers,
  setEnableEmojiStickers,
  enableSfx,
  setEnableSfx,
  sfxVolume,
  setSfxVolume,
  enableStockVideo,
  setEnableStockVideo,
  loopMode,
  setLoopMode,
  subtitleMotionType,
  setSubtitleMotionType,
  highlightKeywords,
  setHighlightKeywords,
  syncHighlightSfx,
  setSyncHighlightSfx,
  transitionType,
  setTransitionType,
  settings,
  isGeneratingScript,
  isRendering,
  renderStatus,
  renderProgress,
  renderMessage,
  renderErrorDetails,
  onGenerateScript,
  onStartRender,
  onDismissProgress,
  onApplyPreset,
  onNavigate,
}) => {
  const [activeStep, setActiveStep] = useState<StudioStep>(1);
  const [viewAllSteps, setViewAllSteps] = useState<boolean>(false);
  const [showPreview, setShowPreview] = useState<boolean>(true);
  const [showThumbnailAB, setShowThumbnailAB] = useState<boolean>(false);

  const voiceLabel = VOICES.find((v) => v.id === voiceId)?.name?.split('(')[0]?.trim() || '선희';
  const matchedFont = FONTS.find(
    (f) =>
      f.id === fontId ||
      f.id.replace(/\s+/g, '').toLowerCase() === (fontId || 'Pretendard').replace(/\s+/g, '').toLowerCase()
  );
  const fontLabel = matchedFont?.name ? matchedFont.name.split('(')[0].trim() : fontId || '프리탠다드';
  const subtitleLabel = SUBTITLE_STYLES.find((s) => s.id === subtitleStyleId)?.name?.split('&')[0]?.trim() || '미스터비스트';
  const titleLabel = TITLE_STYLES.find((t) => t.id === titleStyleId)?.name?.split('(')[0]?.trim() || '노란 테이프';
  const templateLabel = TEMPLATES.find((t) => t.id === templateId)?.name || '기본 모던';
  const sizeLabel =
    subtitleFontSize === 'small'
      ? '보통'
      : subtitleFontSize === 'large'
      ? '아주크게'
      : subtitleFontSize === 'xlarge'
      ? '초대형'
      : '크게';

  const firstScriptLine =
    script
      .split(/\n/)
      .map((l) => l.trim())
      .find((l) => l.length > 0) || prompt.trim() || '핵심 한 줄이 화면에 선명하게 표시됩니다';

  const steps: {
    id: StudioStep;
    title: string;
    subtitle: string;
    icon: React.ComponentType<{ className?: string }>;
    ready: boolean;
  }[] = [
    {
      id: 1,
      title: '1. 주제 · 대본',
      subtitle: script.trim() ? `대본 준비 완료 (${script.trim().length}자)` : prompt.trim() ? '주제 입력됨' : '주제를 입력하세요',
      icon: FileText,
      ready: Boolean(prompt.trim() || script.trim()),
    },
    {
      id: 2,
      title: '2. 음성 · 자막',
      subtitle: `${voiceLabel} · ${subtitleLabel}`,
      icon: Mic,
      ready: true,
    },
    {
      id: 3,
      title: '3. 화풍 · 사운드',
      subtitle: `${templateLabel} · ${enableBgm ? 'BGM 켜짐' : 'BGM 꺼짐'}`,
      icon: Palette,
      ready: true,
    },
  ];

  const canRender = !isRendering && Boolean(prompt.trim() || script.trim());

  return (
    <div className="max-w-[1380px] mx-auto space-y-5 pb-20 animate-in fade-in duration-200">
      {/* Render Progress Overlay / Card */}
      <RenderProgress
        status={renderStatus}
        progressPercent={renderProgress}
        statusMessage={renderMessage}
        errorDetails={renderErrorDetails}
        onDismiss={onDismissProgress}
      />

      {/* Top Studio Stepper & View Controls */}
      <div className="bg-white border border-slate-200/90 rounded-2xl p-3.5 shadow-sm flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        {/* 3-Step Tabs */}
        <div className="grid grid-cols-3 gap-2 flex-1">
          {steps.map((step) => {
            const Icon = step.icon;
            const isCurrent = !viewAllSteps && activeStep === step.id;
            const isCompleted = !viewAllSteps && activeStep > step.id && step.ready;
            return (
              <button
                key={step.id}
                type="button"
                onClick={() => {
                  setViewAllSteps(false);
                  setActiveStep(step.id);
                }}
                className={`flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl border text-left transition-all ${
                  isCurrent
                    ? 'bg-blue-600 text-white border-blue-600 shadow-md shadow-blue-500/20'
                    : isCompleted
                    ? 'bg-emerald-50/70 text-emerald-900 border-emerald-200 hover:bg-emerald-50'
                    : 'bg-slate-50/80 text-slate-700 border-slate-200/80 hover:bg-slate-100'
                }`}
              >
                <div
                  className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 ${
                    isCurrent
                      ? 'bg-white/20 text-white'
                      : isCompleted
                      ? 'bg-emerald-500 text-white'
                      : 'bg-white text-slate-500 border border-slate-200'
                  }`}
                >
                  {isCompleted ? <Check className="w-3.5 h-3.5 stroke-[3]" /> : <Icon className="w-3.5 h-3.5" />}
                </div>
                <div className="min-w-0">
                  <div className={`text-xs font-extrabold truncate ${isCurrent ? 'text-white' : 'text-slate-900'}`}>
                    {step.title}
                  </div>
                  <div
                    className={`text-[10px] truncate font-medium ${
                      isCurrent ? 'text-blue-100' : isCompleted ? 'text-emerald-700' : 'text-slate-500'
                    }`}
                  >
                    {step.subtitle}
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        {/* View Mode & Preview Toggles */}
        <div className="flex items-center gap-2 shrink-0 justify-end">
          <div className="inline-flex bg-slate-100 p-1 rounded-xl border border-slate-200/80">
            <button
              type="button"
              onClick={() => setViewAllSteps(false)}
              className={`flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-bold transition-all ${
                !viewAllSteps ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-500 hover:text-slate-800'
              }`}
              title="단계별로 깔끔하게 집중해서 편집"
            >
              <Layers className="w-3.5 h-3.5" />
              <span>단계별</span>
            </button>
            <button
              type="button"
              onClick={() => setViewAllSteps(true)}
              className={`flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-bold transition-all ${
                viewAllSteps ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-500 hover:text-slate-800'
              }`}
              title="모든 설정을 한 페이지에 펼쳐서 보기"
            >
              <LayoutList className="w-3.5 h-3.5" />
              <span>전체 보기</span>
            </button>
          </div>

          <button
            type="button"
            onClick={() => setShowPreview((v) => !v)}
            className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-[11px] font-bold border transition-all ${
              showPreview
                ? 'bg-indigo-50 text-indigo-700 border-indigo-200 hover:bg-indigo-100'
                : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
            }`}
            title="9:16 실시간 모바일 미리보기 켜기/끄기"
          >
            <Smartphone className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">미리보기</span>
          </button>
        </div>
      </div>

      {/* Main Two-Column Studio Workspace */}
      <div className={`grid grid-cols-1 gap-6 items-start ${showPreview ? 'xl:grid-cols-[minmax(0,1fr)_350px]' : ''}`}>
        {/* Left: Active Step Controls */}
        <div className="space-y-5 min-w-0">
          {/* STEP 1: Preset + Topic + Script */}
          {(viewAllSteps || activeStep === 1) && (
            <div className="space-y-5 animate-in fade-in duration-200">
              {/* Step 0: One-Click Quick Presets Bar */}
              <PresetBar
                currentVoiceId={voiceId}
                currentTemplateId={templateId}
                currentFontId={fontId}
                currentSubtitleStyleId={subtitleStyleId}
                currentSubtitleFontSize={subtitleFontSize}
                currentTitleStyleId={titleStyleId}
                currentBgmMood={bgmMood}
                currentBgmVolume={bgmVolume}
                enableBgm={enableBgm}
                enableHookIntro={enableHookIntro}
                enablePopupSubtitles={enablePopupSubtitles}
                onApplyPreset={onApplyPreset}
              />

              {/* Step 1: Prompt Input */}
              <PromptSection
                prompt={prompt}
                setPrompt={setPrompt}
                onGenerateScript={onGenerateScript}
                isGeneratingScript={isGeneratingScript}
                loopMode={loopMode}
                setLoopMode={setLoopMode}
              />

              {/* Step 2: Script Editor */}
              <ScriptEditor
                script={script}
                setScript={setScript}
                title={prompt}
                onChangeTitle={setPrompt}
                scenes={scenes}
                onChangeScenes={setScenes}
                onChangeVoiceId={setVoiceId}
              />

              {/* Collapsible Optional Tool: Thumbnail & Hook A/B Optimizer */}
              <div className="bg-white border border-slate-200/90 rounded-2xl shadow-sm overflow-hidden">
                <button
                  type="button"
                  onClick={() => setShowThumbnailAB((v) => !v)}
                  className="w-full px-5 py-3.5 flex items-center justify-between text-left hover:bg-slate-50/80 transition-colors"
                >
                  <div className="flex items-center gap-2.5">
                    <div className="p-1.5 rounded-lg bg-amber-50 text-amber-600 border border-amber-100">
                      <Wand2 className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="text-xs font-extrabold text-slate-900 flex items-center gap-2">
                        <span>썸네일 & 3초 후킹 문구 A/B 최적화</span>
                        <span className="text-[10px] px-1.5 py-0.5 rounded bg-slate-100 text-slate-500 font-bold">선택</span>
                      </div>
                      <p className="text-[11px] text-slate-500 font-medium">
                        클릭률을 높이는 대체 제목과 초반 3초 후킹 카피를 비교해 적용합니다
                      </p>
                    </div>
                  </div>
                  {showThumbnailAB ? (
                    <ChevronUp className="w-4 h-4 text-slate-400 shrink-0" />
                  ) : (
                    <ChevronDown className="w-4 h-4 text-slate-400 shrink-0" />
                  )}
                </button>
                {showThumbnailAB && (
                  <div className="border-t border-slate-100 p-4 bg-slate-50/40">
                    <Suspense
                      fallback={
                        <div className="py-8 text-center text-xs text-slate-400">최적화 도구 불러오는 중...</div>
                      }
                    >
                      <ThumbnailABEditor
                        topic={prompt}
                        scenes={scenes}
                        onChangeScenes={setScenes}
                        onApplyTitleAndHook={(newTitle) => {
                          setPrompt(newTitle);
                        }}
                      />
                    </Suspense>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* STEP 2: Voice + Font + Subtitle/Title */}
          {(viewAllSteps || activeStep === 2) && (
            <div className="space-y-5 animate-in fade-in duration-200">
              <VoiceSelector
                selectedVoiceId={voiceId}
                onSelectVoice={setVoiceId}
                voiceSpeed={voiceSpeed}
                onChangeVoiceSpeed={setVoiceSpeed}
              />

              <FontSelector selectedFontId={fontId} onSelectFont={setFontId} />

              <SubtitleStyleSelector
                selectedSubtitleStyle={subtitleStyleId}
                onSelectSubtitleStyle={setSubtitleStyleId}
                selectedFontSize={subtitleFontSize}
                onSelectFontSize={setSubtitleFontSize}
                selectedTitleStyle={titleStyleId}
                onSelectTitleStyle={setTitleStyleId}
                enableEmojiStickers={enableEmojiStickers}
                onToggleEmojiStickers={setEnableEmojiStickers}
                selectedMotionType={subtitleMotionType}
                onSelectMotionType={setSubtitleMotionType}
                highlightKeywords={highlightKeywords}
                onToggleHighlightKeywords={setHighlightKeywords}
              />
            </div>
          )}

          {/* STEP 3: Visual Template + BGM/SFX */}
          {(viewAllSteps || activeStep === 3) && (
            <div className="space-y-5 animate-in fade-in duration-200">
              <TemplateSelector
                selectedTemplateId={templateId}
                onSelectTemplate={setTemplateId}
                onOpenSettings={() => onNavigate('ai-settings')}
                currentEngine={settings.imageEngine}
                enableStockVideo={enableStockVideo}
                onToggleStockVideo={setEnableStockVideo}
                hasPexelsKey={Boolean(settings.pexelsApiKey)}
                transitionType={transitionType}
                onChangeTransitionType={setTransitionType}
              />

              <BgmSelector
                selectedMood={bgmMood}
                onSelectMood={setBgmMood}
                bgmVolume={bgmVolume}
                onChangeVolume={setBgmVolume}
                enableBgm={enableBgm}
                onToggleBgm={setEnableBgm}
                enableHookIntro={enableHookIntro}
                onToggleHookIntro={setEnableHookIntro}
                enablePopupSubtitles={enablePopupSubtitles}
                onTogglePopupSubtitles={setEnablePopupSubtitles}
                enableSfx={enableSfx}
                onToggleSfx={setEnableSfx}
                sfxVolume={sfxVolume}
                onChangeSfxVolume={setSfxVolume}
                currentTopic={prompt}
                syncHighlightSfx={syncHighlightSfx}
                onToggleHighlightSfx={setSyncHighlightSfx}
              />
            </div>
          )}

          {/* Floating Bottom Navigation & Action Bar */}
          <div className="sticky bottom-0 z-20 pt-2 pb-1">
            <div className="bg-white/95 border border-slate-200/90 rounded-2xl p-4 shadow-xl backdrop-blur-md flex flex-col md:flex-row items-center justify-between gap-3">
              {/* Step Prev/Next or Summary */}
              <div className="flex items-center gap-2 w-full md:w-auto justify-between md:justify-start">
                {!viewAllSteps && (
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      disabled={activeStep === 1}
                      onClick={() => setActiveStep((s) => Math.max(1, s - 1) as StudioStep)}
                      className="flex items-center gap-1 px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold disabled:opacity-40 disabled:cursor-not-allowed transition-all"
                    >
                      <ChevronLeft className="w-3.5 h-3.5" />
                      <span>이전</span>
                    </button>
                    {activeStep < 3 && (
                      <button
                        type="button"
                        onClick={() => setActiveStep((s) => Math.min(3, s + 1) as StudioStep)}
                        className="flex items-center gap-1 px-3.5 py-2 rounded-xl bg-blue-50 hover:bg-blue-100 text-blue-700 border border-blue-200 text-xs font-extrabold transition-all"
                      >
                        <span>다음 ({activeStep === 1 ? '음성·자막' : '화풍·사운드'})</span>
                        <ChevronRight className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                )}

                <div className="hidden lg:flex items-center gap-1.5 text-[11px] text-slate-500 flex-wrap pl-1">
                  <span className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-800 font-bold">{voiceLabel}</span>
                  <span className="px-2 py-0.5 rounded-md bg-indigo-50 text-indigo-700 font-bold">{fontLabel}</span>
                  <span className="px-2 py-0.5 rounded-md bg-pink-50 text-pink-700 font-bold">
                    {subtitleLabel} ({sizeLabel})
                  </span>
                  <span className="px-2 py-0.5 rounded-md bg-amber-50 text-amber-700 font-bold">{titleLabel}</span>
                  <span className="px-2 py-0.5 rounded-md bg-blue-50 text-blue-700 font-bold">{templateLabel}</span>
                </div>
              </div>

              {/* Primary Render CTA */}
              <button
                type="button"
                onClick={onStartRender}
                disabled={!canRender}
                className="flex items-center justify-center gap-2 px-6 py-3 rounded-xl font-extrabold text-xs shadow-lg disabled:opacity-50 disabled:cursor-not-allowed transition-all active:scale-[0.98] shrink-0 w-full md:w-auto bg-gradient-to-r from-rose-600 to-pink-600 hover:from-rose-500 hover:to-pink-500 text-white shadow-rose-500/25"
              >
                {isRendering ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    <span>쇼츠 렌더링 중 ({renderProgress}%)</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4" />
                    <span>원클릭 쇼츠 비디오 렌더링 시작</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>

        {/* Right: Sticky Live 9:16 Mobile Preview Panel */}
        {showPreview && (
          <aside className="xl:sticky xl:top-2 space-y-3">
            <div className="bg-white border border-slate-200/90 rounded-2xl p-4 shadow-sm space-y-3">
              <div className="flex items-center justify-between border-b border-slate-100 pb-2.5">
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                  <h3 className="text-xs font-black text-slate-900">실시간 9:16 미리보기</h3>
                </div>
                <span className="text-[10px] font-bold text-slate-400">1080×1920 FHD</span>
              </div>

              <ShortsPhonePreview
                titleStyleId={titleStyleId}
                headerTitleText={prompt}
                enableHookIntro={enableHookIntro}
                subtitleStyleId={subtitleStyleId}
                subtitleFontSize={subtitleFontSize}
                templateId={templateId}
                sampleScriptText={firstScriptLine}
              />

              {/* Compact Current Config Summary */}
              <div className="pt-2 border-t border-slate-100 grid grid-cols-2 gap-1.5 text-[10px]">
                <button
                  type="button"
                  onClick={() => {
                    setViewAllSteps(false);
                    setActiveStep(2);
                  }}
                  className="p-2 rounded-xl bg-slate-50 hover:bg-blue-50 border border-slate-200/70 text-left transition-colors"
                >
                  <div className="text-slate-400 font-semibold">음성 · 속도</div>
                  <div className="text-slate-800 font-extrabold truncate">
                    {voiceLabel} · {voiceSpeed.toFixed(1)}x
                  </div>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setViewAllSteps(false);
                    setActiveStep(2);
                  }}
                  className="p-2 rounded-xl bg-slate-50 hover:bg-blue-50 border border-slate-200/70 text-left transition-colors"
                >
                  <div className="text-slate-400 font-semibold">자막 · 폰트</div>
                  <div className="text-slate-800 font-extrabold truncate">
                    {subtitleLabel} · {fontLabel}
                  </div>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setViewAllSteps(false);
                    setActiveStep(3);
                  }}
                  className="p-2 rounded-xl bg-slate-50 hover:bg-blue-50 border border-slate-200/70 text-left transition-colors"
                >
                  <div className="text-slate-400 font-semibold">비주얼 화풍</div>
                  <div className="text-slate-800 font-extrabold truncate">{templateLabel}</div>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setViewAllSteps(false);
                    setActiveStep(3);
                  }}
                  className="p-2 rounded-xl bg-slate-50 hover:bg-blue-50 border border-slate-200/70 text-left transition-colors"
                >
                  <div className="text-slate-400 font-semibold">배경음 · 효과음</div>
                  <div className="text-slate-800 font-extrabold truncate">
                    {enableBgm ? 'BGM ON' : 'BGM OFF'} · {enableSfx ? 'SFX ON' : 'SFX OFF'}
                  </div>
                </button>
              </div>
            </div>
          </aside>
        )}
      </div>
    </div>
  );
};
