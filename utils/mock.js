const houses = [
  {
    id: "h1",
    name: "样板间 A",
    layout: "3室2厅",
    area: "108㎡",
    floor: "中楼层",
    price: "100万",
    budget: "10万",
    increase: "16-20万",
    score: 92,
    owner: "业主甲",
    agent: "顾问甲",
    tags: ["空置", "老旧装修", "价差空间大"],
    reason: ["空置可快速进场", "同类户型可供对比", "业主可配合量房"]
  },
  {
    id: "h2",
    name: "样板间 B",
    layout: "2室2厅",
    area: "86㎡",
    floor: "高楼层",
    price: "80万",
    budget: "8万",
    increase: "12-15万",
    score: 86,
    owner: "业主乙",
    agent: "顾问乙",
    tags: ["空置", "急售", "老旧装修"],
    reason: ["总价低易成交", "小户型客户池充足", "装修投入可控"]
  }
]

const projects = [
  {
    id: "p1",
    title: "样板间 A 108㎡",
    fullTitle: "样板间 A 108㎡ 装修代卖",
    code: "SAMPLE-01",
    owner: "业主甲",
    agent: "顾问甲",
    manager: "经理甲",
    supervisor: "监理甲",
    team: "样例施工一队",
    crew: "水电工：技工01、技工02",
    status: "施工中",
    node: "水电工程",
    nodeStatus: "待验收",
    progress: 40,
    budget: "10万",
    used: "4万",
    remain: "6万",
    photos: 18,
    due: "04-30"
  },
  {
    id: "p2",
    title: "样板间 B 86㎡",
    fullTitle: "样板间 B 86㎡ 装修代卖",
    code: "SAMPLE-02",
    owner: "业主乙",
    agent: "顾问乙",
    manager: "经理乙",
    supervisor: "监理乙",
    team: "样例施工二队",
    crew: "瓦工：技工03、技工05",
    status: "待验收",
    node: "油漆工程",
    nodeStatus: "待验收",
    progress: 85,
    budget: "8万",
    used: "5万",
    remain: "3万",
    photos: 26,
    due: "05-04"
  },
  {
    id: "p3",
    title: "样板间 C 96㎡",
    fullTitle: "样板间 C 96㎡ 装修代卖",
    code: "SAMPLE-03",
    owner: "业主丙",
    agent: "顾问丙",
    manager: "经理丙",
    supervisor: "监理丙",
    team: "样例施工三队",
    crew: "木工组：技工04",
    status: "施工中",
    node: "木工工程",
    nodeStatus: "施工中",
    progress: 45,
    budget: "9万",
    used: "3.5万",
    remain: "5.5万",
    photos: 12,
    due: "06-10"
  },
  {
    id: "p4",
    title: "样板间 D 72㎡",
    fullTitle: "样板间 D 72㎡ 装修代卖",
    code: "SAMPLE-04",
    owner: "业主丁",
    agent: "顾问丁",
    manager: "经理丁",
    supervisor: "监理丙",
    team: "样例施工三队",
    crew: "安装组：技工06",
    status: "整改中",
    node: "水电工程",
    nodeStatus: "水电整改",
    progress: 30,
    budget: "7万",
    used: "6万",
    remain: "1万",
    photos: 14,
    due: "06-18"
  }
]

const nodes = ["量房", "水电", "瓦工", "木工", "油漆", "竣工", "同步"]

const projectNodes = [
  { id: "n1", name: "量房评估", type: "量房", status: "已完成", owner: "经理甲", supervisor: "监理甲", team: "项目组", planDate: "04-22", photos: 9, issues: 0, progress: 100 },
  { id: "n2", name: "设计方案", type: "设计", status: "已完成", owner: "经理甲", supervisor: "监理甲", team: "设计组", planDate: "04-24", photos: 6, issues: 0, progress: 100 },
  { id: "n3", name: "拆改工程", type: "拆改", status: "已完成", owner: "经理甲", supervisor: "监理甲", team: "样例施工一队", planDate: "04-26", photos: 16, issues: 0, progress: 100 },
  { id: "n4", name: "水电工程", type: "水电", status: "待验收", owner: "经理甲", supervisor: "监理甲", team: "样例施工一队", planDate: "04-30", photos: 18, issues: 1, progress: 70 },
  { id: "n5", name: "瓦工工程", type: "瓦工", status: "未开始", owner: "经理乙", supervisor: "监理甲", team: "样例施工一队", planDate: "05-06", photos: 0, issues: 0, progress: 0 },
  { id: "n6", name: "木工工程", type: "木工", status: "未开始", owner: "经理乙", supervisor: "监理甲", team: "样例施工一队", planDate: "05-12", photos: 0, issues: 0, progress: 0 },
  { id: "n7", name: "油漆工程", type: "油漆", status: "未开始", owner: "经理丁", supervisor: "监理甲", team: "样例施工一队", planDate: "05-18", photos: 0, issues: 0, progress: 0 },
  { id: "n8", name: "安装保洁", type: "安装", status: "未开始", owner: "经理丁", supervisor: "监理甲", team: "安装组", planDate: "05-25", photos: 0, issues: 0, progress: 0 },
  { id: "n9", name: "竣工验收", type: "竣工", status: "未开始", owner: "经理甲", supervisor: "监理甲", team: "项目组", planDate: "05-30", photos: 0, issues: 0, progress: 0 },
  { id: "n10", name: "同步展示端", type: "同步", status: "未开始", owner: "顾问甲", supervisor: "监理甲", team: "销售组", planDate: "06-02", photos: 0, issues: 0, progress: 0 }
]

const nodeStandards = {
  量房: {
    photoSlots: ["户型全景", "厨卫现状", "墙地顶面", "设备点位"],
    checks: ["面积尺寸记录", "原始户型确认", "承重结构标注", "现场问题记录"],
    risk: "量房数据会影响预算和设计方案，需确保尺寸、管道、梁柱位置准确。"
  },
  设计: {
    photoSlots: ["平面方案", "效果参考", "材料样板", "业主确认"],
    checks: ["平面布局确认", "预算范围匹配", "材料风格一致", "业主确认留痕"],
    risk: "设计方案确认后再施工，避免后续返工和预算变更。"
  },
  拆改: {
    photoSlots: ["拆改前", "拆改中", "垃圾清运", "拆改后"],
    checks: ["非承重墙确认", "拆改范围一致", "现场成品保护", "垃圾清运完成"],
    risk: "严禁破坏承重结构，拆改范围必须与方案一致。"
  },
  水电: {
    photoSlots: ["开槽", "布管布线", "水压测试", "隐蔽留档"],
    checks: ["强弱电分离", "水压测试", "管线走向留档", "隐蔽工程照片"],
    risk: "水电属于隐蔽工程，验收通过后才能封槽进入瓦工。"
  },
  瓦工: {
    photoSlots: ["防水施工", "闭水试验", "贴砖过程", "完工检查"],
    checks: ["防水高度达标", "闭水试验合格", "瓷砖无明显空鼓", "地漏坡度正确"],
    risk: "厨卫防水和闭水试验必须留档，避免后期渗漏纠纷。"
  },
  木工: {
    photoSlots: ["基层施工", "吊顶龙骨", "柜体结构", "收口完工"],
    checks: ["板材规格确认", "龙骨间距合理", "垂直平整达标", "收口无明显瑕疵"],
    risk: "木作基层和板材信息要留档，后续质量问题便于追责。"
  },
  油漆: {
    photoSlots: ["基层处理", "腻子批刮", "打磨底漆", "面漆完工"],
    checks: ["基层平整", "阴阳角顺直", "无明显色差", "无开裂起皮"],
    risk: "油漆验收重点看墙面平整、色差和开裂问题。"
  },
  安装: {
    photoSlots: ["主材进场", "安装过程", "设备调试", "安装完工"],
    checks: ["主材型号一致", "安装牢固", "开关灯具可用", "卫浴五金无渗漏"],
    risk: "安装节点要核对主材型号和使用功能。"
  },
  竣工: {
    photoSlots: ["全屋全景", "厨卫细节", "问题整改", "交付确认"],
    checks: ["全屋保洁完成", "质量问题关闭", "资料照片完整", "业主/项目经理确认"],
    risk: "竣工后必须确认全部整改关闭，才能进入资料同步。"
  },
  同步: {
    photoSlots: ["客厅成片", "卧室成片", "厨卫成片", "前后对比"],
    checks: ["销售照片完整", "装修亮点生成", "材料清单确认", "同步展示端"],
    risk: "同步资料影响经纪人推广和客户第一印象，需要完整准确。"
  }
}

const costItems = [
  { name: "水电材料费", desc: "关联节点：水电工程", amount: "¥15,000" },
  { name: "水电人工费", desc: "施工队：样例施工一队", amount: "¥12,000" },
  { name: "拆除清运费", desc: "已付款，票据齐全", amount: "¥6,000" },
  { name: "设计服务费", desc: "待财务审核", amount: "¥7,000" }
]

const rectifications = [
  {
    id: "r1",
    projectId: "p1",
    projectName: "样板间 A 108㎡",
    nodeName: "水电工程",
    issue: "厨房水管固定间距过大",
    requirement: "按标准补充固定卡扣，并重新上传整改后照片。",
    status: "待整改",
    responsible: "样例施工一队",
    supervisor: "监理甲",
    deadline: "04-29 18:00",
    level: "重要",
    photosBefore: 2,
    photosAfter: 0
  },
  {
    id: "r2",
    projectId: "p2",
    projectName: "样板间 B 86㎡",
    nodeName: "瓦工工程",
    issue: "卫生间闭水试验照片不完整",
    requirement: "补传闭水开始、24小时后水位照片。",
    status: "待复验",
    responsible: "样例施工二队",
    supervisor: "监理乙",
    deadline: "今天 20:00",
    level: "一般",
    photosBefore: 1,
    photosAfter: 3
  },
  {
    id: "r3",
    projectId: "p1",
    projectName: "样板间 A 108㎡",
    nodeName: "拆改工程",
    issue: "现场建筑垃圾清运不及时",
    requirement: "清运至指定位置，保持现场通道畅通。",
    status: "已完成",
    responsible: "样例施工一队",
    supervisor: "监理甲",
    deadline: "04-27 18:00",
    level: "一般",
    photosBefore: 2,
    photosAfter: 2
  }
]

const deliveryChecklist = [
  { id: "d1", name: "全部施工节点已完成", status: "已完成", owner: "项目经理" },
  { id: "d2", name: "所有整改单已关闭", status: "待确认", owner: "施工监理" },
  { id: "d3", name: "竣工照片已上传", status: "已完成", owner: "施工监理" },
  { id: "d4", name: "保洁完成", status: "已完成", owner: "施工队" },
  { id: "d5", name: "材料清单已确认", status: "待确认", owner: "项目经理" },
  { id: "d6", name: "销售照片已拍摄", status: "待处理", owner: "经纪人" },
  { id: "d7", name: "装修卖点已生成", status: "待处理", owner: "经纪人" },
  { id: "d8", name: "业主进度已同步", status: "已完成", owner: "项目经理" }
]

const roles = [
  { key: "hq_admin", name: "演示管理员", scope: "全公司", desc: "全局数据、流程配置、权限配置" },
  { key: "operations_reviewer", name: "运营复核人", scope: "所属运营组", desc: "运营组项目监管、异常督办、经营分析" },
  { key: "commercial_lead", name: "商务复核人", scope: "所属商务组", desc: "商务组项目审批、销售转化、门店排名" },
  { key: "commercial_reviewer", name: "商务初审人", scope: "授权商务组/区域", desc: "协助审批、项目督办、经营分析" },
  { key: "district_lead", name: "片区负责人", scope: "所属区域", desc: "区域项目审批、进度监管、异常处理" },
  { key: "store_manager", name: "门店经理", scope: "本门店", desc: "门店房源申请、立项初审、人员协同" },
  { key: "agent", name: "经纪人", scope: "本人参与销售项目", desc: "查看已进入装修代卖的项目和销售资料" },
  { key: "project_manager", name: "项目经理", scope: "本人负责项目", desc: "施工节点、验收、整改、费用记录" },
  { key: "construction_supervisor", name: "施工监理", scope: "本人巡检项目", desc: "巡检工地、验收节点、发起整改" },
  { key: "worker", name: "施工队/工长", scope: "本人负责施工队", desc: "接收项目派单、维护工人、分配工种任务" },
  { key: "crew_worker", name: "施工人员", scope: "本人负责节点", desc: "按工种任务上传施工照片和节点进度" },
  { key: "owner", name: "业主", scope: "本人房源", desc: "查看进度、日志和销售反馈摘要" }
]

const approvals = [
  {
    id: "a1",
    houseName: "样板间 A 108㎡ 装修代卖",
    externalNo: "REF-01",
    store: "示范一店",
    status: "待门店店长确认",
    amount: "10万",
    mode: "项目预算",
    owner: "业主甲",
    source: "外部系统已审批",
    projectManager: "待分配",
    supervisor: "待分配",
    constructionTeam: "待派施工队/工长",
    crew: "待维护工人",
    next: "门店店长"
  },
  {
    id: "a2",
    houseName: "样板间 B 86㎡ 装修代卖",
    externalNo: "REF-02",
    store: "示范二店",
    status: "待商务初审人确认",
    amount: "8万",
    mode: "个人预算",
    owner: "业主乙",
    source: "片区负责人已确认",
    projectManager: "待分配",
    supervisor: "待分配",
    constructionTeam: "待派施工队/工长",
    crew: "待维护工人",
    next: "商务初审人"
  },
  {
    id: "a3",
    houseName: "样板间 D 72㎡ 装修代卖",
    externalNo: "REF-03",
    store: "示范三店",
    status: "待项目经理审批",
    amount: "7万",
    mode: "合作预算",
    owner: "业主丁",
    source: "运营复核人已确认",
    projectManager: "经理丁",
    supervisor: "待分配",
    constructionTeam: "待派施工队/工长",
    crew: "待维护工人",
    next: "项目经理"
  }
]

module.exports = {
  houses,
  projects,
  nodes,
  projectNodes,
  nodeStandards,
  costItems,
  rectifications,
  deliveryChecklist,
  roles,
  approvals
}
