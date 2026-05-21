/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { DictItem, MenuItem, TabItem } from './types';

// SIM卡管理数据
export const INITIAL_SIMS: DictItem[] = [
  {
    id: 'sim-1',
    name: '8986040000100000213', // Keeps compatibility
    code: '14400100234', // Keeps compatibility
    status: '正常',
    sort: 45,
    remark: '车载智联终端主卡',
    country: '中国',
    userId: 'U-827392',
    msisdn: '14400100234',
    iccid: '8986040000100000213',
    imsi: '460040001000021',
    operator: '中国移动',
    simStatus: '已激活',
    openTime: '2026-01-10 12:00:00',
    activateTime: '2026-01-11 08:30:15',
    dataUsed: 4256.4,
    smsUsed: 12,
    children: [
      {
        id: 'sim-1-child-1',
        name: '8986040000100000214',
        code: '14400100235',
        status: '正常',
        sort: 15,
        remark: '车载副仪表附属检测卡',
        country: '中国',
        userId: 'U-827392-SUB',
        msisdn: '14400100235',
        iccid: '8986040000100000214',
        imsi: '460040001000022',
        operator: '中国移动',
        simStatus: '已激活',
        openTime: '2026-01-10 12:00:00',
        activateTime: '2026-01-11 08:45:30',
        dataUsed: 1024.0,
        smsUsed: 3,
        parentId: 'sim-1'
      }
    ]
  },
  {
    id: 'sim-2',
    name: '8986040000100000456',
    code: '14400100567',
    status: '正常',
    sort: 120,
    remark: '智能物流集装箱跟踪器',
    country: '日本',
    userId: 'U-910243',
    msisdn: '14400100567',
    iccid: '8986040000100000456',
    imsi: '440200001234567',
    operator: 'SoftBank',
    simStatus: '测试期',
    openTime: '2026-04-01 10:15:00',
    activateTime: '2026-04-02 11:20:00',
    dataUsed: 128.5,
    smsUsed: 1,
    children: []
  },
  {
    id: 'sim-3',
    name: '8986040000100000789',
    code: '14400100890',
    status: '停用',
    sort: 0,
    remark: '到期未续费自动关停设备',
    country: '新加坡',
    userId: 'U-452109',
    msisdn: '14400100890',
    iccid: '8986040000100000789',
    imsi: '525010009876543',
    operator: 'Singtel',
    simStatus: '停机',
    openTime: '2025-05-15 09:00:00',
    activateTime: '2025-05-16 10:00:00',
    dataUsed: 0.0,
    smsUsed: 0,
    children: []
  },
  {
    id: 'sim-4',
    name: '8986040000100012345',
    code: '14400100999',
    status: '正常',
    sort: 10,
    remark: '新出库待分发设备卡',
    country: '德国',
    userId: 'U-129384',
    msisdn: '14400100999',
    iccid: '8986040000100012345',
    imsi: '262010001112223',
    operator: 'Deutsche Telekom',
    simStatus: '库存期',
    openTime: '2026-05-10 16:45:00',
    activateTime: '-',
    dataUsed: 0.0,
    smsUsed: 0,
    children: []
  }
];

// 流量池管理数据
export const INITIAL_POOLS: DictItem[] = [
  {
    id: 'pool-1',
    name: '亚太共享流量池-A',
    code: 'pool_apac_shared_a',
    status: '正常',
    sort: 72,
    remark: '预设警戒阈值 85%',
    children: [
      {
        id: 'pool-1-1',
        name: '中日韩5G高速专网片区',
        code: 'subpool_ne_asia',
        status: '正常',
        sort: 85,
        remark: '覆盖亚太北部合作运营商集群',
        parentId: 'pool-1'
      }
    ]
  },
  {
    id: 'pool-2',
    name: '欧美跨国漫游流量池-B',
    code: 'pool_western_shared_b',
    status: '正常',
    sort: 34,
    remark: '预设警戒阈值 90%',
    children: []
  }
];

// 短信控制数据
export const INITIAL_SMS: DictItem[] = [
  {
    id: 'sms-1',
    name: '全球多语言短信分发信道',
    code: 'gate_global_sms_v3',
    status: '正常',
    sort: 15000,
    remark: '包含验证码、报警消息实时推送服务',
    children: []
  },
  {
    id: 'sms-2',
    name: '窄带物联网高频控制信道',
    code: 'gate_nb_iot_control',
    status: '正常',
    sort: 5000,
    remark: '供工业电表/水表终端周期唤醒短信使用',
    children: []
  }
];

// B2B2C运营后台数据
export const INITIAL_B2B2C: DictItem[] = [
  {
    id: 'b-1',
    name: '百度智行联合车队服务',
    code: 'coop_baidu_carfleet',
    status: '正常',
    sort: 45,
    remark: '专人对接: 李经理 (13800000000)',
    children: []
  },
  {
    id: 'b-2',
    name: '美团智能配送箱终端网',
    code: 'coop_meituan_box',
    status: '正常',
    sort: 60,
    remark: '专人对接: 王经理 (13900000000)',
    children: []
  }
];

export const TOP_NAV_ITEMS = [
  { name: '全球服务中心', key: 'global_services_top', active: true },
  { name: 'B2B2C综合后台', key: 'b2b2c_top' },
  { name: '管理与审计', key: 'audit_top' }
];

export const SIDEBAR_MENU_ITEMS: MenuItem[] = [
  {
    name: '全球服务',
    key: 'global_services_left',
    icon: 'Globe',
    children: [
      { name: 'SIM卡管理', key: 'global_sim_mgmt' },
      { name: '流量池管理', key: 'global_pool_mgmt' },
      { name: '短信控制', key: 'global_sms_ctrl' },
      { name: '全球服务报表', key: 'global_reports' }
    ]
  },
  {
    name: 'B2B2C流量运营后台',
    key: 'b2b2c_operations',
    icon: 'Layers'
  }
];

export const INITIAL_TABS: TabItem[] = [
  { name: 'SIM卡管理', key: 'global_sim_mgmt', closable: false },
  { name: '流量池管理', key: 'global_pool_mgmt', closable: true },
  { name: '短信控制', key: 'global_sms_ctrl', closable: true },
  { name: '全球服务报表', key: 'global_reports', closable: true }
];
