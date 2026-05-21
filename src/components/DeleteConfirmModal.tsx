/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { AlertTriangle, X } from 'lucide-react';

interface DeleteConfirmModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  itemName: string;
}

export const DeleteConfirmModal: React.FC<DeleteConfirmModalProps> = ({
  isOpen,
  onClose,
  onConfirm,
  itemName
}) => {
  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.4 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-black/60 cursor-pointer"
          />

          {/* Modal box */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: -20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            className="bg-white rounded-md shadow-2xl border border-gray-150 w-full max-w-sm z-10 overflow-hidden text-gray-800"
          >
            {/* Header */}
            <div className="flex items-center justify-between px-4 py-3 bg-[#fff7f0] border-b border-[#ffe8d6]">
              <div className="flex items-center space-x-2 text-amber-600 font-semibold text-[13px]">
                <AlertTriangle className="w-[17px] h-[17px]" />
                <span>确认删除</span>
              </div>
              <button
                onClick={onClose}
                className="text-gray-400 hover:text-gray-600 rounded-full p-0.5 hover:bg-black/5 transition-all cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Body */}
            <div className="p-5 text-[12.5px] text-gray-600">
              <span className="leading-relaxed">
                您确定要删除字典属性 <strong className="text-gray-900 font-semibold">"{itemName}"</strong> 吗？
                此操作将永久移除该数据，且不可撤销。
              </span>
            </div>

            {/* Footer */}
            <div className="flex justify-end space-x-2 p-3 bg-gray-50 border-t border-gray-100">
              <button
                onClick={onClose}
                className="px-3.5 py-1.5 rounded border border-gray-300 text-gray-700 bg-white hover:bg-gray-50 transition-colors text-[12px] cursor-pointer"
              >
                取消
              </button>
              <button
                onClick={() => {
                  onConfirm();
                  onClose();
                }}
                className="px-3.5 py-1.5 rounded bg-red-600 hover:bg-red-700 text-white transition-colors text-[12px] font-medium shadow-sm cursor-pointer"
              >
                要，确认删除
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
