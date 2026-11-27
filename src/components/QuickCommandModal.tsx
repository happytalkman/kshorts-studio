import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  Search,
  LayoutDashboard,
  Video,
  Film,
  Zap,
  Bot,
  FolderOpen,
  Sparkles,
  Share2,
  HelpCircle,
  Layers,
  Scissors,
  Calendar,
  CornerDownLeft,
  X,
} from 'lucide-react';
import type { NavTab } from './Sidebar';

interface CommandItem {
  id: string;
  label: string;
  description: string;
  category: '이동' | '빠른 실행';
  keywords: string[];
  shortcut?: string;
  icon: React.ComponentType<{ className?: string }>;
  action: () => void;
}

interface QuickCommandModalProps {
  isOpen: boolean;
  onClose: () => void;
  onNavigate: (tab: NavTab) => void;
  onOpenBatchModal: () => void;
  onOpenLongToShortsModal: () => void;
  onOpenCalendarModal: () => void;
  onOpenUpdateModal: () => void;
}

export const QuickCommandModal: React.FC<QuickCommandModalProps> = ({
  isOpen,
  onClose,
  onNavigate,
  onOpenBatchModal,
  onOpenLongToShortsModal,
  onOpenCalendarModal,
  onOpenUpdateModal,
}) => {
  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  const commands: CommandItem[] = useMemo(
    () => [
      {
        id: 'create',
        label: '새 쇼츠 자동 제작',
        description: '주제 입력부터 AI 대본·음성·자막·영상 렌더링까지 원클릭 제작',
        category: '이동',
        keywords: ['create', 'shorts', '제작', '새', '만들기', '스튜디오', '대본'],
        shortcut: 'Alt+2',
        icon: Video,
        action: () => onNavigate('create'),
      },
      {
        id: 'dashboard',
        label: '대시보드 홈',
        description: '최근 프로젝트, 퀵 스타트, 채널 및 엔진 현황 보기',
        category: '이동',
        keywords: ['dashboard', 'home', '대시보드', '홈', '개요'],
        shortcut: 'Alt+1',
        icon: LayoutDashboard,
        action: () => onNavigate('dashboard'),
      },
      {
        id: 'video-to-shorts',
        label: '영상 분석 쇼츠 스튜디오',
        description: '기존 가로 영상을 분석해 9:16 쇼츠로 자동 재편집',
        category: '이동',
        keywords: ['video', 'clip', '영상', '분석', '변환'],
        shortcut: 'Alt+3',
        icon: Film,
        action: () => onNavigate('video-to-shorts'),
      },
      {
        id: 'autopilot',
        label: '예약 발행 (Auto-Pilot)',
        description: '정해진 시간마다 무인으로 쇼츠 기획·제작·유튜브 업로드',
        category: '이동',
        keywords: ['autopilot', 'schedule', '예약', '자동', '오토파일럿'],
        shortcut: 'Alt+4',
        icon: Zap,
        action: () => onNavigate('autopilot'),
      },
      {
        id: 'projects',
        label: '작성글 및 영상 보관함',
        description: '제작 완료된 쇼츠 재생, 폴더 열기 및 프로젝트 관리',
        category: '이동',
        keywords: ['projects', 'history', '보관함', '목록', '영상', '관리'],
        shortcut: 'Alt+5',
        icon: FolderOpen,
        action: () => onNavigate('projects'),
      },
      {
        id: 'ai-settings',
        label: 'AI 모델 및 API 설정',
        description: 'Gemini, OpenAI, ElevenLabs, 이미지 엔진 및 저장 경로 설정',
        category: '이동',
        keywords: ['settings', 'api', 'key', 'ai', '설정', '키', '모델'],
        shortcut: 'Alt+6',
        icon: Bot,
        action: () => onNavigate('ai-settings'),
      },
      {
        id: 'templates',
        label: '템플릿 / 보이스 프리셋',
        description: '화풍, 자막 스타일, 한국어 성우 프리셋 탐색',
        category: '이동',
        keywords: ['templates', 'voice', 'preset', '템플릿', '보이스', '프리셋', '성우'],
        icon: Sparkles,
        action: () => onNavigate('templates'),
      },
      {
        id: 'publish',
        label: '발행 및 SNS/플랫폼 연동',
        description: '유튜브 OAuth 연동 및 멀티 플랫폼 업로드 설정',
        category: '이동',
        keywords: ['publish', 'youtube', 'sns', '발행', '유튜브', '연동', '업로드'],
        icon: Share2,
        action: () => onNavigate('publish'),
      },
      {
        id: 'help',
        label: '도움말 및 가이드',
        description: '초보자 사용법, API 발급 안내 및 문제 해결 가이드',
        category: '이동',
        keywords: ['help', 'guide', '도움말', '가이드', '사용법'],
        icon: HelpCircle,
        action: () => onNavigate('help'),
      },
      {
        id: 'batch',
        label: '엑셀/CSV 대량 양산 열기',
        description: '여러 주제를 한 번에 입력해 병렬로 쇼츠 일괄 제작',
        category: '빠른 실행',
        keywords: ['batch', 'excel', 'csv', '대량', '엑셀', '일괄'],
        icon: Layers,
        action: onOpenBatchModal,
      },
      {
        id: 'long-to-shorts',
        label: '롱폼 컷 편집기 열기',
        description: '긴 영상의 핵심 구간만 잘라 9:16 클립 추출',
        category: '빠른 실행',
        keywords: ['long', 'cut', 'trim', '롱폼', '컷', '자르기'],
        icon: Scissors,
        action: onOpenLongToShortsModal,
      },
      {
        id: 'calendar',
        label: '쇼츠 발행 캘린더 열기',
        description: '예약 일정 확인 및 골든타임 자동 분산 배치',
        category: '빠른 실행',
        keywords: ['calendar', 'schedule', '캘린더', '일정', '달력'],
        icon: Calendar,
        action: onOpenCalendarModal,
      },
      {
        id: 'update',
        label: '앱 업데이트 확인',
        description: '최신 버전 확인 및 원클릭 업데이트 실행',
        category: '빠른 실행',
        keywords: ['update', 'version', '업데이트', '버전'],
        icon: Sparkles,
        action: onOpenUpdateModal,
      },
    ],
    [onNavigate, onOpenBatchModal, onOpenLongToShortsModal, onOpenCalendarModal, onOpenUpdateModal]
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return commands;
    return commands.filter(
      (cmd) =>
        cmd.label.toLowerCase().includes(q) ||
        cmd.description.toLowerCase().includes(q) ||
        cmd.keywords.some((k) => k.toLowerCase().includes(q))
    );
  }, [query, commands]);

  useEffect(() => {
    if (isOpen) {
      setQuery('');
      setSelectedIndex(0);
      setTimeout(() => inputRef.current?.focus(), 20);
    }
  }, [isOpen]);

  useEffect(() => {
    setSelectedIndex(0);
  }, [query]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        setSelectedIndex((prev) => (filtered.length > 0 ? (prev + 1) % filtered.length : 0));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setSelectedIndex((prev) => (filtered.length > 0 ? (prev - 1 + filtered.length) % filtered.length : 0));
      } else if (e.key === 'Enter') {
        e.preventDefault();
        const target = filtered[selectedIndex];
        if (target) {
          target.action();
          onClose();
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, filtered, selectedIndex, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-[120] bg-slate-950/50 backdrop-blur-xs flex items-start justify-center pt-[12vh] p-4 animate-in fade-in duration-150"
      onClick={onClose}
    >
      <div
        className="w-full max-w-xl bg-white rounded-2xl shadow-2xl border border-slate-200/90 overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Search Header */}
        <div className="flex items-center gap-3 px-4 py-3.5 border-b border-slate-100">
          <Search className="w-4 h-4 text-blue-600 shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="메뉴 이동 또는 기능 검색... (예: 제작, 대량, 캘린더, 설정)"
            className="flex-1 text-sm text-slate-900 placeholder-slate-400 bg-transparent focus:outline-none font-medium"
          />
          <button
            type="button"
            onClick={onClose}
            className="p-1 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
            title="닫기 (Esc)"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Results */}
        <div className="max-h-[380px] overflow-y-auto p-2 space-y-1">
          {filtered.length === 0 ? (
            <div className="py-10 text-center text-xs text-slate-400 font-medium">
              일치하는 메뉴나 기능이 없습니다.
            </div>
          ) : (
            filtered.map((cmd, idx) => {
              const Icon = cmd.icon;
              const isActive = idx === selectedIndex;
              return (
                <button
                  key={cmd.id}
                  type="button"
                  onMouseEnter={() => setSelectedIndex(idx)}
                  onClick={() => {
                    cmd.action();
                    onClose();
                  }}
                  className={`w-full flex items-center justify-between gap-3 px-3 py-2.5 rounded-xl text-left transition-all ${
                    isActive
                      ? 'bg-blue-600 text-white shadow-sm'
                      : 'text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      className={`p-2 rounded-lg shrink-0 ${
                        isActive ? 'bg-white/20 text-white' : 'bg-slate-100 text-slate-600'
                      }`}
                    >
                      <Icon className="w-4 h-4" />
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className={`text-xs font-extrabold truncate ${isActive ? 'text-white' : 'text-slate-900'}`}>
                          {cmd.label}
                        </span>
                        <span
                          className={`text-[9px] px-1.5 py-0.5 rounded font-bold shrink-0 ${
                            isActive
                              ? 'bg-white/20 text-white'
                              : cmd.category === '빠른 실행'
                              ? 'bg-amber-100 text-amber-800'
                              : 'bg-slate-100 text-slate-500'
                          }`}
                        >
                          {cmd.category}
                        </span>
                      </div>
                      <p className={`text-[11px] truncate mt-0.5 ${isActive ? 'text-blue-100' : 'text-slate-500'}`}>
                        {cmd.description}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    {cmd.shortcut && (
                      <kbd
                        className={`text-[10px] px-1.5 py-0.5 rounded font-mono font-bold ${
                          isActive ? 'bg-white/20 text-white' : 'bg-slate-100 text-slate-500 border border-slate-200'
                        }`}
                      >
                        {cmd.shortcut}
                      </kbd>
                    )}
                    {isActive && <CornerDownLeft className="w-3.5 h-3.5 text-white/90" />}
                  </div>
                </button>
              );
            })
          )}
        </div>

        {/* Footer hints */}
        <div className="px-4 py-2.5 bg-slate-50 border-t border-slate-100 flex items-center justify-between text-[10px] text-slate-500 font-semibold">
          <div className="flex items-center gap-3">
            <span>↑↓ 이동</span>
            <span>Enter 실행</span>
            <span>Esc 닫기</span>
          </div>
          <span className="text-slate-400">어디서나 Ctrl + K</span>
        </div>
      </div>
    </div>
  );
};
