/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef } from 'react';
import { 
  X, 
  Upload, 
  FileText, 
  CheckCircle, 
  AlertCircle, 
  AlertTriangle,
  Info
} from 'lucide-react';
import * as XLSX from 'xlsx';
import ExcelJS from 'exceljs';
import { DictItem, GLOBAL_COUNTRIES } from '../types';

interface SIMImportModalProps {
  isOpen: boolean;
  onClose: () => void;
  onImport: (newItems: DictItem[]) => void;
  addToast: (msg: string, type: 'success' | 'error' | 'info') => void;
}

export function SIMImportModal({ isOpen, onClose, onImport, addToast }: SIMImportModalProps) {
  const [dragActive, setDragActive] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [pasteText, setPasteText] = useState('');
  const [parsedRows, setParsedRows] = useState<any[]>([]);
  const [activeTab, setActiveTab] = useState<'upload' | 'paste'>('upload');
  
  const fileInputRef = useRef<HTMLInputElement>(null);

  if (!isOpen) return null;

  // Handles drag behavior
  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  // Modern grid processing system used for both CSV & Excel files
  const processGridData = (grid: any[][]) => {
    const records: any[] = [];
    
    for (let i = 0; i < grid.length; i++) {
      const row = grid[i];
      if (!row || row.length === 0) continue;
      
      // If the first line resembles standard header names, skip it
      if (i === 0) {
        const firstRowStr = row.map(cell => String(cell || '').trim()).join(',');
        if (
          firstRowStr.includes('MSISDN') || 
          firstRowStr.includes('msisdn') || 
          firstRowStr.includes('所属国家') ||
          firstRowStr.includes('用户') ||
          firstRowStr.includes('卡状态')
        ) {
          continue;
        }
      }

      // Convert cells to strings or numbers safely
      const parts = row.map(cell => {
        if (cell === null || cell === undefined) return '';
        return String(cell).trim();
      });

      // Avoid processing completely empty rows
      if (parts.every(p => p === '')) continue;

      // Map to SIM record structure
      // Format match: 所属国家, 用户ID, MSISDN, ICCID, IMSI, 运营商, 卡状态, 开卡时间, 激活时间, 本月流量已用(MB), 本月短信已用量(条), 备注
      const country = parts[0] || '中国';
      const userId = parts[1] || `U-${Math.floor(100000 + Math.random() * 900000)}`;
      const msisdn = parts[2] || ''; // MSISDN IS REQUIRED
      const iccid = parts[3] || `8986040000${Math.floor(100000000 + Math.random() * 900000000)}`;
      const imsi = parts[4] || `460040${Math.floor(100000000 + Math.random() * 900000000)}`;
      const operator = parts[5] || '中国移动';
      const rawStatus = parts[6] || '待激活';
      
      // Standardize status
      let simStatus: '已激活' | '停机' | '测试期' | '库存期' | '待激活' = '待激活';
      const statusOptions = ['已激活', '停机', '测试期', '库存期', '待激活'];
      if (statusOptions.includes(rawStatus)) {
        simStatus = rawStatus as any;
      }

      const openTime = parts[7] || new Date().toISOString().replace('T', ' ').substring(0, 19);
      const activateTime = parts[8] || (simStatus === '已激活' ? new Date().toISOString().replace('T', ' ').substring(0, 19) : '-');
      const dataUsed = parseFloat(parts[9]) || 0.0;
      const smsUsed = parseInt(parts[10]) || 0;
      const remark = parts[11] || '';

      records.push({
        country,
        userId,
        msisdn,
        iccid,
        imsi,
        operator,
        simStatus,
        openTime,
        activateTime,
        dataUsed,
        smsUsed,
        remark,
        isValid: !!msisdn, // MSISDN is required
        error: !msisdn ? 'MSISDN号为必填项' : null
      });
    }

    setParsedRows(records);
  };

  // Simulates reading or parses file content
  const processCSVContent = (text: string) => {
    const lines = text.split('\n');
    const grid: any[][] = [];
    
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i].trim();
      if (!line) continue;
      
      // Parse CSV or tab-separated values
      let parts = line.split(/[,\t]+/);
      
      // Clean up string wrapping
      parts = parts.map(part => part.trim().replace(/^["']|["']$/g, ''));
      grid.push(parts);
    }

    processGridData(grid);
  };

  // Handles both CSV, TXT text reading and Excel reading
  const processFile = (file: File) => {
    const fileExtension = file.name.split('.').pop()?.toLowerCase();
    
    if (fileExtension === 'xlsx' || fileExtension === 'xls') {
      const reader = new FileReader();
      reader.onload = (e) => {
        try {
          const data = new Uint8Array(e.target?.result as ArrayBuffer);
          const workbook = XLSX.read(data, { type: 'array' });
          const firstSheetName = workbook.SheetNames[0];
          const worksheet = workbook.Sheets[firstSheetName];
          
          // Parse sheet content to double array grid
          const grid: any[][] = XLSX.utils.sheet_to_json(worksheet, { header: 1 });
          processGridData(grid);
          addToast(`解析 Excel「${file.name}」成功`, 'success');
        } catch (err: any) {
          addToast(`读取 Excel 失败: ${err.message || err}`, 'error');
        }
      };
      reader.readAsArrayBuffer(file);
    } else {
      // CSV or TXT file types
      const reader = new FileReader();
      reader.onload = (event) => {
        const text = event.target?.result as string;
        processCSVContent(text);
        addToast(`解析 CSV「${file.name}」成功`, 'success');
      };
      reader.readAsText(file);
    }
  };

  // Triggered when file is dropped
  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const file = e.dataTransfer.files[0];
      setSelectedFile(file);
      processFile(file);
    }
  };

  // Triggered when file is chosen via file explorer
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setSelectedFile(file);
      processFile(file);
    }
  };

  // Handles pasting text change
  const handlePasteChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const text = e.target.value;
    setPasteText(text);
    processCSVContent(text);
  };

  // Download programmatic CSV files
  const downloadCSVTemplate = () => {
    const headers = ['所属国家', '用户ID', 'MSISDN(必填)', 'ICCID', 'IMSI', '运营商', '卡状态(已激活/停机/测试期/库存期/待激活)', '开卡时间', '激活时间', '本月流量已用(MB)', '本月短信已用量(条)', '备注'];
    const row1 = ['中国', 'U-827392', '14400112233', '8986040000100000213', '460040001000021', '中国移动', '已激活', '2026-05-18 10:00:00', '2026-05-18 10:05:00', '150.5', '5', '行政部测试卡'];
    const row2 = ['日本', 'U-112349', '14400112244', '8986040000100000214', '440200123999122', 'SoftBank', '待激活', '2026-05-20 12:00:00', '-', '0', '0', '研发开发备用'];
    
    const csvContent = [
      headers.join(','),
      row1.join(','),
      row2.join(',')
    ].join('\n');
    
    // Add UTF-8 BOM so Excel opens it with proper Chinese character formats
    const blob = new Blob(['\uFEFF' + csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', 'SIM_Import_Template.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    addToast('CSV 导入模板下载成功！', 'success');
  };

  // Download programmatic Excel xlsx files
  const downloadExcelTemplate = async () => {
    try {
      const workbook = new ExcelJS.Workbook();
      const worksheet = workbook.addWorksheet('SIM卡导入模板');
      
      // Add a hidden data source worksheet for the dropdown lists
      const dataSheet = workbook.addWorksheet('CountriesData_Hidden');
      dataSheet.state = 'hidden';

      // Write national countries to the hidden sheet
      GLOBAL_COUNTRIES.forEach((c, idx) => {
        dataSheet.getCell(`A${idx + 1}`).value = c;
      });

      // Configure worksheet columns with optimal aesthetic padding
      worksheet.columns = [
        { header: '所属国家', key: 'country', width: 16 },
        { header: '用户ID', key: 'userId', width: 14 },
        { header: 'MSISDN(必填)', key: 'msisdn', width: 20 },
        { header: 'ICCID', key: 'iccid', width: 25 },
        { header: 'IMSI', key: 'imsi', width: 20 },
        { header: '运营商', key: 'operator', width: 14 },
        { header: '卡状态(已激活/停机/测试期/库存期/待激活)', key: 'simStatus', width: 38 },
        { header: '开卡时间', key: 'openTime', width: 22 },
        { header: '激活时间', key: 'activateTime', width: 22 },
        { header: '本月流量已用(MB)', key: 'dataUsed', width: 18 },
        { header: '本月短信已用量(条)', key: 'smsUsed', width: 18 },
        { header: '备注', key: 'remark', width: 28 },
      ];

      // Add sample records
      worksheet.addRow(['中国', 'U-827392', '14400112233', '8986040000100000213', '460040001000021', '中国移动', '已激活', '2026-05-18 10:00:00', '2026-05-18 10:05:00', 150.5, 5, '行政部测试卡']);
      worksheet.addRow(['日本', 'U-112349', '14400112244', '8986040000100000214', '440200123999122', 'SoftBank', '待激活', '2026-05-20 12:00:00', '-', 0, 0, '研发开发备用']);

      // Setup data validation drop downs for columns A (Country) and G (Card Status) up to 200 rows
      for (let i = 2; i <= 200; i++) {
        // Country dropdown referencing our hidden dictionary
        worksheet.getCell(`A${i}`).dataValidation = {
          type: 'list',
          allowBlank: true,
          formulae: [`CountriesData_Hidden!$A$1:$A$${GLOBAL_COUNTRIES.length}`],
          showErrorMessage: true,
          errorTitle: '选择错误',
          error: '请选择合法的国家名称之一！'
        };

        // Status dropdown of valid status list
        worksheet.getCell(`G${i}`).dataValidation = {
          type: 'list',
          allowBlank: true,
          formulae: ['"已激活,停机,测试期,库存期,待激活"'],
          showErrorMessage: true,
          errorTitle: '状态错误',
          error: '请输入或选择正确的卡状态，例如 "已激活"、"待激活" 等。'
        };
      }

      // Generate the binary buffer and emit the blob for browser trigger
      const buffer = await workbook.xlsx.writeBuffer();
      const blob = new Blob([buffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
      
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', 'SIM_Import_Template.xlsx');
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
      addToast('Excel 导入模板下载成功！支持全球国家及状态下拉选择。', 'success');
    } catch (err: any) {
      addToast(`生成 Excel 模板失败: ${err.message || err}`, 'error');
    }
  };

  // Handles demo templates import for super fast validation
  const insertMockTemplateData = () => {
    const mockCSV = `中国,U-341392,14400199123,8986040000500123999,460040123999011,中国移动,已激活,2026-05-18 10:00:00,2026-05-18 10:05:22,512.4,4,网络性能测试卡
日本,U-112349,,8986040000500123000,440200123999122,SoftBank,待激活,2026-05-20 12:00:00,-,0,0,未分配备用
新加坡,U-782103,14400188456,8986040000500123888,525010123999333,Singtel,测试期,2026-05-19 14:00:00,2026-05-19 14:15:00,45.2,1,亚太商务出差卡`;
    setPasteText(mockCSV);
    processCSVContent(mockCSV);
    addToast('已载入示例导入模版数据', 'info');
  };

  // Triggers main import function in App.tsx
  const handleExecuteImport = () => {
    if (parsedRows.length === 0) {
      addToast('无可导入的数据项', 'error');
      return;
    }

    const validRows = parsedRows.filter(r => r.isValid);
    const invalidCount = parsedRows.length - validRows.length;

    if (validRows.length === 0) {
      addToast('导入数据中所有记录缺少有效的必填项[MSISDN]', 'error');
      return;
    }

    // Convert parsed valid rows into App.tsx fully compatible DictItem structures
    const itemsToInsert: DictItem[] = validRows.map((v, i) => ({
      id: `sim-imported-${Date.now()}-${i}`,
      name: v.iccid, // Keeps compatibility maps name to ICCID
      code: v.msisdn, // Keeps compatibility maps code to MSISDN
      status: v.simStatus === '停机' ? '停用' : '正常',
      sort: 50,
      remark: `批量导入（${v.operator || '运营商'}）`,
      country: v.country,
      userId: v.userId,
      msisdn: v.msisdn,
      iccid: v.iccid,
      imsi: v.imsi,
      operator: v.operator,
      simStatus: v.simStatus,
      openTime: v.openTime,
      activateTime: v.activateTime,
      dataUsed: v.dataUsed,
      smsUsed: v.smsUsed,
      children: []
    }));

    onImport(itemsToInsert);
    
    if (invalidCount > 0) {
      addToast(`成功导入 ${validRows.length} 条记录，过滤了 ${invalidCount} 条无效记录（MSISDN为空）`, 'success');
    } else {
      addToast(`成功导入 ${validRows.length} 条SIM卡记录！`, 'success');
    }
    
    resetState();
    onClose();
  };

  const resetState = () => {
    setSelectedFile(null);
    setPasteText('');
    setParsedRows([]);
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4 transition-all animate-fade-in backdrop-blur-xs">
      <div className="bg-white rounded shadow-xl w-full max-w-4xl max-h-[90vh] flex flex-col border border-gray-150 overflow-hidden text-gray-800">
        
        {/* Modal Header */}
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-gray-100 bg-[#fbfbfb]">
          <div className="flex items-center space-x-2">
            <Upload className="w-4 h-4 text-[#0052d9]" />
            <span className="text-[14px] font-semibold text-gray-800">SIM卡批量数据导入</span>
          </div>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 cursor-pointer">
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="flex-1 p-5 overflow-y-auto space-y-4">
          
          {/* Important Info Alert Box */}
          <div className="bg-blue-50/70 border-l-[3px] border-[#0052d9] p-3.5 text-[12px] text-gray-700 space-y-2 rounded-r animate-fade-in">
            <div className="flex items-center justify-between border-b border-blue-150 pb-2 flex-wrap gap-2">
              <div className="flex items-center space-x-1 font-semibold text-[#0052d9]">
                <Info className="w-3.5 h-3.5 animate-pulse" />
                <span>SIM卡数据导入规则 & 模板下载</span>
              </div>
              <div className="flex items-center space-x-3.5 text-[11px] font-medium bg-[#0052d9]/5 px-2.5 py-1 rounded border border-[#0052d9]/10">
                <span className="text-[#0052d9] font-semibold">📥 快速模板下载:</span>
                <button 
                  onClick={downloadExcelTemplate}
                  className="text-[#0052d9] hover:text-[#0047bf] hover:underline cursor-pointer flex items-center space-x-0.5 font-bold"
                >
                  Excel 格式 (.xlsx)
                </button>
                <span className="text-gray-300">|</span>
                <button 
                  onClick={downloadCSVTemplate}
                  className="text-[#0052d9] hover:text-[#0047bf] hover:underline cursor-pointer flex items-center space-x-0.5 font-bold"
                >
                  CSV 格式 (.csv)
                </button>
              </div>
            </div>
            <p className="leading-relaxed">
              导入文件应当包含以下格式列（对应列表各展现字段）。支持 <strong>Excel (.xlsx, .xls)</strong>、<strong>CSV 格式</strong> 或制表符 (Tab) 分隔的文本文件。
            </p>
            <div className="bg-white/80 p-2 font-mono text-[11px] text-gray-600 rounded border border-blue-100 overflow-x-auto select-all leading-normal whitespace-normal sm:whitespace-nowrap">
              所属国家, 用户ID, <span className="text-red-600 font-bold">MSISDN(必填)</span>, ICCID, IMSI, 运营商, 卡状态(已激活/停机/测试期/库存期/待激活), 开卡时间, 激活时间, 本月流量已用(MB), 本月短信已用量(条), 备注
            </div>
            <div className="flex items-center justify-between pt-1 flex-wrap gap-2 text-[11px]">
              <span className="text-gray-500">
                提示: 第一行若检测为列头会自动予以忽略。<strong>MSISDN 字段为核心必填键</strong>，若解析为空则该行无法被导入。
              </span>
              <button 
                onClick={insertMockTemplateData}
                className="text-[#0052d9] hover:underline font-semibold cursor-pointer text-[11.5px] underline decoration-dotted shrink-0"
              >
                💡 快速载入网页示例测试数据
              </button>
            </div>
          </div>

          {/* Tab Navigation */}
          <div className="flex border-b border-gray-200 text-[12.5px] font-medium">
            <button
              onClick={() => { setActiveTab('upload'); resetState(); }}
              className={`px-4 py-2 border-b-2 cursor-pointer transition-all ${
                activeTab === 'upload' 
                  ? 'border-[#0052d9] text-[#0052d9] font-semibold bg-[#fafbfe]' 
                  : 'border-transparent text-gray-500 hover:text-gray-800'
              }`}
            >
              📂 上传本地模板文件 (Excel / CSV)
            </button>
            <button
              onClick={() => { setActiveTab('paste'); resetState(); }}
              className={`px-4 py-2 border-b-2 cursor-pointer transition-all ${
                activeTab === 'paste' 
                  ? 'border-[#0052d9] text-[#0052d9] font-semibold bg-[#fafbfe]' 
                  : 'border-transparent text-gray-500 hover:text-gray-800'
              }`}
            >
              📝 直接复制粘贴文本 (CSV格式)
            </button>
          </div>

          {/* Upload panel */}
          {activeTab === 'upload' && (
            <div className="space-y-3">
              <div
                onDragEnter={handleDrag}
                onDragOver={handleDrag}
                onDragLeave={handleDrag}
                onDrop={handleDrop}
                onClick={() => fileInputRef.current?.click()}
                className={`border-2 border-dashed rounded-lg p-8 flex flex-col items-center justify-center cursor-pointer transition-colors min-h-[160px] ${
                  dragActive 
                    ? 'border-[#0052d9] bg-[#0052d9]/5' 
                    : 'border-gray-300 bg-neutral-50 hover:bg-neutral-100/60'
                }`}
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".xlsx,.xls,.csv,.txt"
                  onChange={handleFileChange}
                  className="hidden"
                />
                
                <Upload className="w-8 h-8 text-gray-400 mb-2.5" />
                
                {selectedFile ? (
                  <div className="text-center">
                    <p className="text-[13px] font-semibold text-gray-800">{selectedFile.name}</p>
                    <p className="text-[11px] text-gray-400 mt-0.5">{(selectedFile.size / 1024).toFixed(2)} KB • 读取与解析完成</p>
                  </div>
                ) : (
                  <div className="text-center space-y-1">
                    <p className="text-[13px] font-semibold text-gray-700">将您的 Excel (.xlsx, .xls) 或 CSV/TXT 模板文件拖拽至此处</p>
                    <p className="text-[11px] text-gray-400">或者点击浏览本地目录上传文件</p>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Paste panel */}
          {activeTab === 'paste' && (
            <div className="space-y-1.5">
              <label className="text-[12px] font-semibold text-gray-700 flex items-center justify-between">
                <span>粘贴CSV格式文本数据 (支持半角逗号分隔、也可以直接粘贴Excel多行区域)</span>
                <span className="text-[11px] text-gray-400 font-normal">格式: 所属国家,用户ID,MSISDN,...</span>
              </label>
              <textarea
                value={pasteText}
                onChange={handlePasteChange}
                placeholder="例如:&#10;中国,U-341392,14400199123,8986040000500123999,460040123999011,中国移动,已激活,2026-05-18 10:00:00,2026-05-18 10:05:00,1024,10"
                className="w-full h-32 border border-gray-300 rounded p-2.5 focus:outline-none focus:border-[#0052d9] text-[11.5px] font-mono bg-white placeholder-gray-300 resize-none leading-relaxed"
              />
            </div>
          )}

          {/* Validator Live Preview Panel */}
          {parsedRows.length > 0 && (
            <div className="space-y-2 pt-1 border-t border-gray-100">
              <div className="flex items-center justify-between">
                <span className="text-[12px] font-bold text-gray-800 flex items-center gap-1.5">
                  <span>实时解析预览 ({parsedRows.length} 条记录)</span>
                  <span className="text-[11px] font-normal text-gray-400">
                    解析出 {parsedRows.filter(r => r.isValid).length} 条合规
                  </span>
                </span>
                <button 
                  onClick={() => setParsedRows([])} 
                  className="text-xs text-red-500 hover:underline cursor-pointer"
                >
                  清空解析结果
                </button>
              </div>

              {/* Parsed records table */}
              <div className="border border-gray-200 rounded max-h-56 overflow-auto bg-neutral-50/50">
                <table className="w-full text-left text-[11px] border-collapse">
                  <thead>
                    <tr className="bg-gray-100 text-gray-600 border-b border-gray-200 sticky top-0 font-medium">
                      <th className="px-3 py-2 font-semibold">校验结果</th>
                      <th className="px-2 py-2 font-semibold">国家</th>
                      <th className="px-2 py-2 font-semibold">用户ID</th>
                      <th className="px-2 py-2 font-semibold">MSISDN (核心必填)</th>
                      <th className="px-2 py-2 font-semibold">ICCID</th>
                      <th className="px-2 py-2 font-semibold">运营商</th>
                      <th className="px-2 py-2 font-semibold">状态</th>
                      <th className="px-2 py-2 font-semibold">开卡时间</th>
                      <th className="px-2 py-2 font-semibold">已用流量</th>
                      <th className="px-2 py-2 font-semibold">备注</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-150 bg-white">
                    {parsedRows.map((row, idx) => (
                      <tr key={idx} className={row.isValid ? "hover:bg-neutral-50" : "bg-red-50/35 hover:bg-red-50/50"}>
                        <td className="px-3 py-2 whitespace-nowrap">
                          {row.isValid ? (
                            <span className="inline-flex items-center px-1.5 py-0.2 rounded text-[10px] font-medium bg-emerald-50 text-emerald-600 border border-emerald-100 gap-1">
                              <CheckCircle className="w-2.5 h-2.5" />
                              <span>验证通过</span>
                            </span>
                          ) : (
                            <span className="inline-flex items-center px-1.5 py-0.2 rounded text-[10px] font-medium bg-red-50 text-red-600 border border-red-100 gap-1" title={row.error}>
                              <AlertCircle className="w-2.5 h-2.5" />
                              <span>缺少MSISDN</span>
                            </span>
                          )}
                        </td>
                        <td className="px-2 py-2 text-gray-700 font-medium">{row.country}</td>
                        <td className="px-2 py-2 text-gray-500">{row.userId}</td>
                        <td className="px-2 py-2 font-bold font-mono text-[#0052d9]">{row.msisdn || <span className="text-red-500 font-bold italic">(Null)</span>}</td>
                        <td className="px-2 py-2 font-mono text-gray-400">{row.iccid}</td>
                        <td className="px-2 py-2 text-gray-500">{row.operator}</td>
                        <td className="px-2 py-2 whitespace-nowrap">
                          <span className={`px-1 rounded text-[10px] ${
                            row.simStatus === '已激活' ? 'bg-blue-50 text-blue-600' : 'bg-gray-100 text-gray-500'
                          }`}>
                            {row.simStatus}
                          </span>
                        </td>
                        <td className="px-2 py-2 text-gray-400 whitespace-nowrap">{row.openTime}</td>
                        <td className="px-2 py-2 text-gray-600 align-right font-mono">{row.dataUsed} MB</td>
                        <td className="px-2 py-2 text-gray-500 truncate max-w-[120px]" title={row.remark}>{row.remark || '-'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

        </div>

        {/* Modal Footer */}
        <div className="px-5 py-3 border-t border-gray-100 flex items-center justify-between bg-[#fbfbfb]">
          <span className="text-[11px] text-gray-400">
            * 校验成功后可选择一键导入。
          </span>
          <div className="flex items-center space-x-2">
            <button
              onClick={onClose}
              className="px-4 py-1.5 border border-gray-300 rounded text-gray-700 bg-white hover:bg-gray-50 text-[12px] font-medium transition-colors cursor-pointer"
            >
              取消
            </button>
            <button
              onClick={handleExecuteImport}
              disabled={parsedRows.length === 0 || parsedRows.filter(r => r.isValid).length === 0}
              className={`px-4 py-1.5 text-white rounded text-[12px] font-medium transition-all shadow-sm flex items-center space-x-1 ${
                parsedRows.length > 0 && parsedRows.filter(r => r.isValid).length > 0
                  ? 'bg-[#0052d9] hover:bg-[#0047bf] cursor-pointer'
                  : 'bg-gray-300 text-gray-400 cursor-not-allowed shadow-none'
              }`}
            >
              <CheckCircle className="w-3.5 h-3.5 mr-0.5" />
              <span>确认清洗并导入</span>
            </button>
          </div>
        </div>

      </div>
    </div>
  );
}
