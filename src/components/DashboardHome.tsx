import React, { useState, useEffect } from 'react';
import {
  Sparkles,
  Video,
  Key,
  FolderOpen,
  ArrowRight,
  TrendingUp,
  Clock,
  CheckCircle2,
  Play,
  Share2,
  Bot,
  Zap,
  Layers,
  RefreshCw,
  Eye,
  ThumbsUp,
  MessageCircle,
  Scissors,
  Calendar,
  Film,
  Wand2,
  ChevronRight,
} from 'lucide-react';
import type { ShortsProject, AppSettings, YouTubeLiveStats } from '../types';
import type { NavTab } from './Sidebar';

interface DashboardHomeProps {
  userName: string;
  projects: ShortsProject[];
  settings: AppSettings;
  onNavigate: (tab: NavTab) => void;
  onQuickStart?: (topic: string, autoGenerateScript?: boolean) => void;
  onSelectProject: (p: ShortsProject) => void;
  onOpenBatchModal?: () => void;
  onOpenLongToShortsModal?: () => void;
  onOpenCalendarModal?: () => void;
}

const QUICK_IDEA_CHIPS = [
  '성공한 사람들의 하루 10분 아침 습관',
  '스마트폰 배터리 수명 2배 늘리는 숨은 설정',
  '자기 전 흑역사가 떠오르는 뇌과학적 이유',
  '비행기표 최저가로 예매하는 시크릿 타이밍',
];

export const DashboardHome: React.FC<DashboardHomeProps> = ({
  userName,
  projects,
  settings,
  onNavigate,
  onQuickStart,
  onSelectProject,
  onOpenBatchModal,
  onOpenLongToShortsModal,
  onOpenCalendarModal,
}) => {
  const [quickTopic, setQuickTopic] = useState('');
  const completedProjects = projects.filter((p) => p.status === 'done');
  const hasGeminiKey = Boolean(settings.geminiApiKey);
  const hasOpenAiKey = Boolean(settings.openaiApiKey);
  const hasMediaKey = Boolean(settings.pexelsApiKey || settings.pixabayApiKey);
  const hasYoutube = Boolean(settings.youtubeRefreshToken && settings.youtubeClientId);

  const llmModelLabel = hasGeminiKey ? 'Gemini AI' : hasOpenAiKey ? 'OpenAI GPT' : '기본 내장 AI';
  const llmStatusLabel = hasGeminiKey || hasOpenAiKey ? 'API 키 연동 완료' : '무료 내장 모드로 작동 중';

  // Live YouTube Stats State
  const [liveStats, setLiveStats] = useState<YouTubeLiveStats | null>(null);
  const [isLoadingStats, setIsLoadingStats] = useState(false);
  const [statsError, setStatsError] = useState<string | null>(null);

  const fetchLiveStats = async () => {
    if (!hasYoutube || !window.electronAPI?.getYoutubeLiveStats) return;
    setIsLoadingStats(true);
    setStatsError(null);
    try {
      const res = await window.electronAPI.getYoutubeLiveStats();
      if (res.success && res.data) {
        setLiveStats(res.data);
      } else {
        setStatsError(res.error || '통계를 불러오지 못했습니다.');
      }
    } catch (err: any) {
      setStatsError(err?.message || '실시간 통계 조회 오류');
    } finally {
      setIsLoadingStats(false);
    }
  };

  useEffect(() => {
    if (hasYoutube) {
      fetchLiveStats();
    }
  }, [hasYoutube]);

  const handleQuickSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = quickTopic.trim();
    if (onQuickStart) {
      onQuickStart(cleaned || QUICK_IDEA_CHIPS[0], true);
    } else {
      onNavigate('create');
    }
  };

  return (
    <div className="max-w-[1380px] mx-auto space-y-6 animate-in fade-in duration-200 pb-6">
      {/* Top Hero Banner with Instant Quick-Create Input */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-blue-600 via-indigo-600 to-violet-700 text-white p-6 md:p-8 shadow-xl shadow-blue-600/15">
        <div className="absolute -top-24 -right-24 w-72 h-72 rounded-full bg-white/10 blur-3xl pointer-events-none" />
        <div className="absolute -bottom-24 -left-16 w-64 h-64 rounded-full bg-sky-400/20 blur-3xl pointer-events-none" />

        <div className="relative z-10 space-y-5">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="space-y-1.5">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/15 border border-white/20 text-white text-[11px] font-bold backdrop-blur-sm">
                <Sparkles className="w-3.5 h-3.5 text-yellow-300" />
                <span>K-Shorts Studio · 원클릭 AI 쇼츠 제작</span>
              </div>
              <h1 className="text-2xl md:text-3xl font-black tracking-tight text-white">
                안녕하세요, {userName} 님! 어떤 쇼츠를 만들어 볼까요?
              </h1>
              <p className="text-xs md:text-sm text-blue-100/95 max-w-2xl leading-relaxed font-medium">
                주제 한 줄만 입력하면 대본·한국어 성우·장면 이미지·자막·배경음악까지 9:16 쇼츠로 자동 완성됩니다.
              </p>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              {onOpenLongToShortsModal && (
                <button
                  type="button"
                  onClick={onOpenLongToShortsModal}
                  className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/15 hover:bg-white/25 text-white font-bold text-xs border border-white/20 backdrop-blur-xs transition-all active:scale-95"
                >
                  <Scissors className="w-3.5 h-3.5 text-pink-200" />
                  <span>롱폼 컷 편집</span>
                </button>
              )}
              {onOpenCalendarModal && (
                <button
                  type="button"
                  onClick={onOpenCalendarModal}
                  className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-black text-xs shadow-sm transition-all active:scale-95"
                >
                  <Calendar className="w-3.5 h-3.5" />
                  <span>발행 캘린더</span>
                </button>
              )}
            </div>
          </div>

          {/* Instant Topic Input Bar */}
          <form onSubmit={handleQuickSubmit} className="space-y-2.5">
            <div className="flex flex-col sm:flex-row gap-2 bg-white/12 p-1.5 rounded-2xl border border-white/25 backdrop-blur-md shadow-inner">
              <input
                type="text"
                value={quickTopic}
                onChange={(e) => setQuickTopic(e.target.value)}
                placeholder="만들고 싶은 쇼츠 주제를 한 줄로 입력하세요... (예: 잠자기 전 절대 하면 안 되는 습관 3가지)"
                className="flex-1 bg-white text-slate-900 placeholder-slate-400 rounded-xl px-4 py-3 text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-yellow-300"
              />
              <button
                type="submit"
                className="flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-slate-950 hover:bg-slate-900 text-white font-extrabold text-xs shadow-lg transition-all active:scale-[0.98] shrink-0"
              >
                <Wand2 className="w-4 h-4 text-yellow-300" />
                <span>AI 대본 생성 후 시작</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* Quick Idea Chips */}
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-[11px] font-bold text-blue-100/90 mr-1">바로 써보기:</span>
              {QUICK_IDEA_CHIPS.map((idea) => (
                <button
                  key={idea}
                  type="button"
                  onClick={() => {
                    setQuickTopic(idea);
                    if (onQuickStart) onQuickStart(idea, true);
                  }}
                  className="text-[11px] px-2.5 py-1 rounded-full bg-white/15 hover:bg-white/25 text-white border border-white/20 font-semibold transition-all active:scale-95"
                >
                  {idea}
                </button>
              ))}
            </div>
          </form>
        </div>
      </div>

      {/* Primary Quick Launch Cards (Clean 4-Column Grid) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
        <button
          type="button"
          onClick={() => onNavigate('create')}
          className="group text-left bg-white hover:bg-blue-50/40 border border-slate-200/90 hover:border-blue-400 rounded-2xl p-4 shadow-sm hover:shadow-md transition-all flex items-start gap-3.5"
        >
          <div className="p-2.5 rounded-xl bg-blue-600 text-white shadow-sm group-hover:scale-105 transition-transform shrink-0">
            <Video className="w-5 h-5" />
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex items-center justify-between">
              <span className="text-sm font-black text-slate-900 group-hover:text-blue-700">쇼츠 자동 제작</span>
              <ChevronRight className="w-4 h-4 text-slate-300 group-hover:text-blue-600 group-hover:translate-x-0.5 transition-all" />
            </div>
            <p className="text-[11px] text-slate-500 font-medium mt-0.5 leading-snug">
              3단계 스튜디오와 9:16 실시간 미리보기로 고품질 쇼츠 완성
            </p>
          </div>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('video-to-shorts')}
          className="group text-left bg-white hover:bg-violet-50/40 border border-slate-200/90 hover:border-violet-400 rounded-2xl p-4 shadow-sm hover:shadow-md transition-all flex items-start gap-3.5"
        >
          <div className="p-2.5 rounded-xl bg-gradient-to-tr from-violet-600 to-pink-500 text-white shadow-sm group-hover:scale-105 transition-transform shrink-0">
            <Film className="w-5 h-5" />
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex items-center justify-between gap-1">
              <div className="flex items-center gap-1.5">
                <span className="text-sm font-black text-slate-900 group-hover:text-violet-700">영상 분석 쇼츠</span>
                <span className="px-1.5 py-0.5 rounded-full bg-pink-500 text-[9px] font-black text-white">NEW</span>
              </div>
              <ChevronRight className="w-4 h-4 text-slate-300 group-hover:text-violet-600 group-hover:translate-x-0.5 transition-all" />
            </div>
            <p className="text-[11px] text-slate-500 font-medium mt-0.5 leading-snug">
              기존 가로 영상을 불러와 핵심 구간만 9:16 쇼츠로 변환
            </p>
          </div>
        </button>

        <button
          type="button"
          onClick={() => (onOpenBatchModal ? onOpenBatchModal() : onNavigate('create'))}
          className="group text-left bg-white hover:bg-emerald-50/40 border border-slate-200/90 hover:border-emerald-400 rounded-2xl p-4 shadow-sm hover:shadow-md transition-all flex items-start gap-3.5"
        >
          <div className="p-2.5 rounded-xl bg-emerald-600 text-white shadow-sm group-hover:scale-105 transition-transform shrink-0">
            <Layers className="w-5 h-5" />
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex items-center justify-between">
              <span className="text-sm font-black text-slate-900 group-hover:text-emerald-700">엑셀 대량 양산</span>
              <ChevronRight className="w-4 h-4 text-slate-300 group-hover:text-emerald-600 group-hover:translate-x-0.5 transition-all" />
            </div>
            <p className="text-[11px] text-slate-500 font-medium mt-0.5 leading-snug">
              주제 목록이나 CSV 파일로 여러 편의 쇼츠를 한꺼번에 생성
            </p>
          </div>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('autopilot')}
          className="group text-left bg-white hover:bg-amber-50/40 border border-slate-200/90 hover:border-amber-400 rounded-2xl p-4 shadow-sm hover:shadow-md transition-all flex items-start gap-3.5"
        >
          <div className="p-2.5 rounded-xl bg-amber-500 text-slate-950 shadow-sm group-hover:scale-105 transition-transform shrink-0">
            <Zap className="w-5 h-5" />
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex items-center justify-between">
              <span className="text-sm font-black text-slate-900 group-hover:text-amber-700">AI 예약 발행</span>
              <ChevronRight className="w-4 h-4 text-slate-300 group-hover:text-amber-600 group-hover:translate-x-0.5 transition-all" />
            </div>
            <p className="text-[11px] text-slate-500 font-medium mt-0.5 leading-snug">
              설정한 주기로 주제 기획부터 유튜브 업로드·첫 댓글까지 자동화
            </p>
          </div>
        </button>
      </div>

      {/* Interactive Metric Cards (Clickable to jump straight to management/settings) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <button
          type="button"
          onClick={() => onNavigate('projects')}
          className="text-left bg-white border border-slate-200/90 hover:border-blue-300 rounded-2xl p-5 space-y-2 shadow-sm hover:shadow-md transition-all"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500">총 제작 영상</span>
            <div className="p-2 rounded-xl bg-blue-50 text-blue-600 border border-blue-100">
              <Video className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-baseline gap-1.5">
            <span className="text-2xl font-black text-slate-900">{projects.length}</span>
            <span className="text-xs font-semibold text-slate-400">개</span>
          </div>
          <p className="text-[11px] text-emerald-600 flex items-center gap-1 font-bold">
            <CheckCircle2 className="w-3.5 h-3.5" /> 완료된 영상 {completedProjects.length}개
          </p>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('ai-settings')}
          className="text-left bg-white border border-slate-200/90 hover:border-purple-300 rounded-2xl p-5 space-y-2 shadow-sm hover:shadow-md transition-all"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500">대본 작성 AI 모델</span>
            <div className="p-2 rounded-xl bg-purple-50 text-purple-600 border border-purple-100">
              <Bot className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-base font-extrabold text-slate-900 truncate">{llmModelLabel}</span>
          </div>
          <p className="text-[11px] font-semibold text-slate-500">{llmStatusLabel}</p>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('ai-settings')}
          className="text-left bg-white border border-slate-200/90 hover:border-emerald-300 rounded-2xl p-5 space-y-2 shadow-sm hover:shadow-md transition-all"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500">비주얼 미디어 엔진</span>
            <div className="p-2 rounded-xl bg-emerald-50 text-emerald-600 border border-emerald-100">
              <Layers className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-base font-extrabold text-slate-900 uppercase">
              {settings.imageEngine || 'Pollinations AI'}
            </span>
          </div>
          <p className="text-[11px] font-bold text-emerald-600">
            {hasMediaKey ? 'Pexels / Pixabay 연동됨' : '무료 고화질 AI 생성'}
          </p>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('publish')}
          className="text-left bg-white border border-slate-200/90 hover:border-red-300 rounded-2xl p-5 space-y-2 shadow-sm hover:shadow-md transition-all"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500">유튜브 자동 업로드</span>
            <div className="p-2 rounded-xl bg-red-50 text-red-600 border border-red-100">
              <Share2 className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-base font-extrabold text-slate-900">
              {settings.youtubeAutoUpload ? '자동 발행 켜짐' : '수동 확인 발행'}
            </span>
          </div>
          <p className="text-[11px] font-semibold text-slate-500">
            {hasYoutube ? 'OAuth 계정 연결됨' : '클릭해 계정 연동 설정'}
          </p>
        </button>
      </div>

      {/* Live YouTube Real Channel Performance Widget */}
      {hasYoutube && (
        <div className="bg-white border border-red-200/80 rounded-2xl p-6 shadow-sm space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-4">
            <div className="flex items-center gap-3">
              {liveStats?.thumbnailUrl ? (
                <img
                  src={liveStats.thumbnailUrl}
                  alt={liveStats.channelTitle}
                  className="w-10 h-10 rounded-full border-2 border-red-500 shadow-sm object-cover"
                />
              ) : (
                <div className="w-10 h-10 rounded-full bg-red-600 text-white flex items-center justify-center font-bold text-sm shadow-sm">
                  YT
                </div>
              )}
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="text-sm font-black text-slate-900">
                    {liveStats?.channelTitle || '내 유튜브 채널'}
                  </h2>
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-red-50 text-red-700 font-bold border border-red-200">
                    실시간 YouTube 연동
                  </span>
                </div>
                <p className="text-xs text-slate-500 font-medium">
                  {liveStats
                    ? `실제 구독자 ${liveStats.subscriberCount}명 • 총 누적 조회수 ${liveStats.totalViewCount}회 • 쇼츠 ${liveStats.totalVideoCount}개`
                    : '유튜브 채널 실시간 데이터를 동기화하고 있습니다...'}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={fetchLiveStats}
              disabled={isLoadingStats}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition-all disabled:opacity-50 shrink-0"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isLoadingStats ? 'animate-spin text-red-600' : ''}`} />
              <span>{isLoadingStats ? '동기화 중...' : '실시간 새로고침'}</span>
            </button>
          </div>

          {statsError ? (
            <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-800 flex items-center justify-between">
              <span>⚠️ {statsError}</span>
              <button
                type="button"
                onClick={fetchLiveStats}
                className="px-3 py-1 rounded bg-amber-600 text-white font-bold text-[11px]"
              >
                다시 시도
              </button>
            </div>
          ) : liveStats?.recentVideos && liveStats.recentVideos.length > 0 ? (
            <div className="space-y-2">
              <h3 className="text-xs font-extrabold text-slate-800 flex items-center justify-between">
                <span>최근 발행된 유튜브 쇼츠 실시간 반응</span>
                <span className="text-[11px] text-slate-400 font-normal">실제 조회수 및 좋아요</span>
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {liveStats.recentVideos.map((video) => (
                  <a
                    key={video.id}
                    href={video.url}
                    target="_blank"
                    rel="noreferrer"
                    className="p-3 rounded-xl border border-slate-200 hover:border-red-400 bg-slate-50/50 hover:bg-white transition-all group flex items-center gap-3 shadow-2xs"
                  >
                    {video.thumbnailUrl ? (
                      <img
                        src={video.thumbnailUrl}
                        alt={video.title}
                        className="w-14 h-20 rounded-lg object-cover bg-black shrink-0 group-hover:scale-105 transition-transform"
                      />
                    ) : (
                      <div className="w-14 h-20 rounded-lg bg-slate-900 text-white flex items-center justify-center shrink-0">
                        <Video className="w-5 h-5 text-red-500" />
                      </div>
                    )}
                    <div className="space-y-1.5 min-w-0 flex-1">
                      <h4 className="text-xs font-bold text-slate-900 line-clamp-2 leading-tight group-hover:text-red-600 transition-colors">
                        {video.title}
                      </h4>
                      <div className="flex items-center gap-3 text-[11px] text-slate-500 font-semibold pt-1">
                        <span className="flex items-center gap-1 text-slate-900 font-extrabold">
                          <Eye className="w-3.5 h-3.5 text-blue-500" />
                          {video.viewCount}회
                        </span>
                        <span className="flex items-center gap-1 text-red-600 font-bold">
                          <ThumbsUp className="w-3 h-3" />
                          {video.likeCount}
                        </span>
                        <span className="flex items-center gap-1 text-slate-600 font-medium">
                          <MessageCircle className="w-3 h-3" />
                          {video.commentCount}
                        </span>
                      </div>
                    </div>
                  </a>
                ))}
              </div>
            </div>
          ) : (
            <div className="p-6 text-center text-slate-400 text-xs">
              {isLoadingStats ? '실제 유튜브 통계를 집계하고 있습니다...' : '채널에 아직 업로드된 쇼츠가 없거나 비공개 상태입니다.'}
            </div>
          )}
        </div>
      )}

      {/* Main Grid: Recent Projects & Quick Control */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Cols: Recent Projects & Production Stats */}
        <div className="lg:col-span-2 space-y-5">
          {/* Recent Projects Card */}
          <div className="bg-white border border-slate-200/90 rounded-2xl p-6 space-y-4 shadow-sm">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <div className="p-1.5 rounded-lg bg-blue-50 text-blue-600">
                  <FolderOpen className="w-4 h-4" />
                </div>
                <h2 className="text-sm font-extrabold text-slate-900">최근 제작된 쇼츠 프로젝트</h2>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('projects')}
                className="text-xs text-blue-600 hover:text-blue-700 font-bold hover:underline"
              >
                전체 보기 ({projects.length}) ↗
              </button>
            </div>

            {projects.length === 0 ? (
              <div className="py-8 text-center text-slate-400 space-y-4">
                <Video className="w-10 h-10 mx-auto stroke-[1.5] text-slate-300" />
                <div className="space-y-1">
                  <p className="text-sm font-bold text-slate-700">아직 제작된 쇼츠가 없습니다.</p>
                  <p className="text-xs text-slate-400">
                    위 입력창에 주제를 적거나 아래 버튼으로 첫 쇼츠를 바로 만들어 보세요!
                  </p>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 max-w-lg mx-auto text-left pt-2">
                  <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/80">
                    <div className="text-[10px] font-black text-blue-600">STEP 1</div>
                    <div className="text-xs font-extrabold text-slate-800 mt-0.5">주제 & 대본</div>
                    <div className="text-[10px] text-slate-500 mt-0.5">한 줄 입력으로 3초 후킹 대본 생성</div>
                  </div>
                  <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/80">
                    <div className="text-[10px] font-black text-indigo-600">STEP 2</div>
                    <div className="text-xs font-extrabold text-slate-800 mt-0.5">음성 & 자막</div>
                    <div className="text-[10px] text-slate-500 mt-0.5">9:16 미리보기로 스타일 즉시 확인</div>
                  </div>
                  <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/80">
                    <div className="text-[10px] font-black text-rose-600">STEP 3</div>
                    <div className="text-xs font-extrabold text-slate-800 mt-0.5">원클릭 렌더링</div>
                    <div className="text-[10px] text-slate-500 mt-0.5">API 키 없이도 무료 엔진으로 완성</div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => onNavigate('create')}
                  className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-extrabold shadow-sm transition-all active:scale-95"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>첫 쇼츠 만들기 시작</span>
                </button>
              </div>
            ) : (
              <div className="space-y-2.5">
                {projects.slice(0, 4).map((p) => (
                  <div
                    key={p.id}
                    onClick={() => onSelectProject(p)}
                    className="group cursor-pointer bg-slate-50 hover:bg-white border border-slate-200/80 hover:border-blue-500 rounded-xl p-4 flex items-center justify-between gap-4 transition-all shadow-sm hover:shadow-md"
                  >
                    <div className="flex-1 min-w-0 space-y-1">
                      <h3 className="font-extrabold text-xs text-slate-800 group-hover:text-blue-600 truncate transition-colors">
                        {p.title}
                      </h3>
                      <p className="text-[11px] text-slate-500 line-clamp-1 font-medium">
                        {p.script || p.prompt}
                      </p>
                      <div className="flex items-center gap-3 text-[10px] text-slate-400 pt-0.5 font-semibold">
                        <span className="flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          {new Date(p.createdAt).toLocaleDateString('ko-KR')}
                        </span>
                        <span>•</span>
                        <span className="text-slate-600 font-bold">{p.durationSeconds || 30}초</span>
                        <span>•</span>
                        <span
                          className={`font-bold ${
                            p.status === 'done' ? 'text-emerald-600' : 'text-amber-600'
                          }`}
                        >
                          {p.status === 'done' ? '제작 완료' : '처리중'}
                        </span>
                      </div>
                    </div>

                    <div className="shrink-0 flex items-center gap-2">
                      {p.videoPath && (
                        <span className="p-2.5 rounded-xl bg-blue-50 group-hover:bg-blue-600 text-blue-600 group-hover:text-white transition-all shadow-sm">
                          <Play className="w-3.5 h-3.5 fill-current" />
                        </span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Analytics & Growth Tracker */}
          <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 text-white rounded-2xl p-5 shadow-md border border-indigo-900/50 space-y-3.5">
            <div className="flex items-center justify-between gap-2 border-b border-white/10 pb-2.5">
              <div className="flex items-center gap-2">
                <div className="p-1.5 rounded-lg bg-indigo-500/20 text-indigo-400 border border-indigo-500/30">
                  <TrendingUp className="w-4 h-4" />
                </div>
                <h2 className="text-sm font-extrabold text-white">제작 현황 & 업로드 가이드</h2>
              </div>
              <span className="text-[10px] text-indigo-300 font-bold bg-indigo-500/20 px-2.5 py-0.5 rounded-full border border-indigo-400/30">
                로컬 기록 기준
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="p-3 rounded-xl bg-white/5 border border-white/10 space-y-0.5">
                <span className="text-[10px] text-slate-400 font-bold">완성된 쇼츠</span>
                <div className="text-lg font-black text-white">{completedProjects.length.toLocaleString()}편</div>
              </div>
              <div className="p-3 rounded-xl bg-white/5 border border-white/10 space-y-0.5">
                <span className="text-[10px] text-slate-400 font-bold">최근 7일 제작</span>
                <div className="text-lg font-black text-yellow-400">
                  {completedProjects.filter((p) => Date.now() - new Date(p.createdAt).getTime() < 7 * 86400000).length}편
                </div>
              </div>
              <div className="p-3 rounded-xl bg-white/5 border border-white/10 space-y-0.5">
                <span className="text-[10px] text-slate-400 font-bold">권장 업로드 시간</span>
                <div className="text-lg font-black text-white">18:00~21:00</div>
              </div>
              <div className="p-3 rounded-xl bg-white/5 border border-white/10 space-y-0.5">
                <span className="text-[10px] text-slate-400 font-bold">지원 플랫폼</span>
                <div className="text-lg font-black text-purple-400">4곳</div>
              </div>
            </div>
          </div>
        </div>

        {/* Right 1 Col: Engine Status & Shortcuts Guide */}
        <div className="space-y-4">
          <div className="bg-white border border-slate-200/90 rounded-2xl p-5 space-y-3.5 shadow-sm">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h2 className="text-sm font-extrabold text-slate-900 flex items-center gap-2">
                <Zap className="w-4 h-4 text-amber-500" />
                <span>AI 파이프라인 상태</span>
              </h2>
              <button
                type="button"
                onClick={() => onNavigate('ai-settings')}
                className="text-xs text-blue-600 hover:text-blue-700 font-bold hover:underline"
              >
                설정 변경
              </button>
            </div>

            <div className="space-y-2 text-xs">
              <div className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50 border border-slate-200/80 font-medium">
                <span className="text-slate-600">대본 생성 LLM</span>
                <span className="text-emerald-600 font-bold flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-emerald-500" />
                  {llmModelLabel}
                </span>
              </div>

              <div className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50 border border-slate-200/80 font-medium">
                <span className="text-slate-600">한국어 Neural TTS</span>
                <span className="text-emerald-600 font-bold flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-emerald-500" />
                  8종 보이스 준비됨
                </span>
              </div>

              <div className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50 border border-slate-200/80 font-medium">
                <span className="text-slate-600">FFmpeg 렌더러</span>
                <span className="text-emerald-600 font-bold flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-emerald-500" />
                  9:16 세로 지원
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => onNavigate('ai-settings')}
              className="w-full flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl bg-blue-50 hover:bg-blue-100 border border-blue-200 text-blue-700 font-bold text-xs transition-all"
            >
              <Key className="w-3.5 h-3.5" />
              <span>API 키 등록 및 엔진 설정</span>
            </button>
          </div>

          {/* Shortcuts & Tips Card */}
          <div className="bg-white border border-slate-200/90 rounded-2xl p-5 space-y-3 text-xs shadow-sm">
            <h3 className="font-extrabold text-slate-900 flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-purple-600" />
              <span>더 빠르게 사용하는 팁</span>
            </h3>
            <ul className="text-slate-600 space-y-2 text-[11px] leading-relaxed font-medium">
              <li className="flex items-start justify-between gap-2">
                <span>빠른 메뉴 검색 · 기능 실행</span>
                <kbd className="px-1.5 py-0.5 rounded bg-slate-100 border border-slate-200 font-mono text-[10px] font-bold text-slate-700 shrink-0">
                  Ctrl + K
                </kbd>
              </li>
              <li className="flex items-start justify-between gap-2">
                <span>주요 탭 바로 이동</span>
                <kbd className="px-1.5 py-0.5 rounded bg-slate-100 border border-slate-200 font-mono text-[10px] font-bold text-slate-700 shrink-0">
                  Alt + 1~6
                </kbd>
              </li>
              <li className="text-slate-500 pt-1 border-t border-slate-100">
                <b className="text-slate-800">3단계 스튜디오</b>에서 9:16 실시간 미리보기를 보며 자막·화풍·음성을 바로 확인하고 렌더링할 수 있습니다.
              </li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};
