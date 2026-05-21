/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { 
  ChevronDown, 
  ChevronRight, 
  LayoutDashboard, 
  Map, 
  Users, 
  Settings, 
  Network, 
  Cpu, 
  Database, 
  CreditCard, 
  Laptop, 
  BellRing, 
  LineChart, 
  UserCircle,
  Menu,
  AlignLeft,
  Globe,
  Layers
} from 'lucide-react';
import { SIDEBAR_MENU_ITEMS } from '../data';
import { MenuItem } from '../types';

interface SidebarProps {
  activeKey: string;
  onSelectKey: (key: string) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ activeKey, onSelectKey }) => {
  const [collapsed, setCollapsed] = useState(false);
  const [expandedKeys, setExpandedKeys] = useState<Record<string, boolean>>({
    'global_services_left': true
  });

  const toggleExpand = (key: string) => {
    setExpandedKeys(prev => ({
      ...prev,
      [key]: !prev[key]
    }));
  };

  const getIcon = (iconName?: string) => {
    switch (iconName) {
      case 'Globe': return <Globe className="w-[15px] h-[15px]" />;
      case 'Layers': return <Layers className="w-[15px] h-[15px]" />;
      case 'LayoutDashboard': return <LayoutDashboard className="w-[15px] h-[15px]" />;
      case 'Fence': return <Map className="w-[15px] h-[15px]" />;
      case 'Users': return <Users className="w-[15px] h-[15px]" />;
      case 'Settings': return <Settings className="w-[15px] h-[15px]" />;
      case 'GitPullRequest': return <Network className="w-[15px] h-[15px]" />;
      case 'Cpu': return <Cpu className="w-[15px] h-[15px]" />;
      case 'Database': return <Database className="w-[15px] h-[15px]" />;
      case 'CreditCard': return <CreditCard className="w-[15px] h-[15px]" />;
      case 'Laptop': return <Laptop className="w-[15px] h-[15px]" />;
      case 'BellRing': return <BellRing className="w-[15px] h-[15px]" />;
      case 'LineChart': return <LineChart className="w-[15px] h-[15px]" />;
      case 'UserCircle': return <UserCircle className="w-[15px] h-[15px]" />;
      default: return <Settings className="w-[15px] h-[15px]" />;
    }
  };

  return (
    <aside 
      className={`bg-[#18181c] text-gray-300 flex flex-col transition-all duration-300 border-r border-[#2d2d35]/30 shrink-0 select-none ${
        collapsed ? 'w-[56px]' : 'w-[210px]'
      }`}
    >
      {/* Sidebar Header Title - "网站导航" */}
      <div className="h-[43px] border-b border-[#2d2d35]/50 flex items-center justify-between px-3.5 text-[13px] font-semibold text-gray-200">
        {!collapsed && (
          <div className="flex items-center space-x-2">
            <AlignLeft className="w-4 h-4 text-[#0052d9]" />
            <span>网站导航</span>
          </div>
        )}
        <button 
          onClick={() => setCollapsed(!collapsed)}
          className={`hover:bg-[#2d2d35] p-1 rounded transition-colors duration-150 cursor-pointer ${collapsed ? 'mx-auto' : ''}`}
          title={collapsed ? "展开导航" : "收起导航"}
        >
          <Menu className="w-4 h-4 text-gray-400" />
        </button>
      </div>

      {/* Sidebar Menu Item List */}
      <div className="flex-1 overflow-y-auto scrollbar-thin scrollbar-thumb-neutral-800 scrollbar-track-transparent">
        <ul className="py-2 space-y-0.5">
          {SIDEBAR_MENU_ITEMS.map((item) => {
            const hasChildren = !!item.children && item.children.length > 0;
            const isExpanded = expandedKeys[item.key];
            const isGroupActive = hasChildren && item.children?.some(c => c.key === activeKey);
            const isSingleActive = !hasChildren && item.key === activeKey;

            return (
              <li key={item.key} className="relative">
                {/* Parent Row */}
                <div
                  onClick={() => {
                    if (hasChildren) {
                      toggleExpand(item.key);
                    } else {
                      onSelectKey(item.key);
                    }
                  }}
                  className={`group flex items-center justify-between py-2.5 text-[12px] cursor-pointer transition-all duration-150 rounded-none border-l-[3px] ${
                    isSingleActive
                      ? 'bg-[#2f2f2f] text-[#007aff] font-semibold border-[#007aff]'
                      : 'border-transparent hover:bg-[#222229] text-gray-300 hover:text-[#007aff]'
                  }`}
                  style={{ paddingLeft: '11px', paddingRight: '14px' }}
                >
                  <div className="flex items-center space-x-2.5">
                    <span className={`transition-colors duration-150 ${isSingleActive || isGroupActive ? 'text-[#007aff]' : 'text-gray-400 group-hover:text-[#007aff]'}`}>
                      {getIcon(item.icon)}
                    </span>
                    {!collapsed && <span>{item.name}</span>}
                  </div>
                  
                  {!collapsed && hasChildren && (
                    <span className={`transition-colors duration-150 ${isGroupActive ? 'text-[#007aff]' : 'text-gray-500 group-hover:text-[#007aff]'}`}>
                      {isExpanded ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronRight className="w-3.5 h-3.5" />}
                    </span>
                  )}
                </div>

                {/* Submenu Children */}
                {hasChildren && isExpanded && !collapsed && (
                  <ul className="bg-[#111114] py-1 border-b border-[#2d2d35]/20">
                    {item.children?.map((child) => {
                      const isChildActive = child.key === activeKey;
                      const hasBadge = !!child.badge;
                      
                      return (
                        <li key={child.key}>
                          <div
                            onClick={() => onSelectKey(child.key)}
                            className={`group flex items-center justify-between py-2 pr-4 text-[12px] cursor-pointer transition-all duration-150 border-l-[3px] ${
                              isChildActive
                                ? 'bg-[#2f2f2f] font-semibold text-[#007aff] border-[#007aff] pl-[39px]'
                                : 'border-transparent text-gray-400 hover:text-[#007aff] hover:bg-[#1a1a20] pl-[42px]'
                            }`}
                          >
                            <span>{child.name}</span>
                            
                            {hasBadge && (
                              <span className="bg-red-500 text-white text-[9px] px-1 rounded-sm leading-tight scale-90 font-bold animate-pulse">
                                {child.badge}
                              </span>
                            )}
                          </div>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </li>
            );
          })}
        </ul>
      </div>
    </aside>
  );
};
