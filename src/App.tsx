/**
 * @license
 * SPDX-License-Identifier: Apache-2.5
 */

import React, { useState, useMemo } from 'react';
import { 
  Search, 
  Plus, 
  Edit, 
  Trash2, 
  ChevronDown, 
  ChevronRight, 
  RotateCcw, 
  Settings, 
  AlertCircle,
  FileText,
  BadgeAlert,
  Download,
  Eye,
  PlusCircle,
  CheckCircle,
  MoreHorizontal,
  Globe,
  Layers,
  Upload
} from 'lucide-react';
import { Header } from './components/Header';
import { Sidebar } from './components/Sidebar';
import { TabsHeader } from './components/TabsHeader';
import { Watermark } from './components/Watermark';
import { DictModal } from './components/DictModal';
import { DeleteConfirmModal } from './components/DeleteConfirmModal';
import { SIMImportModal } from './components/SIMImportModal';
import { 
  INITIAL_SIMS, 
  INITIAL_POOLS, 
  INITIAL_SMS, 
  INITIAL_B2B2C, 
  INITIAL_TABS 
} from './data';
import { DictItem, TabItem } from './types';

export default function App() {
  // Navigation & Tabs State
  const [activeTopKey, setActiveTopKey] = useState('system_management');
  const [activeSideKey, setActiveSideKey] = useState('global_sim_mgmt');
  const [tabs, setTabs] = useState<TabItem[]>(INITIAL_TABS);
  const [activeTabKey, setActiveTabKey] = useState('global_sim_mgmt');

  // Business Domain State Lists
  const [simsData, setSimsData] = useState<DictItem[]>(INITIAL_SIMS);
  const [poolsData, setPoolsData] = useState<DictItem[]>(INITIAL_POOLS);
  const [smsData, setSmsData] = useState<DictItem[]>(INITIAL_SMS);
  const [b2b2cData, setB2b2cData] = useState<DictItem[]>(INITIAL_B2B2C);

  // Dynamic getter for active dataset based on activeTabKey
  const activeDataList = useMemo(() => {
    switch (activeTabKey) {
      case 'global_pool_mgmt': return poolsData;
      case 'global_sms_ctrl': return smsData;
      case 'b2b2c_operations': return b2b2cData;
      case 'global_sim_mgmt':
      default:
        return simsData;
    }
  }, [activeTabKey, simsData, poolsData, smsData, b2b2cData]);

  // Dynamic setter for active dataset
  const setActiveDataList = (updater: DictItem[] | ((prev: DictItem[]) => DictItem[])) => {
    const resolveNewVal = (prev: DictItem[]) => {
      if (typeof updater === 'function') {
        return updater(prev);
      }
      return updater;
    };

    switch (activeTabKey) {
      case 'global_pool_mgmt':
        setPoolsData(prev => resolveNewVal(prev));
        break;
      case 'global_sms_ctrl':
        setSmsData(prev => resolveNewVal(prev));
        break;
      case 'b2b2c_operations':
        setB2b2cData(prev => resolveNewVal(prev));
        break;
      case 'global_sim_mgmt':
      default:
        setSimsData(prev => resolveNewVal(prev));
        break;
    }
  };

  // Dynamic table headers configured beautifully
  const tableHeaders = useMemo(() => {
    switch (activeTabKey) {
      case 'global_pool_mgmt':
        return {
          col1: '全球流量池名称',
          col2: '归属专网编码',
          col3: '流量池池态',
          col4: '已用比率 (%)',
          col5: '警戒描述'
        };
      case 'global_sms_ctrl':
        return {
          col1: '短信分发信道',
          col2: '通道网关编码',
          col3: '网络状态',
          col4: '通道限额 (条/日)',
          col5: '资费描述'
        };
      case 'b2b2c_operations':
        return {
          col1: 'B2B2C 合作企业',
          col2: '运营后台专网代码',
          col3: '签约服务状态',
          col4: '分成权重 (%)',
          col5: '平台备注信息'
        };
      case 'global_sim_mgmt':
      default:
        return {
          col1: 'SIM卡卡号 / ICCID',
          col2: 'MSISDN号',
          col3: '服务状态',
          col4: '包含流量 (GB)',
          col5: '绑定套餐 / 备注'
        };
    }
  }, [activeTabKey]);
  
  // Search & Filter State
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('全部');
  const [appliedSearch, setAppliedSearch] = useState('');
  const [appliedStatus, setAppliedStatus] = useState<string>('全部');

  // Interactive UI States
  const [expandedRows, setExpandedRows] = useState<Record<string, boolean>>({
    'sim-1': true,
    'pool-1': true
  });
  const [hoveredRowId, setHoveredRowId] = useState<string | null>(null);
  const [activeMoreDropdown, setActiveMoreDropdown] = useState<string | null>(null);

  // Modals States
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isImportModalOpen, setIsImportModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<DictItem | null>(null);
  
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [itemToDelete, setItemToDelete] = useState<DictItem | null>(null);

  // Toast Notification System
  const [toasts, setToasts] = useState<{ id: string; message: string; type: 'success' | 'info' | 'error' }[]>([]);

  const addToast = (message: string, type: 'success' | 'info' | 'error' = 'success') => {
    const id = Date.now().toString();
    setToasts(prev => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id));
    }, 3000);
  };

  // Toggle tree row expansion
  const toggleRowExpand = (id: string) => {
    setExpandedRows(prev => ({
      ...prev,
      [id]: !prev[id]
    }));
  };

  // Menu click handler
  const handleSelectSideKey = (key: string) => {
    setActiveSideKey(key);
    
    // Dynamically open a tab if clicked
    const nameMap: Record<string, string> = {
      'global_sim_mgmt': 'SIM卡管理',
      'global_pool_mgmt': '流量池管理',
      'global_sms_ctrl': '短信控制',
      'global_reports': '全球服务报表',
      'b2b2c_operations': 'B2B2C流量运营后台'
    };

    if (nameMap[key]) {
      const tabName = nameMap[key];
      const existingTab = tabs.find(t => t.key === key);
      if (!existingTab) {
        setTabs(prev => [...prev, { name: tabName, key, closable: key !== 'global_sim_mgmt' }]);
      }
      setActiveTabKey(key);
    } else {
      addToast(`进入模块: ${key}`, 'info');
    }
  };

  // Tab interaction handlers
  const handleSelectTab = (key: string) => {
    setActiveTabKey(key);
    // Sync sidebar selection if possible
    const sideKeys = ['global_sim_mgmt', 'global_pool_mgmt', 'global_sms_ctrl', 'global_reports', 'b2b2c_operations'];
    if (sideKeys.includes(key)) {
      setActiveSideKey(key);
    }
  };

  const handleCloseTab = (key: string) => {
    const closedIndex = tabs.findIndex(t => t.key === key);
    const newTabs = tabs.filter(t => t.key !== key);
    setTabs(newTabs);

    if (activeTabKey === key && newTabs.length > 0) {
      // Focus near tab
      const nextActiveTab = newTabs[Math.max(0, closedIndex - 1)];
      setActiveTabKey(nextActiveTab.key);
      setActiveSideKey(nextActiveTab.key);
    }
  };

  // Search execution
  const handleQuery = () => {
    setAppliedSearch(searchQuery);
    setAppliedStatus(statusFilter);
    addToast('查询完成，过滤列表中', 'success');
  };

  // Reset filters
  const handleReset = () => {
    setSearchQuery('');
    setStatusFilter('全部');
    setAppliedSearch('');
    setAppliedStatus('全部');
    addToast('重置搜索条件', 'info');
  };

  // Add or Edit save item handler
  const handleSaveItem = (formData: Omit<DictItem, 'children'>) => {
    if (editingItem) {
      // EDIT MODE
      const updateTree = (items: DictItem[]): DictItem[] => {
        return items.map(item => {
          if (item.id === formData.id) {
            return { 
              ...item,
              ...formData
            };
          }
          if (item.children && item.children.length > 0) {
            return {
              ...item,
              children: updateTree(item.children)
            };
          }
          return item;
        });
      };
      setActiveDataList(prev => updateTree(prev));
      addToast('修改保存成功', 'success');
    } else {
      // NEW MODE
      const newItem: DictItem = {
        ...formData,
        children: []
      };

      if (formData.parentId) {
        // Append as a child node
        const appendChild = (items: DictItem[]): DictItem[] => {
          return items.map(item => {
            if (item.id === formData.parentId) {
              return {
                ...item,
                children: [...(item.children || []), newItem]
              };
            }
            if (item.children && item.children.length > 0) {
              return {
                ...item,
                children: appendChild(item.children)
              };
            }
            return item;
          });
        };
        setActiveDataList(prev => appendChild(prev));
        // Expand the parent so we see the new node immediately!
        setExpandedRows(prev => ({
          ...prev,
          [formData.parentId!]: true
        }));
        addToast(`已添加子级别项目`, 'success');
      } else {
        // Append to root level
        setActiveDataList(prev => [...prev, newItem]);
        addToast('新增项成功', 'success');
      }
    }
  };

  // Handle imported SIM card array
  const handleImportSims = (importedList: Omit<DictItem, 'children'>[]) => {
    const newSimItems: DictItem[] = importedList.map(item => ({
      ...item,
      children: []
    }));
    setSimsData(prev => [...prev, ...newSimItems]);
    addToast(`成功批量导入 ${importedList.length} 条 SIM 卡记录!`, 'success');
  };

  // Delete execution
  const handleDeleteConfirm = () => {
    if (!itemToDelete) return;
    
    const deleteNode = (items: DictItem[]): DictItem[] => {
      return items
        .filter(item => item.id !== itemToDelete.id)
        .map(item => {
          if (item.children && item.children.length > 0) {
            return {
              ...item,
              children: deleteNode(item.children)
            };
          }
          return item;
        });
    };

    setActiveDataList(prev => deleteNode(prev));
    addToast(`已成功删除 [${itemToDelete.name}]`, 'success');
    setItemToDelete(null);
  };

  // Flat option array helper for select dropdown parent nodes
  const flatParentOptions = useMemo(() => {
    const list: { id: string; name: string }[] = [];
    const traverse = (items: DictItem[]) => {
      items.forEach(it => {
        list.push({ id: it.id, name: it.name });
      });
    };
    traverse(activeDataList);
    return list;
  }, [activeDataList]);

  // Filter dictionary node tree based on applied searchQuery and statusFilter
  const filteredDictTree = useMemo(() => {
    const query = appliedSearch.toLowerCase().trim();
    
    // Check if item or any of its descendants match query & status
    const filterNodes = (nodes: DictItem[]): DictItem[] => {
      return nodes
        .map(item => {
          let matchQuery = !query || 
            item.name.toLowerCase().includes(query) || 
            item.code.toLowerCase().includes(query) || 
            (item.remark && item.remark.toLowerCase().includes(query));

          // Enhance query matching if we are looking at SIM Cards specifically
          if (activeTabKey === 'global_sim_mgmt') {
            matchQuery = matchQuery ||
              (item.country && item.country.toLowerCase().includes(query)) ||
              (item.userId && item.userId.toLowerCase().includes(query)) ||
              (item.msisdn && item.msisdn.toLowerCase().includes(query)) ||
              (item.iccid && item.iccid.toLowerCase().includes(query)) ||
              (item.imsi && item.imsi.toLowerCase().includes(query)) ||
              (item.operator && item.operator.toLowerCase().includes(query)) ||
              (item.simStatus && item.simStatus.toLowerCase().includes(query));
          }

          const matchStatus = appliedStatus === '全部' || 
            (activeTabKey === 'global_sim_mgmt' 
              ? item.simStatus === appliedStatus 
              : item.status === appliedStatus);

          const hasChildren = item.children && item.children.length > 0;
          const filteredChildren = hasChildren ? filterNodes(item.children || []) : [];

          // Retain node if:
          // 1. It directly matches query & status
          // 2. OR it has any child nodes that matched
          if ((matchQuery && matchStatus) || filteredChildren.length > 0) {
            return {
              ...item,
              children: filteredChildren
            } as DictItem;
          }
          return null;
        })
        .filter((n): n is DictItem => n !== null);
    };

    return filterNodes(activeDataList);
  }, [activeDataList, appliedSearch, appliedStatus, activeTabKey]);

  // Aggregate item count
  const totalItemCount = useMemo(() => {
    let count = 0;
    const countNodes = (items: DictItem[]) => {
      items.forEach(it => {
        count++;
        if (it.children && it.children.length > 0) {
          countNodes(it.children);
        }
      });
    };
    countNodes(filteredDictTree);
    return count;
  }, [filteredDictTree]);

  return (
    <div className="h-screen w-screen flex flex-col bg-[#f0f2f5] overflow-hidden text-gray-700 font-sans relative antialiased">
      
      {/* 1. Header (China Mobile Top Nav) */}
      <Header 
        activeTopKey={activeTopKey} 
        onTopKeyChange={(key) => {
          setActiveTopKey(key);
          addToast(`切至顶部导航: ${key}`, 'info');
        }} 
      />

      <div className="flex-1 flex overflow-hidden w-full">
        
        {/* 2. Left Menu Bar */}
        <Sidebar activeKey={activeSideKey} onSelectKey={handleSelectSideKey} />

        {/* Real Workspace panel */}
        <main className="flex-1 flex flex-col overflow-hidden relative min-w-0 bg-[#f4f6fa]">
          
          {/* 3. Watermark Panel rendering obliquely underneath */}
          <Watermark />

          {/* 4. Tab pills bar */}
          <TabsHeader 
            tabs={tabs} 
            activeTabKey={activeTabKey} 
            onSelectTab={handleSelectTab} 
            onCloseTab={handleCloseTab} 
          />

          {/* 5. Main Category Dictionary Content */}
          <div className="flex-1 p-[14px] overflow-y-auto z-10">
            {activeTabKey === 'global_reports' ? (
              <div id="reports-workspace" className="space-y-[14px] pb-4">
                {/* 4 Cards Row */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  {/* Card 1 */}
                  <div className="bg-white p-4 rounded-sm border border-gray-200.5 shadow-sm flex items-center justify-between">
                    <div>
                      <span className="text-gray-400 text-[11.5px] font-medium block">全球接入网卡数</span>
                      <span className="text-2xl font-bold text-gray-800 mt-1 block">124,520 张</span>
                      <span className="text-emerald-500 text-[10.5px] font-medium flex items-center mt-1">
                        +14.2% 同比上月
                      </span>
                    </div>
                    <div className="p-3 bg-blue-50 text-[#0052d9] rounded-sm">
                      <Globe className="w-5 h-5 animate-pulse" />
                    </div>
                  </div>

                  {/* Card 2 */}
                  <div className="bg-white p-4 rounded-sm border border-gray-200.5 shadow-sm flex items-center justify-between">
                    <div>
                      <span className="text-gray-400 text-[11.5px] font-medium block">开通流量统计池</span>
                      <span className="text-2xl font-bold text-gray-800 mt-1 block">12 个</span>
                      <span className="text-emerald-500 text-[10.5px] font-medium flex items-center mt-1">
                        运行词态良好 (正常)
                      </span>
                    </div>
                    <div className="p-3 bg-indigo-50 text-indigo-600 rounded-sm">
                      <Layers className="w-5 h-5" />
                    </div>
                  </div>

                  {/* Card 3 */}
                  <div className="bg-white p-4 rounded-sm border border-gray-200.5 shadow-sm flex items-center justify-between">
                    <div>
                      <span className="text-gray-400 text-[11.5px] font-medium block">发送控制短信（本日）</span>
                      <span className="text-2xl font-bold text-gray-800 mt-1 block">28,452 条</span>
                      <span className="text-emerald-500 text-[10.5px] font-medium flex items-center mt-1">
                        下发到达率 99.8%
                      </span>
                    </div>
                    <div className="p-3 bg-emerald-50 text-emerald-600 rounded-sm">
                      <FileText className="w-5 h-5" />
                    </div>
                  </div>

                  {/* Card 4 */}
                  <div className="bg-white p-4 rounded-sm border border-gray-200.5 shadow-sm flex items-center justify-between">
                    <div>
                      <span className="text-gray-400 text-[11.5px] font-medium block">边缘算力节点控制</span>
                      <span className="text-2xl font-bold text-gray-800 mt-1 block">106 处</span>
                      <span className="text-gray-500 text-[10.5px] font-medium flex items-center mt-1">
                        平均链路时延 14ms
                      </span>
                    </div>
                    <div className="p-3 bg-amber-50 text-amber-600 rounded-sm">
                      <Settings className="w-5 h-5" />
                    </div>
                  </div>
                </div>

                {/* Analytical Charts Block */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                  {/* Line Chart card Mockup */}
                  <div className="bg-white p-4 border border-gray-200.5 shadow-sm lg:col-span-2 space-y-3">
                    <div className="flex items-center justify-between border-b border-gray-100 pb-2">
                      <span className="text-[13px] font-bold text-gray-800">全球漫游流量消耗走势 (GB)</span>
                      <span className="text-xs text-gray-400">最近7天数据统计</span>
                    </div>
                    <div className="h-64 flex flex-col justify-between pt-2">
                      <div className="flex-1 flex items-end justify-between px-4 pb-4">
                        {[450, 620, 580, 890, 720, 950, 1120].map((val, idx) => {
                          const percent = (val / 1200) * 100;
                          return (
                            <div key={idx} className="w-12 flex flex-col items-center space-y-2 group">
                              <span className="text-[10px] text-gray-400 opacity-0 group-hover:opacity-100 transition-opacity bg-neutral-800 text-white px-1.5 py-0.5 rounded-sm mb-1 scale-90">{val}G</span>
                              <div className="w-6 bg-[#0052d9] rounded-t-sm hover:bg-[#0047bf] transition-all relative" style={{ height: `${percent}%` }}>
                                <div className="absolute inset-x-0 top-0 h-1/2 bg-white/10 rounded-t-sm" />
                              </div>
                              <span className="text-[11px] text-gray-500">05-{(15 + idx)}</span>
                            </div>
                          );
                        })}
                      </div>
                      <div className="border-t border-gray-150 pt-2 flex items-center justify-between text-[11px] text-gray-400 px-4">
                        <span>漫游资费区合计</span>
                        <div className="flex items-center space-x-3">
                          <span className="flex items-center space-x-1">
                            <span className="w-2.5 h-2.5 rounded-full bg-[#0052d9]" />
                            <span>中移动全球接入</span>
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Right hand checklist / system event logs */}
                  <div className="bg-white p-4 border border-gray-200.5 shadow-sm space-y-3">
                    <div className="flex items-center justify-between border-b border-gray-100 pb-2">
                      <span className="text-[13px] font-bold text-gray-800">全球漫游紧急记录</span>
                      <span className="text-xs bg-red-50 text-red-500 px-1.5 py-0.5 rounded-full font-medium text-[10px]">3 条未决</span>
                    </div>
                    <div className="space-y-3.5 pt-1 overflow-y-auto max-h-64">
                      {[
                        { time: '10:24', code: 'ICCID...0213', desc: '亚太区突发异常高额单体漫游(45GB/时), 已自动限速', status: '正常限速' },
                        { time: '09:15', code: 'ICCID...0456', desc: '美洲区网络基站寻址频繁重置, 触发防欺诈围栏机制', status: '围栏告警' },
                        { time: '昨日', code: 'GATEWAY_3', desc: '窄带短信通道日发送速率达到 98%, 已自动扩展弹性额度', status: '通道瓶颈' },
                        { time: '2天前', code: 'APAC_POOL', desc: '中日韩5G联合网络流量池配额达到 85% 警戒阈值', status: '配额警戒' }
                      ].map((log, index) => (
                        <div key={index} className="flex items-start space-x-2 text-[11.5px] border-b border-gray-50 pb-2 last:border-none">
                          <span className="text-gray-400 font-mono scale-90">{log.time}</span>
                          <div className="flex-1 space-y-0.5">
                            <span className="font-semibold text-gray-700 block text-[11px]">{log.code}</span>
                            <span className="text-gray-500 text-[11px] leading-normal">{log.desc}</span>
                          </div>
                          <span className="text-[10px] px-1.5 py-0.2 rounded-sm bg-red-50 text-red-600 border border-red-100 font-medium whitespace-nowrap self-start">
                            {log.status}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

              </div>
            ) : (
              <div id="dictionary-workspace" className="space-y-[12px] h-full flex flex-col">
                
                {/* Search / Queries Filtering box */}
                <div id="search-filter-panel" className="bg-white p-3.5 rounded-sm shadow-sm flex flex-wrap items-center gap-3.5 border border-gray-200/60 transition-all">
                  {/* Query Input */}
                  <div className="flex items-center space-x-2 shrink-0">
                    <input
                      type="text"
                      placeholder={activeTabKey === 'global_sim_mgmt' ? "请输入国家/MSISDN/ICCID/运营商进行模糊查询" : "请输入名称/编码/备注查询"}
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      onKeyDown={(e) => e.key === 'Enter' && handleQuery()}
                      className="border border-gray-300 rounded px-2.5 py-[5px] text-[12px] w-[260px] focus:outline-none focus:border-[#0052d9] focus:ring-1 focus:ring-[#0052d9]/30 bg-white placeholder-gray-400 font-mono text-[12px]"
                    />
                  </div>

                  {/* Status Dropdown */}
                  <div className="flex items-center space-x-2 text-[12.5px] shrink-0">
                    <span className="text-gray-500 font-medium">状态：</span>
                    <select
                      value={statusFilter}
                      onChange={(e) => setStatusFilter(e.target.value)}
                      className="border border-gray-300 rounded px-2.5 py-[5px] text-[12px] bg-white cursor-pointer focus:outline-none focus:border-[#0052d9] min-w-24"
                    >
                      {activeTabKey === 'global_sim_mgmt' ? (
                        <>
                          <option value="全部">全部</option>
                          <option value="已激活">已激活</option>
                          <option value="停机">停机</option>
                          <option value="测试期">测试期</option>
                          <option value="库存期">库存期</option>
                          <option value="待激活">待激活</option>
                        </>
                      ) : (
                        <>
                          <option value="全部">全部</option>
                          <option value="正常">正常</option>
                          <option value="停用">停用</option>
                        </>
                      )}
                    </select>
                  </div>

                  {/* Action Buttons */}
                  <div className="flex items-center space-x-2 ml-1 shrink-0">
                    {/* Query Blue Button */}
                    <button
                      onClick={handleQuery}
                      className="bg-[#0052d9] hover:bg-[#0047bf] text-white px-3.5 py-[5px] rounded text-[12px] font-medium transition-colors shadow-sm cursor-pointer flex items-center space-x-1"
                    >
                      <Search className="w-3.5 h-3.5- mr-0.5" />
                      <span>查询</span>
                    </button>
                    {/* Clear/Reset Gray Button */}
                    <button
                      onClick={handleReset}
                      className="bg-white border border-gray-300 hover:bg-gray-50 text-gray-700 px-3.5 py-[5px] rounded text-[12px] transition-colors cursor-pointer flex items-center space-x-1"
                      title="重置"
                    >
                      <RotateCcw className="w-3 h-3 text-gray-400 mr-0.5" />
                      <span>重置</span>
                    </button>
                    {/* Add dict white button */}
                    <button
                      onClick={() => {
                        setEditingItem(null);
                        setIsModalOpen(true);
                      }}
                      className="bg-white border border-gray-300 hover:bg-[#0052d9]/5 text-[#0052d9] hover:border-[#0052d9]/60 px-3.5 py-[5px] rounded text-[12px] font-semibold transition-colors flex items-center space-x-1 cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>新增</span>
                    </button>

                    {/* SIM card import action button */}
                    {activeTabKey === 'global_sim_mgmt' && (
                      <button
                        onClick={() => setIsImportModalOpen(true)}
                        className="bg-white border border-[#0052d9] hover:bg-[#0052d9]/5 text-[#0052d9] px-3.5 py-[5px] rounded text-[12px] font-semibold transition-all flex items-center space-x-1 cursor-pointer shadow-sm animate-pulse-once"
                      >
                        <Upload className="w-3.5 h-3.5" />
                        <span>批量导入</span>
                      </button>
                    )}
                  </div>
                </div>

                {/* Table Container exactly copying the visual table */}
                <div className="bg-white border border-gray-200.5 rounded-sm shadow-sm flex-1 flex flex-col min-h-[400px]">
                  
                  {/* Table Element */}
                  <div className="flex-1 overflow-auto">
                    <table className="w-full text-left text-[12.5px] border-collapse relative">
                      {/* Headers */}
                      <thead>
                        <tr className="bg-[#f5f7f9] border-b border-gray-200 text-gray-600 font-medium select-none sticky top-0 z-10">
                          {activeTabKey === 'global_sim_mgmt' ? (
                            <>
                              <th className="px-3 py-3 font-semibold text-gray-700 text-[11.5px] whitespace-nowrap">所属国家</th>
                              <th className="px-3 py-3 font-semibold text-gray-700 text-[11.5px] whitespace-nowrap">用户ID</th>
                              <th className="px-3 py-3 font-semibold text-gray-700 text-[11.5px] whitespace-nowrap">MSISDN 号码</th>
                              <th className="px-3 py-3 font-semibold text-gray-700 text-[11.5px] whitespace-nowrap">ICCID</th>
                              <th className="px-3 py-3 font-semibold text-gray-700 text-[11.5px] whitespace-nowrap">IMSI</th>
                              <th className="px-3 py-3 font-semibold text-gray-700 text-[11.5px] whitespace-nowrap">运营商</th>
                              <th className="px-3 py-3 font-semibold text-gray-700 text-[11.5px] whitespace-nowrap">卡状态</th>
                              <th className="px-3 py-3 font-semibold text-gray-700 text-[11.5px] whitespace-nowrap">开卡时间</th>
                              <th className="px-3 py-3 font-semibold text-gray-700 text-[11.5px] whitespace-nowrap">激活时间</th>
                              <th className="px-3 py-3 font-semibold text-gray-700 text-[11.5px] whitespace-nowrap text-right pr-4">本月已用流量</th>
                              <th className="px-3 py-3 font-semibold text-gray-700 text-[11.5px] whitespace-nowrap text-right pr-4">已用短信数</th>
                              <th className="px-3 py-3 font-semibold text-gray-700 text-[11.5px] whitespace-nowrap">备注</th>
                            </>
                          ) : (
                            <>
                              <th className="px-4 py-3 font-semibold text-gray-700 w-[35%]">
                                <span className="flex items-center space-x-1">
                                  <span>{tableHeaders.col1}</span>
                                  <ChevronDown className="w-3 h-3 text-gray-400" />
                                </span>
                              </th>
                              <th className="px-4 py-3 font-semibold text-gray-700 w-[20%]">
                                {tableHeaders.col2}
                              </th>
                              <th className="px-4 py-3 font-semibold text-gray-700 w-[12%]">
                                {tableHeaders.col3}
                              </th>
                              <th className="px-4 py-3 font-semibold text-gray-700 w-[10%]">
                                <span className="flex items-center space-x-1">
                                  <span>{tableHeaders.col4}</span>
                                  <div className="flex flex-col -space-y-0.5 opacity-60">
                                    <ChevronRight className="w-2.5 h-2.5 -rotate-90 text-gray-600" />
                                    <ChevronRight className="w-2.5 h-2.5 rotate-90 text-gray-600" />
                                  </div>
                                </span>
                              </th>
                              <th className="px-4 py-3 font-semibold text-gray-700 w-[15%]">
                                {tableHeaders.col5}
                              </th>
                            </>
                          )}
                          <th className="px-4 py-3 font-semibold text-gray-700 text-right pr-6 col-span-1 whitespace-nowrap">
                            操作
                          </th>
                        </tr>
                      </thead>

                      {/* Rows Block */}
                      <tbody className="divide-y divide-gray-100 bg-white">
                        {filteredDictTree.length === 0 ? (
                          <tr>
                            <td colSpan={activeTabKey === 'global_sim_mgmt' ? 13 : 6} className="px-4 py-16 text-center text-gray-400">
                              <div className="flex flex-col items-center justify-center space-y-2">
                                <AlertCircle className="w-9 h-9 text-gray-300" />
                                <p className="text-[12.5px]">未找到匹配的数据记录</p>
                              </div>
                            </td>
                          </tr>
                        ) : (
                          filteredDictTree.map((row) => {
                            const isGroup = row.children && row.children.length > 0;
                            const isExpanded = !!expandedRows[row.id];

                            return (
                              <React.Fragment key={row.id}>
                                {/* Primary Category Row */}
                                <tr
                                  onMouseEnter={() => setHoveredRowId(row.id)}
                                  onMouseLeave={() => setHoveredRowId(null)}
                                  className={`group/row transition-colors hover:bg-neutral-50/70 border-b border-gray-100 ${
                                    isExpanded && isGroup ? 'bg-[#fafbfe]/30' : ''
                                  }`}
                                >
                                  {activeTabKey === 'global_sim_mgmt' ? (
                                    <>
                                      {/* 1. Country */}
                                      <td className="px-3 py-3 border-gray-100 font-medium text-gray-800 whitespace-nowrap">
                                        <div className="flex items-center space-x-1.5 pl-1">
                                          {isGroup ? (
                                            <button
                                              onClick={() => toggleRowExpand(row.id)}
                                              className="p-1 rounded hover:bg-gray-100 text-gray-500 hover:text-gray-800 transition-all cursor-pointer flex items-center justify-center mr-0.5"
                                            >
                                              {isExpanded ? (
                                                <ChevronDown className="w-3.5 h-3.5 text-blue-600" />
                                              ) : (
                                                <ChevronRight className="w-3.5 h-3.5" />
                                              )}
                                            </button>
                                          ) : (
                                            <div className="w-6 shrink-0" />
                                          )}
                                          <span>{row.country || '中国'}</span>
                                        </div>
                                      </td>
                                      {/* 2. User ID */}
                                      <td className="px-3 py-3 text-gray-600 font-mono text-[12px] whitespace-nowrap">
                                        {row.userId || '-'}
                                      </td>
                                      {/* 3. MSISDN */}
                                      <td className="px-3 py-3 text-[#0052d9] font-mono font-medium text-[12px] whitespace-nowrap">
                                        {row.msisdn || row.code}
                                      </td>
                                      {/* 4. ICCID */}
                                      <td className="px-3 py-3 text-gray-500 font-mono text-[12px] truncate max-w-[150px] whitespace-nowrap" title={row.iccid || row.name}>
                                        {row.iccid || row.name}
                                      </td>
                                      {/* 5. IMSI */}
                                      <td className="px-3 py-3 text-gray-500 font-mono text-[12px] whitespace-nowrap">
                                        {row.imsi || '-'}
                                      </td>
                                      {/* 6. Operator */}
                                      <td className="px-3 py-3 text-gray-700 whitespace-nowrap">
                                        {row.operator || '中国移动'}
                                      </td>
                                      {/* 7. Card Status */}
                                      <td className="px-3 py-3 whitespace-nowrap">
                                        {(() => {
                                          const statusVal = row.simStatus || '已激活';
                                          switch (statusVal) {
                                            case '已激活':
                                              return (
                                                <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-medium bg-emerald-50 text-emerald-600 border border-emerald-100">
                                                  已激活
                                                </span>
                                              );
                                            case '停机':
                                              return (
                                                <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-medium bg-rose-50 text-rose-600 border border-rose-100">
                                                  停机
                                                </span>
                                              );
                                            case '测试期':
                                              return (
                                                <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-medium bg-amber-50 text-amber-600 border border-amber-100">
                                                  测试期
                                                </span>
                                              );
                                            case '库存期':
                                              return (
                                                <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-medium bg-slate-100 text-slate-600 border border-slate-200">
                                                  库存期
                                                </span>
                                              );
                                            case '待激活':
                                              return (
                                                <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-medium bg-indigo-50 text-indigo-600 border border-indigo-100">
                                                  待激活
                                                </span>
                                              );
                                            default:
                                              return (
                                                <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-medium bg-gray-100 text-gray-600 border border-gray-200">
                                                  {statusVal}
                                                </span>
                                              );
                                          }
                                        })()}
                                      </td>
                                      {/* 8. Open Time */}
                                      <td className="px-3 py-3 text-gray-500 font-mono text-[11px] whitespace-nowrap">
                                        {row.openTime || '-'}
                                      </td>
                                      {/* 9. Active Time */}
                                      <td className="px-3 py-3 text-gray-500 font-mono text-[11px] whitespace-nowrap">
                                        {row.activateTime || '-'}
                                      </td>
                                      {/* 10. Data used (MB) */}
                                      <td className="px-3 py-3 text-right font-mono text-gray-700 text-[12px] font-medium pr-4 whitespace-nowrap">
                                        {row.dataUsed ?? 0} MB
                                      </td>
                                      {/* 11. SMS used (pieces) */}
                                      <td className="px-3 py-3 text-right font-mono text-gray-700 text-[12px] font-medium pr-4 whitespace-nowrap">
                                        {row.smsUsed ?? 0} 条
                                      </td>
                                      {/* 12. Remark (备注) */}
                                      <td className="px-3 py-3 text-gray-400 max-w-[200px] truncate" title={row.remark || '-'}>
                                        {row.remark || '-'}
                                      </td>
                                    </>
                                  ) : (
                                    <>
                                      {/* Primary Category Row */}
                                      <td className="px-4 py-3 border-gray-100 font-medium">
                                        <div className="flex items-center space-x-1.5 pl-1">
                                          {isGroup ? (
                                            <button
                                              onClick={() => toggleRowExpand(row.id)}
                                              className="p-1 rounded hover:bg-gray-100 text-gray-505 hover:text-gray-800 transition-all cursor-pointer flex items-center justify-center mr-0.5"
                                            >
                                              {isExpanded ? (
                                                <ChevronDown className="w-3.5 h-3.5 text-blue-600" />
                                              ) : (
                                                <ChevronRight className="w-3.5 h-3.5" />
                                              )}
                                            </button>
                                          ) : (
                                            <div className="w-6 shrink-0" />
                                          )}
                                          
                                          <span 
                                            className="text-[#0052d9] hover:underline cursor-pointer tracking-wide"
                                            onClick={() => {
                                              if (isGroup) {
                                                toggleRowExpand(row.id);
                                              } else {
                                                addToast(`查看明细: ${row.name}`, 'info');
                                              }
                                            }}
                                          >
                                            {row.name}
                                          </span>
                                        </div>
                                      </td>

                                      {/* Code column */}
                                      <td className="px-4 py-3 text-gray-500 font-mono text-[12px]">
                                        {row.code}
                                      </td>

                                      {/* Status badge pill */}
                                      <td className="px-4 py-3">
                                        {row.status === '正常' ? (
                                          <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-medium bg-blue-50 text-blue-600 border border-blue-100">
                                            正常
                                          </span>
                                        ) : (
                                          <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-medium bg-red-50 text-red-600 border border-red-100">
                                            停用
                                          </span>
                                        )}
                                      </td>

                                      {/* Order code */}
                                      <td className="px-4 py-3 text-gray-600">
                                        {row.sort}
                                      </td>

                                      {/* Remarks text */}
                                      <td className="px-4 py-3 text-gray-400 max-w-[200px] truncate" title={row.remark}>
                                        {row.remark || '-'}
                                      </td>
                                    </>
                                  )}

                                  {/* Operations buttons exactly mimicking screen layout */}
                                  <td className="px-4 py-3 text-right pr-6 shrink-0">
                                    <div className="flex items-center justify-end space-x-1.5">
                                      {/* Edit */}
                                      <button 
                                        onClick={() => {
                                          setEditingItem(row);
                                          setIsModalOpen(true);
                                        }}
                                        className="bg-white border border-gray-300 hover:border-gray-400 text-gray-700 hover:text-gray-900 px-[7px] py-[3.5px] rounded text-[11.5px] font-normal transition-all cursor-pointer flex items-center"
                                        title="编辑"
                                      >
                                        <span>编辑</span>
                                      </button>

                                      {/* Delete */}
                                      <button 
                                        onClick={() => {
                                          setItemToDelete(row);
                                          setIsDeleteOpen(true);
                                        }}
                                        className="bg-white border border-gray-300 hover:border-red-300 text-gray-700 hover:text-red-600 px-[7px] py-[3.5px] rounded text-[11.5px] font-normal transition-all cursor-pointer"
                                        title="删除"
                                      >
                                        <span>删除</span>
                                      </button>

                                      {/* More Dropdown */}
                                      <div className="relative">
                                        <button 
                                          onClick={() => setActiveMoreDropdown(activeMoreDropdown === row.id ? null : row.id)}
                                          className="bg-white border border-gray-300 hover:border-gray-400 text-gray-700 hover:text-gray-900 px-[7px] py-[3px] rounded text-[11.5px] font-normal transition-all cursor-pointer flex items-center space-x-0.5"
                                          title="更多操作"
                                        >
                                          <span>更多</span>
                                          <ChevronDown className="w-2.5 h-2.5 opacity-70" />
                                        </button>

                                        {/* Dropdown Menu block */}
                                        {activeMoreDropdown === row.id && (
                                          <div className="absolute right-0 mt-1.5 w-28 bg-white border border-gray-200 rounded shadow-lg py-1 z-30 text-left text-[11.5px] divide-y divide-gray-50">
                                            <button 
                                              onClick={() => {
                                                addToast(`显示 "${row.name}" 详情`, 'info');
                                                setActiveMoreDropdown(null);
                                              }}
                                              className="w-full px-3 py-1.5 text-gray-600 hover:bg-gray-50 hover:text-gray-900 text-left flex items-center space-x-1"
                                            >
                                              <Eye className="w-3 h-3 text-gray-400" />
                                              <span>查看详情</span>
                                            </button>
                                            <button 
                                              onClick={() => {
                                                // Create a sub node
                                                setEditingItem(null);
                                                setIsModalOpen(true);
                                                setActiveMoreDropdown(null);
                                              }}
                                              className="w-full px-3 py-1.5 text-gray-600 hover:bg-gray-50 hover:text-gray-900 text-left flex items-center space-x-1"
                                            >
                                              <PlusCircle className="w-3 h-3 text-gray-400" />
                                              <span>新增下级</span>
                                            </button>
                                            <button 
                                              onClick={() => {
                                                addToast(`导出 [${row.name}] 配置文件`, 'success');
                                                setActiveMoreDropdown(null);
                                              }}
                                              className="w-full px-3 py-1.5 text-gray-600 hover:bg-gray-50 hover:text-gray-900 text-left flex items-center space-x-1"
                                            >
                                              <Download className="w-3 h-3 text-gray-400" />
                                              <span>导出数据</span>
                                            </button>
                                          </div>
                                        )}
                                      </div>
                                    </div>
                                  </td>
                                </tr>

                                {/* Expanded Child Sub-rows */}
                                {isGroup && isExpanded && row.children?.map((child) => (
                                  <tr
                                    key={child.id}
                                    onMouseEnter={() => setHoveredRowId(child.id)}
                                    onMouseLeave={() => setHoveredRowId(null)}
                                    className="hover:bg-neutral-50/50 bg-[#fafbfe]/40 transition-colors border-b border-gray-100"
                                  >
                                    {activeTabKey === 'global_sim_mgmt' ? (
                                      <>
                                        {/* 1. Country */}
                                        <td className="px-3 py-2 border-gray-100 font-normal text-gray-800 whitespace-nowrap">
                                          <div className="flex items-center space-x-2 pl-7 relative">
                                            {/* Tree joint line shapes via custom border divs */}
                                            <div className="absolute left-[18px] top-[-10px] bottom-1/2 w-[11px] border-l border-b border-dotted border-gray-400" />
                                            <span>{child.country || '中国'}</span>
                                          </div>
                                        </td>
                                        {/* 2. User ID */}
                                        <td className="px-3 py-2 text-gray-500 font-mono text-[11.5px] whitespace-nowrap">
                                          {child.userId || '-'}
                                        </td>
                                        {/* 3. MSISDN */}
                                        <td className="px-3 py-2 text-[#0052d9]/90 font-mono text-[11.5px] font-medium whitespace-nowrap">
                                          {child.msisdn || child.code}
                                        </td>
                                        {/* 4. ICCID */}
                                        <td className="px-3 py-2 text-gray-400 font-mono text-[11.5px] truncate max-w-[150px] whitespace-nowrap" title={child.iccid || child.name}>
                                          {child.iccid || child.name}
                                        </td>
                                        {/* 5. IMSI */}
                                        <td className="px-3 py-2 text-gray-400 font-mono text-[11.5px] whitespace-nowrap">
                                          {child.imsi || '-'}
                                        </td>
                                        {/* 6. Operator */}
                                        <td className="px-3 py-2 text-gray-600 font-normal whitespace-nowrap">
                                          {child.operator || '中国移动'}
                                        </td>
                                        {/* 7. Card Status */}
                                        <td className="px-3 py-2 whitespace-nowrap">
                                          {(() => {
                                            const statusVal = child.simStatus || '已激活';
                                            switch (statusVal) {
                                              case '已激活':
                                                return (
                                                  <span className="inline-flex items-center px-1.5 py-0.2 rounded-full text-[10px] font-medium bg-emerald-50 text-emerald-500 border border-emerald-100/50">
                                                    已激活
                                                  </span>
                                                );
                                              case '停机':
                                                return (
                                                  <span className="inline-flex items-center px-1.5 py-0.2 rounded-full text-[10px] font-medium bg-rose-50 text-rose-500 border border-rose-100/50">
                                                    停机
                                                  </span>
                                                );
                                              case '测试期':
                                                return (
                                                  <span className="inline-flex items-center px-1.5 py-0.2 rounded-full text-[10px] font-medium bg-amber-50 text-amber-500 border border-amber-100/50">
                                                    测试期
                                                  </span>
                                                );
                                              case '库存期':
                                                return (
                                                  <span className="inline-flex items-center px-1.5 py-0.2 rounded-full text-[10px] font-medium bg-slate-100 text-slate-500 border border-slate-200/55">
                                                    库存期
                                                  </span>
                                                );
                                              case '待激活':
                                                return (
                                                  <span className="inline-flex items-center px-1.5 py-0.2 rounded-full text-[10px] font-medium bg-indigo-50 text-indigo-500 border border-indigo-100/50">
                                                    待激活
                                                  </span>
                                                );
                                              default:
                                                return (
                                                  <span className="inline-flex items-center px-1.5 py-0.2 rounded-full text-[10px] font-medium bg-gray-100 text-gray-500 border border-gray-200/50">
                                                    {statusVal}
                                                  </span>
                                                );
                                            }
                                          })()}
                                        </td>
                                        {/* 8. Open Time */}
                                        <td className="px-3 py-2 text-gray-400 font-mono text-[11px] whitespace-nowrap">
                                          {child.openTime || '-'}
                                        </td>
                                        {/* 9. Active Time */}
                                        <td className="px-3 py-2 text-gray-400 font-mono text-[11px] whitespace-nowrap">
                                          {child.activateTime || '-'}
                                        </td>
                                        {/* 10. Data used (MB) */}
                                        <td className="px-3 py-2 text-right font-mono text-gray-600 text-[11.5px] pr-4 whitespace-nowrap">
                                          {child.dataUsed ?? 0} MB
                                        </td>
                                        {/* 11. SMS used (pieces) */}
                                        <td className="px-3 py-2 text-right font-mono text-gray-600 text-[11.5px] pr-4 whitespace-nowrap">
                                          {child.smsUsed ?? 0} 条
                                        </td>
                                        {/* 12. Remark (备注) */}
                                        <td className="px-3 py-2 text-gray-400 text-[11px] max-w-[150px] truncate" title={child.remark || '-'}>
                                          {child.remark || '-'}
                                        </td>
                                      </>
                                    ) : (
                                      <>
                                        {/* Indented Name Column */}
                                        <td className="px-4 py-2 border-gray-100 font-normal">
                                          <div className="flex items-center space-x-2 pl-7 relative">
                                            {/* Tree joint line shapes via custom border divs */}
                                            <div className="absolute left-[18px] top-[-10px] bottom-1/2 w-[11px] border-l border-b border-dotted border-gray-400" />
                                            
                                            <span className="text-[#0052d9]/90 hover:underline cursor-pointer pl-1 text-[12px]">
                                              {child.name}
                                            </span>
                                          </div>
                                        </td>

                                        {/* Child code */}
                                        <td className="px-4 py-2 text-gray-400 font-mono text-[11.5px] pl-6">
                                          {child.code}
                                        </td>

                                        {/* Child Status badge */}
                                        <td className="px-4 py-2">
                                          {child.status === '正常' ? (
                                            <span className="inline-flex items-center px-1.5 py-0.2 rounded-full text-[10px] font-medium bg-blue-50/80 text-blue-500 border border-blue-100/55">
                                              正常
                                            </span>
                                          ) : (
                                            <span className="inline-flex items-center px-1.5 py-0.2 rounded-full text-[10px] font-medium bg-red-50/80 text-red-500 border border-red-100/55">
                                              停用
                                            </span>
                                          )}
                                        </td>

                                        {/* Child sorted order */}
                                        <td className="px-4 py-2 text-gray-500 text-[11.5px]">
                                          {child.sort}
                                        </td>

                                        {/* Child remarks */}
                                        <td className="px-4 py-2 text-gray-400 text-[11px] italic truncate max-w-[170px]" title={child.remark}>
                                          {child.remark || '-'}
                                        </td>
                                      </>
                                    )}

                                    {/* Operations on subtrees */}
                                    <td className="px-4 py-2 text-right pr-6">
                                      <div className="flex items-center justify-end space-x-1.5">
                                        <button 
                                          onClick={() => {
                                            setEditingItem(child);
                                            setIsModalOpen(true);
                                          }}
                                          className="bg-white border border-gray-200 hover:border-gray-400 hover:bg-gray-50 text-gray-500 hover:text-gray-900 px-[5px] py-[2px] rounded text-[11px] font-normal transition-all cursor-pointer"
                                        >
                                          编辑
                                        </button>
                                        <button 
                                          onClick={() => {
                                            setItemToDelete(child);
                                            setIsDeleteOpen(true);
                                          }}
                                          className="bg-white border border-gray-200 hover:border-red-200 hover:bg-gray-50 text-gray-500 hover:text-red-500 px-[5px] py-[2px] rounded text-[11px] font-normal transition-all cursor-pointer"
                                        >
                                          删除
                                        </button>
                                      </div>
                                    </td>
                                  </tr>
                                ))}
                              </React.Fragment>
                            );
                          })
                        )}
                      </tbody>
                    </table>
                  </div>

                  {/* 6. Footer / Paging system */}
                  <div className="h-[46px] border-t border-gray-200 bg-[#f9fafb] px-4 flex items-center justify-between text-[11.5px] text-gray-500 select-none shrink-0 rounded-b-sm">
                    {/* Size list */}
                    <div className="flex items-center space-x-2">
                      <span>共 {totalItemCount} 条</span>
                    </div>

                    {/* Pagination list */}
                    <div className="flex items-center space-x-2">
                      <button 
                        className="px-2 py-1 rounded bg-white border border-gray-200 text-gray-400 cursor-not-allowed text-[11px]" 
                        disabled
                      >
                        上一页
                      </button>
                      <button className="w-6 h-6 rounded bg-[#0052d9] text-white font-medium text-[11.5px] shadow-sm flex items-center justify-center cursor-pointer">
                        1
                      </button>
                      <button 
                        className="px-2 py-1 rounded bg-white border border-gray-200 text-gray-400 cursor-not-allowed text-[11px]" 
                        disabled
                      >
                        下一页
                      </button>

                      {/* Pages dropdown */}
                      <div className="ml-2 flex items-center space-x-1 border border-gray-250 bg-white rounded px-2 py-1 text-[11px] cursor-pointer">
                        <span>10条/页</span>
                        <ChevronDown className="w-3 h-3 text-gray-400" />
                      </div>
                    </div>
                  </div>

                </div>

              </div>
            )}
          </div>

        </main>
      </div>

      {/* Dictionary Editing/Creation Modal */}
      <DictModal
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setEditingItem(null);
        }}
        onSave={handleSaveItem}
        editingItem={editingItem}
        flatParentOptions={flatParentOptions}
        tabKey={activeTabKey}
      />

      {/* Deletion Confirmation Modal */}
      <DeleteConfirmModal
        isOpen={isDeleteOpen}
        onClose={() => {
          setIsDeleteOpen(false);
          setItemToDelete(null);
        }}
        onConfirm={handleDeleteConfirm}
        itemName={itemToDelete?.name || ''}
      />

      {/* SIM card bulk import wizard */}
      <SIMImportModal
        isOpen={isImportModalOpen}
        onClose={() => setIsImportModalOpen(false)}
        onImport={handleImportSims}
        addToast={addToast}
      />

      {/* Floating Micro Toast Warning stack - incredibly beautiful user feedback */}
      <div className="fixed bottom-4 right-4 z-[60] flex flex-col space-y-2 pointer-events-none">
        {toasts.map((toast) => (
          <div
            key={toast.id}
            className={`px-3 py-2 rounded-md shadow-lg text-[12px] font-medium flex items-center space-x-2 border animate-bounce ${
              toast.type === 'success' 
                ? 'bg-emerald-50 text-emerald-800 border-emerald-100' 
                : toast.type === 'error'
                ? 'bg-rose-50 text-rose-800 border-rose-100'
                : 'bg-blue-50 text-blue-800 border-blue-100'
            }`}
          >
            {toast.type === 'success' ? (
              <CheckCircle className="w-4 h-4 text-emerald-600" />
            ) : toast.type === 'error' ? (
              <AlertCircle className="w-4 h-4 text-rose-600" />
            ) : (
              <Settings className="w-4 h-4 text-blue-600 animate-spin" />
            )}
            <span className="leading-tight">{toast.message}</span>
          </div>
        ))}
      </div>

    </div>
  );
}
