/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Bell, ClipboardList, Download, Settings, User, ChevronDown } from 'lucide-react';
import { TOP_NAV_ITEMS } from '../data';

interface HeaderProps {
  activeTopKey: string;
  onTopKeyChange: (key: string) => void;
  userEmail?: string;
}

export const Header: React.FC<HeaderProps> = ({
  activeTopKey,
  onTopKeyChange,
  userEmail = 'a7h99l@gmail.com'
}) => {
  return (
    <header className="h-[50px] bg-[#0052d9] text-white flex items-center justify-between px-4 select-none shadow-md shrink-0 z-20">
      {/* Left logo & Brand name */}
      <div className="flex items-center space-x-3 shrink-0">
        <div className="flex items-center space-x-1">
          {/* Custom China Mobile White SVG Logo mimicking the 3 loops */}
          <svg
            className="w-8 h-8 text-white animate-pulse"
            viewBox="0 0 120 120"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            {/* Outer Blue Glow Ring / Circle mimicking the globe lines */}
            <path
              d="M 60 10 A 50 50 0 0 1 110 60 A 50 50 0 0 1 60 110 A 50 50 0 0 1 10 60 A 50 50 0 0 1 60 10"
              stroke="white"
              strokeWidth="6"
              strokeDasharray="4 4"
              className="opacity-70"
            />
            {/* Top wave swoop */}
            <path
              d="M 25 50 Q 60 30, 95 50 Q 80 80, 60 80 Q 40 80, 25 50 Z"
              fill="white"
              className="opacity-90"
            />
            {/* Bottom wave swoop */}
            <path
              d="M 25 65 Q 60 85, 95 65 Q 80 95, 60 95 Q 40 95, 25 65 Z"
              fill="white"
            />
            {/* Center Connective Dot */}
            <circle cx="60" cy="50" r="10" fill="#0052d9" />
            <circle cx="60" cy="50" r="4" fill="white" />
          </svg>
          <div className="flex flex-col tracking-tight text-left leading-none">
            <span className="font-bold text-[13px] tracking-wide text-white">中国移动</span>
            <span className="text-[7px] font-semibold text-white/85 scale-90 origin-left mt-0.5">China Mobile</span>
          </div>
        </div>

        {/* Separator Line */}
        <div className="h-4 w-[1px] bg-white/35" />

        {/* Platform Title */}
        <h1 className="text-sm md:text-base font-bold tracking-wider text-white">
          全网通物联网连接管理平台
        </h1>
      </div>

      {/* Center Tabs Navigation */}
      <nav className="hidden lg:flex items-center h-full mx-6 overflow-x-auto scrollbar-none">
        {(TOP_NAV_ITEMS as any[]).map((item) => {
          const isActive = item.key === activeTopKey;
          return (
            <button
              key={item.key}
              onClick={() => onTopKeyChange(item.key)}
              className={`h-full px-3 text-[13px] whitespace-nowrap transition-colors duration-200 relative flex items-center justify-center cursor-pointer ${
                isActive 
                  ? 'bg-[#0047bf] text-white font-medium' 
                  : 'text-white/80 hover:text-white hover:bg-white/5'
              }`}
            >
              {item.name}
              {item.dropdown && <ChevronDown className="w-3.5 h-3.5 ml-1 opacity-70" />}
              {isActive && (
                <div className="absolute bottom-0 left-0 right-0 h-[3px] bg-blue-300" />
              )}
            </button>
          );
        })}
      </nav>

      {/* Right User Utilities */}
      <div className="flex items-center space-x-3.5">
        <button className="p-1 px-1.5 rounded-md hover:bg-white/10 text-white/90 hover:text-white transition-all relative group" title="消息通知">
          <Bell className="w-[17px] h-[17px]" />
          <span className="absolute top-1 right-1 w-2 h-2 bg-red-400 rounded-full ring-2 ring-[#0052d9]" />
        </button>

        <button className="p-1 rounded-md hover:bg-white/10 text-white/90 hover:text-white transition-all" title="待办列表">
          <ClipboardList className="w-[17px] h-[17px]" />
        </button>

        <button className="p-1 rounded-md hover:bg-white/10 text-white/90 hover:text-white transition-all" title="下载中心">
          <Download className="w-[17px] h-[17px]" />
        </button>

        <button className="p-1 rounded-md hover:bg-white/10 text-white/90 hover:text-white transition-all" title="系统设置">
          <Settings className="w-[17px] h-[17px]" />
        </button>

        {/* User profile section */}
        <div className="flex items-center space-x-1 pl-2 border-l border-white/20 select-none cursor-pointer hover:opacity-90 group h-[50px]">
          <div className="w-6 h-6 rounded-full bg-white/20 flex items-center justify-center text-white text-xs font-semibold overflow-hidden">
            <User className="w-[14px] h-[14px]" />
          </div>
          <div className="flex items-center space-x-1 max-w-[85px]">
            <span className="text-[12px] font-medium text-white/95 truncate" title={userEmail}>
              超级管理员
            </span>
            <ChevronDown className="w-3.5 h-3.5 opacity-70 group-hover:translate-y-0.5 transition-transform duration-150" />
          </div>
        </div>
      </div>
    </header>
  );
};
