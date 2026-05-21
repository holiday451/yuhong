/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { X, Search, ChevronDown, Globe } from 'lucide-react';
import { DictItem, GLOBAL_COUNTRIES } from '../types';

interface DictModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (data: Omit<DictItem, 'children'>) => void;
  editingItem?: DictItem | null;
  flatParentOptions: { id: string; name: string }[];
  tabKey?: string;
}

export const DictModal: React.FC<DictModalProps> = ({
  isOpen,
  onClose,
  onSave,
  editingItem,
  flatParentOptions,
  tabKey
}) => {
  const [name, setName] = useState('');
  const [code, setCode] = useState('');
  const [status, setStatus] = useState<'正常' | '停用'>('正常');
  const [sort, setSort] = useState(10);
  const [remark, setRemark] = useState('');
  const [parentId, setParentId] = useState<string>('');
  const [errorMsg, setErrorMsg] = useState('');

  // Custom SIM Card fields state
  const [country, setCountry] = useState('中国');
  const [userIdVal, setUserIdVal] = useState('');
  const [msisdnVal, setMsisdnVal] = useState('');
  const [iccidVal, setIccidVal] = useState('');
  const [imsiVal, setImsiVal] = useState('');
  const [operatorVal, setOperatorVal] = useState('中国移动');
  const [simStatus, setSimStatus] = useState<'已激活' | '停机' | '测试期' | '库存期' | '待激活'>('已激活');
  const [openTime, setOpenTime] = useState('');
  const [activateTime, setActivateTime] = useState('');
  const [dataUsed, setDataUsed] = useState(0);
  const [smsUsed, setSmsUsed] = useState(0);

  // Combobox country picker state
  const [isCountryDropdownOpen, setIsCountryDropdownOpen] = useState(false);
  const countryContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (countryContainerRef.current && !countryContainerRef.current.contains(event.target as Node)) {
        setIsCountryDropdownOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  const modalLabels = React.useMemo(() => {
    switch (tabKey) {
      case 'global_pool_mgmt':
        return {
          title: '流量池',
          name: '流量池名称',
          code: '专网编码',
          sort: '72',
          namePlaceholder: '如: 亚太大区流量共享池',
          codePlaceholder: '如: pool_apac_asia',
          sortLabel: '使用百分比 (%)'
        };
      case 'global_sms_ctrl':
        return {
          title: '短信信道',
          name: '信道名称',
          code: '网关代码',
          sort: '5000',
          namePlaceholder: '如: 物联网专用短信通道',
          codePlaceholder: '如: gate_nb_iot_800',
          sortLabel: '限额 (条/日)'
        };
      case 'b2b2c_operations':
        return {
          title: '商户配置',
          name: '商户名称',
          code: '专网代码',
          sort: '50',
          namePlaceholder: '如: 百度智行车队合作条线',
          codePlaceholder: '如: coop_baidu_carfleet',
          sortLabel: '分成权重 (%)'
        };
      case 'global_sim_mgmt':
      default:
        return {
          title: 'SIM卡项',
          name: 'SIM卡卡号/ICCID',
          code: 'MSISDN卡号',
          sort: '45',
          namePlaceholder: '如: 8986040000100000213',
          codePlaceholder: '如: 14400100234',
          sortLabel: '包含流量 (GB)'
        };
    }
  }, [tabKey]);

  useEffect(() => {
    if (editingItem) {
      setName(editingItem.name || '');
      setCode(editingItem.code || '');
      setStatus(editingItem.status || '正常');
      setSort(editingItem.sort ?? 10);
      setRemark(editingItem.remark || '');
      setParentId(editingItem.parentId || '');
      
      // Initialize custom property state for SIM cards
      setCountry(editingItem.country || '中国');
      setUserIdVal(editingItem.userId || '');
      setMsisdnVal(editingItem.msisdn || editingItem.code || '');
      setIccidVal(editingItem.iccid || editingItem.name || '');
      setImsiVal(editingItem.imsi || '');
      setOperatorVal(editingItem.operator || '中国移动');
      setSimStatus(editingItem.simStatus || '已激活');
      setOpenTime(editingItem.openTime || new Date().toISOString().replace('T', ' ').substring(0, 19));
      setActivateTime(editingItem.activateTime || '-');
      setDataUsed(editingItem.dataUsed ?? 0);
      setSmsUsed(editingItem.smsUsed ?? 0);
    } else {
      setName('');
      setCode('');
      setStatus('正常');
      setSort(10);
      setRemark('');
      setParentId('');
      
      // Defaults for added items
      setCountry('中国');
      setUserIdVal('');
      setMsisdnVal('');
      setIccidVal('');
      setImsiVal('');
      setOperatorVal('中国移动');
      setSimStatus('待激活');
      setOpenTime(new Date().toISOString().replace('T', ' ').substring(0, 19));
      setActivateTime('-');
      setDataUsed(0);
      setSmsUsed(0);
    }
    setErrorMsg('');
  }, [editingItem, isOpen]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Custom logic for SIM Card Management
    if (tabKey === 'global_sim_mgmt') {
      if (!msisdnVal.trim()) {
        setErrorMsg('请输入 MSISDN 号码（核心必填项）');
        return;
      }
      setErrorMsg('');
      onSave({
        id: editingItem ? editingItem.id : 'sim-' + Math.random().toString(36).substring(2, 9),
        name: iccidVal.trim() || msisdnVal.trim(), // ICCID fallback maps to compatibility 'name'
        code: msisdnVal.trim(), // MSISDN maps to compatibility 'code'
        status: simStatus === '停机' ? '停用' : '正常',
        sort: Number(sort) || 10,
        remark: remark.trim(),
        parentId: parentId || undefined,

        // Custom SIM Card Properties
        country: country.trim() || '中国',
        userId: userIdVal.trim() || '-',
        msisdn: msisdnVal.trim(),
        iccid: iccidVal.trim(),
        imsi: imsiVal.trim(),
        operator: operatorVal.trim(),
        simStatus,
        openTime: openTime.trim(),
        activateTime: activateTime.trim(),
        dataUsed: Number(dataUsed) || 0,
        smsUsed: Number(smsUsed) || 0
      });
      onClose();
      return;
    }

    if (!name.trim()) {
      setErrorMsg(`请输入${modalLabels.name}`);
      return;
    }
    if (!code.trim()) {
      setErrorMsg(`请输入${modalLabels.code}`);
      return;
    }
    setErrorMsg('');
    
    onSave({
      id: editingItem ? editingItem.id : Math.random().toString(36).substr(2, 9),
      name: name.trim(),
      code: code.trim().toLowerCase(),
      status,
      sort: Number(sort) || 10,
      remark: remark.trim(),
      parentId: parentId || undefined
    });
    onClose();
  };

  const filteredCountries = React.useMemo(() => {
    if (!country) return GLOBAL_COUNTRIES;
    const lower = country.toLowerCase();
    return GLOBAL_COUNTRIES.filter(c => 
      c.toLowerCase().includes(lower)
    );
  }, [country]);

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          {/* Backdrop Overlay */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.4 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-black/60 cursor-pointer"
          />

          {/* Modal Container */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: -20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            transition={{ type: 'spring', duration: 0.3 }}
            className={`bg-white rounded-md shadow-2xl border border-gray-200 w-full z-10 overflow-hidden text-gray-800 transition-all ${
              tabKey === 'global_sim_mgmt' ? 'max-w-2xl' : 'max-w-lg'
            }`}
          >
            {/* Header */}
            <div className="flex items-center justify-between px-5 py-3.5 border-b border-gray-100 bg-[#fbfbfb]">
              <span className="text-[14px] font-semibold text-gray-800">
                {editingItem ? `编辑${modalLabels.title}` : `新增${modalLabels.title}`}
              </span>
              <button
                onClick={onClose}
                className="text-gray-400 hover:text-gray-600 rounded-full p-1 hover:bg-gray-150 transition-colors"
               >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Form */}
            <form onSubmit={handleSubmit} className="p-5 space-y-4 text-[13px]">
              {errorMsg && (
                <div className="text-red-500 bg-red-50 py-1.5 px-3 rounded text-[12px] border border-red-200">
                  {errorMsg}
                </div>
              )}

              {tabKey === 'global_sim_mgmt' ? (
                /* High Fidelity SIM Card Input Grid */
                <div className="grid grid-cols-2 gap-x-4 gap-y-3">
                  {/* country */}
                  <div className="flex flex-col space-y-1 relative" ref={countryContainerRef}>
                    <label className="font-semibold text-gray-700">所属国家:</label>
                    <div className="relative">
                      <input 
                        type="text" 
                        value={country} 
                        onChange={e => {
                          setCountry(e.target.value);
                          setIsCountryDropdownOpen(true);
                        }}
                        onFocus={() => setIsCountryDropdownOpen(true)}
                        placeholder="输入国家名称快速定位选择..."
                        className="w-full border border-gray-300 rounded pl-8 pr-8 py-1.5 focus:outline-none focus:border-[#0052d9] focus:ring-1 focus:ring-[#0052d9]/30 bg-white"
                      />
                      <Globe className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-400" />
                      <button
                        type="button"
                        onClick={() => setIsCountryDropdownOpen(!isCountryDropdownOpen)}
                        className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-650 cursor-pointer p-0.5"
                      >
                        <ChevronDown className="w-4 h-4" />
                      </button>
                    </div>

                    {/* Dropdown Menu */}
                    {isCountryDropdownOpen && (
                      <div className="absolute left-0 right-0 top-[100%] max-h-48 overflow-y-auto bg-white border border-gray-200 rounded shadow-lg z-30 mt-1">
                        {filteredCountries.length > 0 ? (
                          filteredCountries.map((c) => (
                            <button
                              key={c}
                              type="button"
                              onClick={() => {
                                setCountry(c);
                                setIsCountryDropdownOpen(false);
                              }}
                              className={`w-full px-3 py-2 text-left cursor-pointer transition-colors text-[12px] flex items-center justify-between font-normal ${
                                country === c 
                                  ? 'bg-[#0052d9]/10 text-[#0052d9] font-semibold' 
                                  : 'hover:bg-gray-100 text-gray-700'
                              }`}
                            >
                              <span>{c}</span>
                              {country === c && <span className="text-[10px] text-[#0052d9] font-semibold">已选</span>}
                            </button>
                          ))
                        ) : (
                          <div className="px-3 py-3 text-center text-gray-400 text-[11px] italic">
                            按任意输入保存："{country}"
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                  {/* userId */}
                  <div className="flex flex-col space-y-1">
                    <label className="font-semibold text-gray-700">用户ID:</label>
                    <input 
                      type="text" 
                      value={userIdVal} 
                      onChange={e => setUserIdVal(e.target.value)}
                      placeholder="如: U-827392"
                      className="border border-gray-300 rounded px-2.5 py-1.5 focus:outline-none focus:border-[#0052d9] focus:ring-1 focus:ring-[#0052d9]/30 bg-white"
                    />
                  </div>
                  {/* msisdn */}
                  <div className="flex flex-col space-y-1">
                    <label className="font-semibold text-gray-700">
                      <span className="text-red-500 mr-1">*</span>MSISDN (必填):
                    </label>
                    <input 
                      type="text" 
                      value={msisdnVal} 
                      onChange={e => setMsisdnVal(e.target.value)}
                      placeholder="如: 14400100234"
                      className="border border-gray-300 rounded px-2.5 py-1.5 focus:outline-none focus:border-[#0052d9] focus:ring-1 focus:ring-[#0052d9]/30 bg-white font-mono"
                    />
                  </div>
                  {/* iccid */}
                  <div className="flex flex-col space-y-1">
                    <label className="font-semibold text-gray-700">ICCID:</label>
                    <input 
                      type="text" 
                      value={iccidVal} 
                      onChange={e => setIccidVal(e.target.value)}
                      placeholder="如: 8986040000100000213"
                      className="border border-gray-300 rounded px-2.5 py-1.5 focus:outline-none focus:border-[#0052d9] focus:ring-1 focus:ring-[#0052d9]/30 bg-white font-mono"
                    />
                  </div>
                  {/* imsi */}
                  <div className="flex flex-col space-y-1">
                    <label className="font-semibold text-gray-700">IMSI:</label>
                    <input 
                      type="text" 
                      value={imsiVal} 
                      onChange={e => setImsiVal(e.target.value)}
                      placeholder="如: 460040001000021"
                      className="border border-gray-300 rounded px-2.5 py-1.5 focus:outline-none focus:border-[#0052d9] focus:ring-1 focus:ring-[#0052d9]/30 bg-white font-mono"
                    />
                  </div>
                  {/* operator */}
                  <div className="flex flex-col space-y-1">
                    <label className="font-semibold text-gray-700">运营商:</label>
                    <input 
                      type="text" 
                      value={operatorVal} 
                      onChange={e => setOperatorVal(e.target.value)}
                      placeholder="如: 中国移动"
                      className="border border-gray-300 rounded px-2.5 py-1.5 focus:outline-none focus:border-[#0052d9] focus:ring-1 focus:ring-[#0052d9]/30 bg-white"
                    />
                  </div>
                  {/* simStatus */}
                  <div className="flex flex-col space-y-1">
                    <label className="font-semibold text-gray-700">卡状态:</label>
                    <select
                      value={simStatus}
                      onChange={e => setSimStatus(e.target.value as any)}
                      className="border border-gray-300 rounded px-2.5 py-1.5 focus:outline-none focus:border-[#0052d9] focus:ring-1 focus:ring-[#0052d9]/30 bg-white cursor-pointer"
                    >
                      <option value="已激活">已激活</option>
                      <option value="停机">停机</option>
                      <option value="测试期">测试期</option>
                      <option value="库存期">库存期</option>
                      <option value="待激活">待激活</option>
                    </select>
                  </div>
                  {/* sort order */}
                  <div className="flex flex-col space-y-1">
                    <label className="font-semibold text-gray-700">排序权重:</label>
                    <input 
                      type="number" 
                      value={sort} 
                      onChange={e => setSort(Number(e.target.value))}
                      placeholder="10"
                      className="border border-gray-300 rounded px-2.5 py-1.5 focus:outline-none focus:border-[#0052d9] focus:ring-1 focus:ring-[#0052d9]/30 bg-white"
                    />
                  </div>
                  {/* openTime */}
                  <div className="flex flex-col space-y-1">
                    <label className="font-semibold text-gray-700">开卡时间:</label>
                    <input 
                      type="text" 
                      value={openTime} 
                      onChange={e => setOpenTime(e.target.value)}
                      placeholder="YYYY-MM-DD hh:mm:ss"
                      className="border border-gray-300 rounded px-2.5 py-1.5 focus:outline-none focus:border-[#0052d9] focus:ring-1 focus:ring-[#0052d9]/30 bg-white font-mono"
                    />
                  </div>
                  {/* activateTime */}
                  <div className="flex flex-col space-y-1">
                    <label className="font-semibold text-gray-700">激活时间:</label>
                    <input 
                      type="text" 
                      value={activateTime} 
                      onChange={e => setActivateTime(e.target.value)}
                      placeholder="YYYY-MM-DD hh:mm:ss"
                      className="border border-gray-300 rounded px-2.5 py-1.5 focus:outline-none focus:border-[#0052d9] focus:ring-1 focus:ring-[#0052d9]/30 bg-white font-mono"
                    />
                  </div>
                  {/* dataUsed */}
                  <div className="flex flex-col space-y-1">
                    <label className="font-semibold text-gray-700">本月流量已用 (MB):</label>
                    <input 
                      type="number" 
                      value={dataUsed} 
                      onChange={e => setDataUsed(Number(e.target.value))}
                      placeholder="0"
                      className="border border-gray-300 rounded px-2.5 py-1.5 focus:outline-none focus:border-[#0052d9] focus:ring-1 focus:ring-[#0052d9]/30 bg-white font-mono"
                    />
                  </div>
                  {/* smsUsed */}
                  <div className="flex flex-col space-y-1">
                    <label className="font-semibold text-gray-700">本月短信已用量 (条):</label>
                    <input 
                      type="number" 
                      value={smsUsed} 
                      onChange={e => setSmsUsed(Number(e.target.value))}
                      placeholder="0"
                      className="border border-gray-300 rounded px-2.5 py-1.5 focus:outline-none focus:border-[#0052d9] focus:ring-1 focus:ring-[#0052d9]/30 bg-white font-mono"
                    />
                  </div>
                  {/* Upper SIM Category Parent Selection */}
                  <div className="col-span-2 flex flex-col space-y-1">
                    <label className="font-semibold text-gray-700">上级关联SIM卡号:</label>
                    <select
                      value={parentId}
                      onChange={(e) => setParentId(e.target.value)}
                      disabled={!!editingItem} // disabled in child edit to prevent recursive loop issues in simplicity
                      className="border border-gray-300 rounded px-2.5 py-1.5 focus:outline-none focus:border-[#0052d9] focus:ring-1 focus:ring-[#0052d9]/40 bg-white"
                    >
                      <option value="">独立项 (顶级)</option>
                      {flatParentOptions
                        .filter(o => !editingItem || o.id !== editingItem.id) // exclude self
                        .map(option => (
                          <option key={option.id} value={option.id}>
                            {option.name}
                          </option>
                        ))}
                    </select>
                  </div>
                  {/* remark */}
                  <div className="col-span-2 flex flex-col space-y-1">
                    <label className="font-semibold text-gray-700">备注:</label>
                    <textarea
                      value={remark}
                      onChange={(e) => setRemark(e.target.value)}
                      placeholder="请输入描述备注..."
                      rows={2}
                      className="border border-gray-300 rounded px-2.5 py-1.5 focus:outline-none focus:border-[#0052d9] focus:ring-1 focus:ring-[#0052d9]/40 bg-white resize-none"
                    />
                  </div>
                </div>
              ) : (
                /* Standard Dictionary Fields */
                <div className="space-y-4">
                  {/* Dict Name */}
                  <div className="grid grid-cols-4 items-center gap-3">
                    <label className="text-right font-medium text-gray-700">
                      <span className="text-red-500 mr-1">*</span>{modalLabels.name}:
                    </label>
                    <input
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder={modalLabels.namePlaceholder}
                      className="col-span-3 border border-gray-300 rounded px-3 py-1.5 focus:outline-none focus:border-[#0052d9] focus:ring-1 focus:ring-[#0052d9]/40 bg-white"
                    />
                  </div>

                  {/* Dict Code */}
                  <div className="grid grid-cols-4 items-center gap-3">
                    <label className="text-right font-medium text-gray-700">
                      <span className="text-red-500 mr-1">*</span>{modalLabels.code}:
                    </label>
                    <input
                      type="text"
                      value={code}
                      onChange={(e) => setCode(e.target.value)}
                      placeholder={modalLabels.codePlaceholder}
                      disabled={!!editingItem} // typically keys/codes are immutable or hard to change
                      className={`col-span-3 border border-gray-300 rounded px-3 py-1.5 focus:outline-none focus:border-[#0052d9] focus:ring-1 focus:ring-[#0052d9]/40 bg-white ${
                        editingItem ? 'bg-gray-100 text-gray-500 cursor-not-allowed' : ''
                      }`}
                    />
                  </div>

                  {/* Parent Selection */}
                  <div className="grid grid-cols-4 items-center gap-3">
                    <label className="text-right font-medium text-gray-700">上级{modalLabels.title}:</label>
                    <select
                      value={parentId}
                      onChange={(e) => setParentId(e.target.value)}
                      disabled={!!editingItem} // disabled in child edit to prevent recursive loop issues in simplicity
                      className="col-span-3 border border-gray-300 rounded px-3 py-1.5 focus:outline-none focus:border-[#0052d9] focus:ring-1 focus:ring-[#0052d9]/40 bg-white"
                    >
                      <option value="">独立项 (顶级)</option>
                      {flatParentOptions
                        .filter(o => !editingItem || o.id !== editingItem.id) // exclude self
                        .map(option => (
                          <option key={option.id} value={option.id}>
                            {option.name}
                          </option>
                        ))}
                    </select>
                  </div>

                  {/* Status Selector */}
                  <div className="grid grid-cols-4 items-center gap-3">
                    <label className="text-right font-medium text-gray-700">状态:</label>
                    <div className="col-span-3 flex items-center space-x-6">
                      <label className="flex items-center space-x-1.5 cursor-pointer">
                        <input
                          type="radio"
                          name="status"
                          checked={status === '正常'}
                          onChange={() => setStatus('正常')}
                          className="cursor-pointer text-[#0052d9] focus:ring-[#0052d9]"
                        />
                        <span>正常</span>
                      </label>
                      <label className="flex items-center space-x-1.5 cursor-pointer">
                        <input
                          type="radio"
                          name="status"
                          checked={status === '停用'}
                          onChange={() => setStatus('停用')}
                          className="cursor-pointer text-[#0052d9] focus:ring-[#0052d9]"
                        />
                        <span>停用</span>
                      </label>
                    </div>
                  </div>

                  {/* Sort Order */}
                  <div className="grid grid-cols-4 items-center gap-3">
                    <label className="text-right font-medium text-gray-700">{modalLabels.sortLabel}:</label>
                    <input
                      type="number"
                      value={sort}
                      onChange={(e) => setSort(Number(e.target.value))}
                      placeholder={modalLabels.sort}
                      className="col-span-3 border border-gray-300 rounded px-3 py-1.5 focus:outline-none focus:border-[#0052d9] focus:ring-1 focus:ring-[#0052d9]/40 bg-white"
                    />
                  </div>

                  {/* Remark */}
                  <div className="grid grid-cols-4 items-start gap-3">
                    <label className="text-right font-medium text-gray-700 pt-1">备注:</label>
                    <textarea
                      value={remark}
                      onChange={(e) => setRemark(e.target.value)}
                      placeholder="请输入描述备注..."
                      rows={3}
                      className="col-span-3 border border-gray-300 rounded px-3 py-1.5 focus:outline-none focus:border-[#0052d9] focus:ring-1 focus:ring-[#0052d9]/40 bg-white resize-none"
                    />
                  </div>
                </div>
              )}

              {/* Buttons */}
              <div className="flex justify-end space-x-2 pt-4 border-t border-gray-100">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-1.5 rounded border border-gray-300 text-gray-700 hover:bg-gray-50 transition-colors cursor-pointer text-[12px] font-medium"
                >
                  取消
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 rounded bg-[#0052d9] text-white hover:bg-[#0047bf] transition-colors shadow-sm cursor-pointer text-[12px] font-medium"
                >
                  确定
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
