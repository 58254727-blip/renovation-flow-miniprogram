const { projects } = require("../../utils/mock")
const { can, getScopeText } = require("../../utils/permission")

const demoProjectMap = {
  p1: {
    title: "样板间 A 108m² 装修代卖",
    code: "SAMPLE-01",
    owner: "业主甲",
    manager: "经理甲",
    designer: "设计甲",
    team: "示例施工组",
    status: "施工中",
    progress: 40,
    payDate: "2030-05-30",
    contractAmount: "100,000",
    usedAmount: "40,000",
    node: "水电工程",
    publicSync: "已同步到展示端：水电施工中",
    cover: "/assets/project-covers/cover-1.png"
  },
  p2: {
    title: "样板间 B 86m² 装修代卖",
    code: "SAMPLE-02",
    owner: "业主乙",
    manager: "经理乙",
    designer: "设计乙",
    team: "示例施工组",
    status: "待验收",
    progress: 85,
    payDate: "2030-05-25",
    contractAmount: "80,000",
    usedAmount: "50,000",
    node: "油漆工程",
    publicSync: "待同步到展示端：油漆验收",
    cover: "/assets/project-covers/cover-2.png"
  },
  p3: {
    title: "样板间 C 96m² 装修代卖",
    code: "SAMPLE-03",
    owner: "业主丙",
    manager: "经理丙",
    designer: "设计丙",
    team: "示例施工组",
    status: "施工中",
    progress: 45,
    payDate: "2030-06-10",
    contractAmount: "90,000",
    usedAmount: "35,000",
    node: "木工工程",
    publicSync: "已同步到展示端：木工进场",
    cover: "/assets/project-covers/cover-3.png"
  },
  p4: {
    title: "样板间 D 72m² 装修代卖",
    code: "SAMPLE-04",
    owner: "业主丁",
    manager: "经理丁",
    designer: "设计丁",
    team: "示例施工组",
    status: "整改中",
    progress: 30,
    payDate: "2030-06-18",
    contractAmount: "70,000",
    usedAmount: "60,000",
    node: "水电整改",
    publicSync: "待同步到展示端：水电整改中",
    cover: "/assets/project-covers/cover-4.png"
  }
}

Page({
  data: {
    project: null,
    role: "project_manager",
    roleName: "项目经理",
    scopeText: "本人负责项目",
    canView: true,
    permissions: {},
    stageCards: [
      { name: "量房", done: true },
      { name: "水电", done: true },
      { name: "瓦工", current: true },
      { name: "木工" },
      { name: "油漆" },
      { name: "竣工" },
      { name: "交付" }
    ],
    projectTools: [],
    processLogs: [
      {
        time: "05-24 10:30",
        node: "瓦工阶段",
        title: "卫生间墙砖铺贴完成，空鼓检查合格",
        desc: "现场照片已归档，可用于展示端过程展示。",
        status: "可同步",
        photos: ["/assets/project-covers/cover-2.png", "/assets/project-covers/cover-3.png", "/assets/project-covers/cover-4.png"]
      },
      {
        time: "05-23 17:40",
        node: "水电工程",
        title: "水压测试完成，隐蔽工程留档",
        desc: "厨房与卫生间水压测试通过，管线走向已留档。",
        status: "已同步",
        photos: ["/assets/project-covers/cover-1.png", "/assets/project-covers/cover-2.png", "/assets/project-covers/cover-3.png"]
      }
    ],
    members: [
      { name: "经理甲", title: "项目经理", initial: "管" },
      { name: "设计甲", title: "设计师", initial: "设" },
      { name: "工长甲", title: "施工队长", initial: "工" },
      { name: "监理甲", title: "监理", initial: "监" }
    ]
  },
  onLoad(options) {
    const id = options.id || "p1"
    const source = projects.find(item => item.id === id)
    const fixed = demoProjectMap[id] || demoProjectMap[source && source.id] || demoProjectMap.p1
    this.setData({ project: { id, ...fixed } })
  },
  onShow() {
    const app = getApp()
    const role = app.globalData.role || "project_manager"
    const permissions = {
      viewProject: can(role, "viewProject"),
      approveApplication: can(role, "approveApplication"),
      assignCrew: can(role, "assignCrew"),
      manageCrew: can(role, "manageCrew"),
      viewNodeList: can(role, "viewNodeList"),
      viewConstructionLog: can(role, "viewConstructionLog"),
      viewPhotoArchive: can(role, "viewPhotoArchive"),
      viewInspection: can(role, "viewInspection"),
      reviewAcceptance: can(role, "reviewAcceptance"),
      viewRectification: can(role, "viewRectification"),
      viewMaterial: can(role, "viewMaterial"),
      viewCost: can(role, "viewCost"),
      viewDelivery: can(role, "viewDelivery"),
      viewSalesMaterial: can(role, "viewSalesMaterial"),
      viewOwnerProgress: can(role, "viewOwnerProgress"),
      syncShowcase: can(role, "syncShowcase")
    }
    this.setData({
      role,
      roleName: app.globalData.roleName || "项目经理",
      scopeText: getScopeText(role),
      canView: permissions.viewProject,
      permissions,
      projectTools: this.buildTools(role, permissions)
    })
  },
  buildTools(role, permissions) {
    const tools = [
      { name: "项目审批", desc: "流程确认", icon: "审", color: "purple", show: role === "project_manager" && permissions.approveApplication, action: "goApproval" },
      { name: "派施工队", desc: "一项目一队", icon: "派", color: "green", show: permissions.assignCrew, action: "goCrew" },
      { name: "接单", desc: "施工队确认", icon: "接", color: "green", show: role === "worker", action: "goApproval" },
      { name: "施工人员", desc: "工人/工种维护", icon: "人", color: "blue", show: permissions.manageCrew, action: "goCrew" },
      { name: "施工过程", desc: "节点/日志/资料", icon: "程", color: "green", show: permissions.viewNodeList || permissions.viewConstructionLog || permissions.viewPhotoArchive, action: "goConstructionProcess" },
      { name: "巡检记录", desc: "质量巡检", icon: "巡", color: "purple", show: permissions.viewInspection, action: "goInspection" },
      { name: "节点验收", desc: "验收复验", icon: "验", color: "green", show: permissions.reviewAcceptance, action: "goNodeList" },
      { name: "整改中心", desc: "2 条待处理", icon: "改", color: "red", show: permissions.viewRectification, action: "goRectifications" },
      { name: "材料清单", desc: "已确认 80%", icon: "料", color: "orange", show: permissions.viewMaterial, action: "goMaterial" },
      { name: "费用预算", desc: "总部/项目经理", icon: "费", color: "orange", show: permissions.viewCost, action: "goCost" },
      { name: "交付确认", desc: "条件确认", icon: "交", color: "green", show: permissions.viewDelivery, action: "goDelivery" },
      { name: "销售资料", desc: "已生成 5 份", icon: "售", color: "blue", show: permissions.viewSalesMaterial, action: "goSales" },
      { name: "业主动态", desc: "内部预览", icon: "业", color: "red", show: permissions.viewOwnerProgress, action: "goOwner" },
      { name: "同步展示端", desc: "含同步记录", icon: "同", color: "green", show: permissions.syncShowcase, action: "goSync" }
    ]
    return tools.filter(item => item.show)
  },
  goTool(e) {
    const fn = e.currentTarget.dataset.action
    if (this[fn]) this[fn]()
  },
  goBack() {
    const pages = getCurrentPages()
    if (pages.length > 1) {
      wx.navigateBack()
      return
    }
    wx.switchTab({ url: "/pages/project/list" })
  },
  goApproval() {
    wx.switchTab({ url: "/pages/approval/list" })
  },
  goCrew() {
    if (!this.data.permissions.assignCrew && !this.data.permissions.manageCrew) {
      wx.showToast({ title: "当前角色无派工权限", icon: "none" })
      return
    }
    wx.navigateTo({ url: `/pages/crew/manage?id=${this.data.project.id}` })
  },
  goNodeList() {
    this.navigateIf("viewNodeList", "施工节点", `/pages/node/list?id=${this.data.project.id}`)
  },
  goConstructionProcess() {
    if (!this.data.permissions.viewNodeList && !this.data.permissions.viewConstructionLog && !this.data.permissions.viewPhotoArchive) {
      wx.showToast({ title: "当前角色无施工过程权限", icon: "none" })
      return
    }
    wx.navigateTo({ url: `/pages/construction/process/index?id=${this.data.project.id}` })
  },
  goPhotoArchive() {
    this.navigateIf("viewPhotoArchive", "资料归档", `/pages/photo/archive/index?id=${this.data.project.id}`)
  },
  goConstructionLog() {
    this.navigateIf("viewConstructionLog", "施工日志", `/pages/log/construction/index?id=${this.data.project.id}`)
  },
  goInspection() {
    this.navigateIf("viewInspection", "巡检记录", `/pages/inspection/index?id=${this.data.project.id}`)
  },
  goMaterial() {
    this.navigateIf("viewMaterial", "材料清单", `/pages/material/list/index?id=${this.data.project.id}`)
  },
  goCost() {
    this.navigateIf("viewCost", "费用预算", `/pages/cost/index?id=${this.data.project.id}`)
  },
  goRectifications() {
    this.navigateIf("viewRectification", "整改中心", `/pages/rectification/list?id=${this.data.project.id}`)
  },
  goDelivery() {
    this.navigateIf("viewDelivery", "交付确认", `/pages/delivery/index?id=${this.data.project.id}`)
  },
  goSales() {
    this.navigateIf("viewSalesMaterial", "销售资料", `/pages/sales/material?id=${this.data.project.id}`)
  },
  goOwner() {
    this.navigateIf("viewOwnerProgress", "业主动态", `/pages/owner/home?id=${this.data.project.id}`)
  },
  goSync() {
    this.navigateIf("syncShowcase", "同步展示端", `/pages/sync/confirm/index?id=${this.data.project.id}`)
  },
  navigateIf(permission, name, url) {
    if (!this.data.permissions[permission]) {
      wx.showToast({ title: `当前角色无${name}权限`, icon: "none" })
      return
    }
    wx.navigateTo({ url })
  }
})
