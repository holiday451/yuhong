/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface DictItem {
  id: string;
  name: string;
  code: string;
  status: '正常' | '停用';
  sort: number;
  remark: string;
  parentId?: string;
  children?: DictItem[];
  
  // Custom SIM Card Management Fields
  country?: string;
  userId?: string;
  msisdn?: string;
  iccid?: string;
  imsi?: string;
  operator?: string;
  simStatus?: '已激活' | '停机' | '测试期' | '库存期' | '待激活';
  openTime?: string;
  activateTime?: string;
  dataUsed?: number;
  smsUsed?: number;
}

export interface MenuItem {
  name: string;
  key: string;
  icon?: string;
  path?: string;
  badge?: string;
  children?: MenuItem[];
}

export interface TabItem {
  name: string;
  key: string;
  closable: boolean;
}

export const GLOBAL_COUNTRIES = [
  "中国", "中国香港", "中国澳门", "中国台湾", "日本", "韩国", "新加坡", "泰国", "越南", "马来西亚", 
  "印度尼西亚", "菲律宾", "缅甸", "柬埔寨", "老挝", "文莱", "东帝汶", "印度", "巴基斯坦", "孟加拉国", 
  "斯里兰卡", "马尔代夫", "尼泊尔", "哈萨克斯坦", "乌兹别克斯坦", "吉尔吉斯斯坦", "土库曼斯坦", "塔吉克斯坦", 
  "沙特阿拉伯", "阿联酋", "卡塔尔", "科威特", "阿曼", "巴林", "也门", "土耳其", "以色列", "巴勒斯坦", 
  "约旦", "黎巴嫩", "叙利亚", "伊拉克", "伊朗", "阿富汗", "英国", "法国", "德国", "意大利", 
  "俄罗斯", "西班牙", "葡萄牙", "荷兰", "比利时", "卢森堡", "瑞士", "奥地利", "爱尔兰", "希腊", 
  "丹麦", "挪威", "瑞典", "芬兰", "冰岛", "波兰", "捷克", "斯洛伐克", "匈牙利", "乌克兰", 
  "白俄罗斯", "罗马尼亚", "保加利亚", "塞尔维亚", "克罗地亚", "斯洛文尼亚", "美国", "加拿大", "墨西哥", 
  "危地马拉", "洪都拉斯", "萨尔瓦多", "尼加拉瓜", "哥斯达黎加", "巴拿马", "古巴", "牙买加", "多米尼加", 
  "巴西", "阿根廷", "智利", "哥伦比亚", "秘鲁", "委内瑞拉", "厄瓜多尔", "玻利维亚", "巴拉圭", "乌拉圭", 
  "澳大利亚", "新西兰", "巴布亚新几内亚", "斐济", "萨摩亚", "南非", "埃及", "尼日利亚", "肯尼亚", 
  "摩洛哥", "阿尔及利亚", "突尼斯", "埃塞俄比亚", "加纳", "安哥拉", "坦桑尼亚", "赞比亚", "津巴布韦"
];
