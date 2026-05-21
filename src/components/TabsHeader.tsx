/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useRef } from 'react';
import { X, ChevronLeft, ChevronRight } from 'lucide-react';
import { TabItem } from '../types';

interface TabsHeaderProps {
  tabs: TabItem[];
  activeTabKey: string;
  onSelectTab: (key: string) => void;
  onCloseTab: (key: string) => void;
}

export const TabsHeader: React.FC<TabsHeaderProps> = ({
  tabs,
  activeTabKey,
  onSelectTab,
  onCloseTab
}) => {
  const containerRef = useRef<HTMLDivElement>(null);

  const scrollLeft = () => {
    if (containerRef.current) {
      containerRef.current.scrollBy({ left: -200, behavior: 'smooth' });
    }
  };

  const scrollRight = () => {
    if (containerRef.current) {
      containerRef.current.scrollBy({ left: 200, behavior: 'smooth' });
    }
  };

  return (
    <div className="h-[34px] bg-white border-b border-gray-200 flex items-center px-2 shadow-sm select-none shrink-0 z-10 w-full relative">
      {/* Scroll Left Button if needed */}
      <button 
        onClick={scrollLeft}
        className="h-full px-1.5 hover:bg-gray-100 border-r border-gray-100 flex items-center justify-center text-gray-400 hover:text-gray-600 transition-colors cursor-pointer"
        title="左移"
      >
        <ChevronLeft className="w-3.5 h-3.5" />
      </button>

      {/* Tabs Container */}
      <div 
        ref={containerRef}
        className="flex-1 flex gap-1 items-center h-full overflow-x-auto scrollbar-none pl-1 pr-1"
        style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
      >
        {tabs.map((tab) => {
          const isActive = tab.key === activeTabKey;
          return (
            <div
              key={tab.key}
              onClick={() => onSelectTab(tab.key)}
              className={`h-[26px] px-3.5 rounded-sm relative flex items-center space-x-1.5 border cursor-pointer text-[12px] whitespace-nowrap transition-all duration-150 group ${
                isActive
                  ? 'bg-neutral-50 text-[#0052d9] border-[#0052d9]/40 font-medium'
                  : 'bg-[#fafafa]/80 hover:bg-[#fafafa] text-gray-500 hover:text-gray-700 border-gray-200 hover:border-gray-300'
              }`}
            >
              <span className="leading-none">{tab.name}</span>
              
              {/* Closable button */}
              {tab.closable && (
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    onCloseTab(tab.key);
                  }}
                  className="rounded-full p-0.5 text-gray-400 hover:text-red-500 hover:bg-gray-100 transition-all cursor-pointer opacity-70 hover:opacity-100"
                >
                  <X className="w-2.5 h-2.5" />
                </button>
              )}

              {/* Bottom blue bar for active tab indicator */}
              {isActive && (
                <div className="absolute top-0 left-0 right-0 h-[2px] bg-[#0052d9]" />
              )}
            </div>
          );
        })}
      </div>

      {/* Scroll Right Button */}
      <button 
        onClick={scrollRight}
        className="h-full px-1.5 hover:bg-gray-100 border-l border-gray-100 flex items-center justify-center text-gray-400 hover:text-gray-600 transition-colors cursor-pointer"
        title="右移"
      >
        <ChevronRight className="w-3.5 h-3.5" />
      </button>

      {/* Extreme Right spacer block for layout balance */}
      <div className="h-full border-l border-gray-100 w-12 bg-white flex items-center justify-center">
        <span className="text-[10px] text-gray-400 hover:text-gray-600 cursor-pointer" title="分类字典" style={{ writingMode: 'horizontal-tb' }}>
          分类字典
        </span>
      </div>
    </div>
  );
};
