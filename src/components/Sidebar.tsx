import React from 'react';
import {
  LayoutDashboard,
  Bot,
  Video,
  Sparkles,
  FolderOpen,
  Share2,
  HelpCircle,
  Film,
  Zap,
  Calendar,
  PanelLeftClose,
  PanelLeftOpen,
} from 'lucide-react';

export type NavTab =
  | 'dashboard'
  | 'create'
  | 'video-to-shorts'
  | 'autopilot'
  | 'ai-settings'
  | 'projects'
  | 'templates'
  | 'publish'
  | 'help';

interface SidebarProps {
  currentTab: NavTab;
  onSelectTab: (tab: NavTab) => void;
  projectCount: number;
  isCollapsed?: boolean;
  onToggleCollapse?: () => void;
  onOpenUpdate?: () => void;
  onOpenCalendarModal?: () => void;
  hasUpdate?: boolean;
  latestVersion?: string;
  currentVersion?: string;
}

interface MenuItem {
  id: NavTab;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  badge?: string | number;
  shortcut?: string;
}

export const Sidebar: React.FC<SidebarProps> = ({
  currentTab,
  onSelectTab,
  projectCount,
  isCollapsed = false,
  onToggleCollapse,
  onOpenUpdate,
  onOpenCalendarModal,
  hasUpdate,
  latestVersion,
  currentVersion,
}) => {
  const sections: { title: string; items: MenuItem[] }[] = [
    {
      title: '스튜디오',
      items: [
        { id: 'dashboard', label: '대시보드', icon: LayoutDashboard, shortcut: 'Alt+1' },
        { id: 'create', label: '쇼츠 자동 제작', icon: Video, shortcut: 'Alt+2' },
        { id: 'video-to-shorts', label: '영상 분석 쇼츠', icon: Film, badge: 'NEW', shortcut: 'Alt+3' },
      ],
    },
    {
      title: '자동화 · 발행',
      items: [
        { id: 'autopilot', label: '예약 발행 (Auto-Pilot)', icon: Zap, badge: '무인', shortcut: 'Alt+4' },
        { id: 'publish', label: '발행 및 SNS 연동', icon: Share2, badge: '4대 SNS' },
      ],
    },
    {
      title: '관리 · 설정',
      items: [
        {
          id: 'projects',
          label: '작성글/영상 관리',
          icon: FolderOpen,
          badge: projectCount > 0 ? projectCount : undefined,
          shortcut: 'Alt+5',
        },
        { id: 'templates', label: '템플릿/보이스', icon: Sparkles },
        { id: 'ai-settings', label: 'AI 및 엔진 설정', icon: Bot, shortcut: 'Alt+6' },
        { id: 'help', label: '도움말 및 가이드', icon: HelpCircle },
      ],
    },
  ];

  const displayVersion = currentVersion || (typeof __APP_VERSION__ !== 'undefined' ? __APP_VERSION__ : '1.4.16');

  return (
    <aside
      className={`${
        isCollapsed ? 'w-[74px]' : 'w-64'
      } bg-[#0f172a] border-r border-slate-800 flex flex-col justify-between shrink-0 select-none h-screen text-slate-300 transition-[width] duration-200`}
    >
      {/* Top Header Logo */}
      <div className="flex flex-col min-h-0 flex-1 overflow-hidden">
        <div
          className={`h-16 border-b border-slate-800/80 bg-[#0b1120] flex items-center shrink-0 ${
            isCollapsed ? 'justify-center px-2' : 'justify-between px-4'
          }`}
        >
          <button
            type="button"
            onClick={() => onSelectTab('dashboard')}
            className="flex items-center gap-2.5 min-w-0 text-left"
            title="K-Shorts Studio 대시보드로 이동"
          >
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-blue-600 to-indigo-500 flex items-center justify-center shadow-lg shadow-blue-500/20 text-white font-black text-base shrink-0">
              <Film className="w-5 h-5" />
            </div>
            {!isCollapsed && (
              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <span className="font-bold text-sm text-white tracking-tight truncate">K-Shorts Studio</span>
                  <span className="text-[10px] px-1.5 py-0.5 rounded bg-blue-500/20 text-blue-300 border border-blue-400/30 font-mono font-bold shrink-0">
                    v{displayVersion}
                  </span>
                </div>
                <span className="text-[10px] text-slate-400 font-medium tracking-wider uppercase block">
                  CONTENT STUDIO
                </span>
              </div>
            )}
          </button>

          {!isCollapsed && onToggleCollapse && (
            <button
              type="button"
              onClick={onToggleCollapse}
              className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors shrink-0"
              title="사이드바 접기"
            >
              <PanelLeftClose className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Expand button when collapsed */}
        {isCollapsed && onToggleCollapse && (
          <div className="px-2 pt-2.5 flex justify-center">
            <button
              type="button"
              onClick={onToggleCollapse}
              className="w-10 h-9 rounded-xl flex items-center justify-center text-slate-400 hover:text-white hover:bg-slate-800 border border-slate-800 transition-colors"
              title="사이드바 펼치기"
            >
              <PanelLeftOpen className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Grouped Navigation Menu Links */}
        <nav className={`flex-1 overflow-y-auto scrollbar-none py-3 ${isCollapsed ? 'px-2 space-y-3' : 'px-3 space-y-4'}`}>
          {sections.map((section) => (
            <div key={section.title} className="space-y-1">
              {!isCollapsed && (
                <div className="px-3 pb-1 text-[10px] font-bold uppercase tracking-wider text-slate-500">
                  {section.title}
                </div>
              )}
              {section.items.map((item) => {
                const Icon = item.icon;
                const isActive = currentTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onSelectTab(item.id)}
                    title={isCollapsed ? `${item.label}${item.shortcut ? ` (${item.shortcut})` : ''}` : item.shortcut}
                    className={`w-full flex items-center rounded-xl text-xs font-semibold transition-all group relative ${
                      isCollapsed ? 'justify-center p-2.5' : 'justify-between px-3 py-2.5'
                    } ${
                      isActive
                        ? 'bg-blue-600 text-white shadow-md shadow-blue-900/40 font-bold'
                        : 'text-slate-400 hover:text-slate-100 hover:bg-slate-800/70'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <Icon
                        className={`w-4 h-4 shrink-0 transition-colors ${
                          isActive ? 'text-white' : 'text-slate-400 group-hover:text-slate-200'
                        }`}
                      />
                      {!isCollapsed && <span className="truncate">{item.label}</span>}
                    </div>
                    {!isCollapsed && item.badge !== undefined && (
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded-full shrink-0 ${
                          isActive
                            ? 'bg-white/20 text-white'
                            : 'bg-slate-800 text-slate-300 border border-slate-700'
                        }`}
                      >
                        {item.badge}
                      </span>
                    )}
                    {isCollapsed && item.badge !== undefined && typeof item.badge === 'number' && (
                      <span className="absolute -top-1 -right-1 min-w-[16px] h-4 px-1 rounded-full bg-blue-500 text-white text-[9px] font-black flex items-center justify-center">
                        {item.badge > 99 ? '99+' : item.badge}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          ))}

          {onOpenCalendarModal && (
            <div className="pt-1">
              <button
                type="button"
                onClick={onOpenCalendarModal}
                title="쇼츠 발행 캘린더 열기"
                className={`w-full flex items-center rounded-xl bg-gradient-to-r from-amber-500/15 to-yellow-500/15 hover:from-amber-500/25 hover:to-yellow-500/25 text-amber-300 border border-amber-500/30 font-bold text-xs shadow-xs transition-all active:scale-[0.98] ${
                  isCollapsed ? 'justify-center p-2.5' : 'justify-between px-3 py-2.5'
                }`}
              >
                <div className="flex items-center gap-2">
                  <Calendar className="w-4 h-4 text-amber-400 shrink-0" />
                  {!isCollapsed && <span>쇼츠 발행 캘린더</span>}
                </div>
                {!isCollapsed && (
                  <span className="text-[9px] px-1.5 py-0.5 rounded-full bg-amber-400 text-slate-950 font-black">
                    NEW
                  </span>
                )}
              </button>
            </div>
          )}
        </nav>
      </div>

      {/* Bottom Status & Actions */}
      <div className={`border-t border-slate-800/80 space-y-2 bg-[#0b1120] shrink-0 ${isCollapsed ? 'p-2' : 'p-3'}`}>
        {!isCollapsed && (
          <div className="bg-slate-800/40 rounded-xl p-2.5 border border-slate-700/50 text-[11px] text-slate-400 space-y-1">
            <div className="flex items-center justify-between font-medium text-slate-300">
              <span>엔진 상태</span>
              <span className="text-emerald-400 font-bold flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                정상 가동
              </span>
            </div>
            <div className="text-[10px] text-slate-500">FFmpeg 9:16 + Neural TTS</div>
          </div>
        )}

        {/* Update & Sync Button */}
        {onOpenUpdate &&
          (() => {
            const isRealUpdate = Boolean(
              hasUpdate &&
                latestVersion &&
                displayVersion &&
                latestVersion.replace(/^v/, '').trim() !== displayVersion.replace(/^v/, '').trim()
            );
            return (
              <button
                type="button"
                onClick={onOpenUpdate}
                title={isRealUpdate ? `새 버전 업데이트 (v${latestVersion})` : `최신 버전 사용 중 (v${displayVersion})`}
                className={`w-full flex items-center rounded-xl text-xs font-bold transition-all shadow-sm group ${
                  isCollapsed ? 'justify-center p-2.5' : 'justify-between px-3 py-2'
                } ${
                  isRealUpdate
                    ? 'text-white bg-blue-600 hover:bg-blue-500 border border-blue-400/50 shadow-md shadow-blue-500/20 animate-pulse'
                    : 'text-slate-400 hover:text-white bg-slate-800/40 hover:bg-slate-800 border border-slate-700/50 hover:border-slate-600'
                }`}
              >
                <div className="flex items-center gap-2">
                  <Zap
                    className={`w-3.5 h-3.5 shrink-0 ${
                      isRealUpdate ? 'text-yellow-300' : 'text-slate-400 group-hover:text-blue-400'
                    }`}
                  />
                  {!isCollapsed && <span>{isRealUpdate ? '새 버전 업데이트' : '최신 버전'}</span>}
                </div>
                {!isCollapsed && (
                  <span
                    className={`text-[10px] px-1.5 py-0.5 rounded font-mono font-bold ${
                      isRealUpdate ? 'bg-yellow-400 text-slate-900' : 'bg-slate-700/60 text-slate-300'
                    }`}
                  >
                    {isRealUpdate ? `v${latestVersion || 'NEW'}` : `v${displayVersion}`}
                  </span>
                )}
              </button>
            );
          })()}
      </div>
    </aside>
  );
};
