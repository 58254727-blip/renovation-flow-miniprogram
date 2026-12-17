const { can } = require("../../utils/permission")

const tasks = [
  {
    id: "m1",
    type: "审批",
    title: "样板间 A装修代卖待门店确认",
    desc: "外部系统已推送项目，需门店店长确认后进入上级审批",
    time: "刚刚",
    level: "urgent",
    icon: "审",
    color: "orange",
    url: "/pages/approval/list",
    permission: "approveApplication"
  },
  {
    id: "m2",
    type: "验收",
    title: "样板间 A水电工程待验收",
    desc: "施工队已上传18张照片，施工监理需现场确认",
    time: "12分钟前",
    level: "normal",
    icon: "验",
    color: "blue",
    url: "/pages/acceptance/index?id=p1",
    permission: "reviewAcceptance"
  },
  {
    id: "m3",
    type: "整改",
    title: "样板间 B整改即将超时",
    desc: "厨房防水复验截止18:00，请施工队尽快提交结果",
    time: "20分钟前",
    level: "urgent",
    icon: "改",
    color: "red",
    url: "/pages/rectification/detail?id=r2",
    permission: "viewRectification"
  },
  {
    id: "m4",
    type: "照片",
    title: "水电隐蔽工程照片待补充",
    desc: "管线走向照片缺少厨房区域，影响后续封槽验收",
    time: "09:21",
    level: "normal",
    icon: "照",
    color: "green",
    url: "/pages/photo/archive/index?id=p1",
    permission: "viewPhotoArchive"
  },
  {
    id: "m5",
    type: "费用",
    title: "水电材料费用待确认",
    desc: "金额 ¥15,000，需项目经理确认并补充票据",
    time: "昨天",
    level: "normal",
    icon: "费",
    color: "purple",
    url: "/pages/cost/index?id=p1",
    permission: "viewCost"
  },
  {
    id: "m6",
    type: "交付",
    title: "样板间 D待交付确认",
    desc: "竣工照片已上传，确认后同步到展示端",
    time: "昨天",
    level: "normal",
    icon: "交",
    color: "blue",
    url: "/pages/delivery/index?id=p4",
    permission: "viewDelivery"
  }
]

function filterTasks(active, role) {
  const visibleTasks = tasks.filter(item => !item.permission || can(role, item.permission))
  return active === "全部" ? visibleTasks : visibleTasks.filter(item => item.type === active)
}

function getTabs(role) {
  const visibleTasks = filterTasks("全部", role)
  return ["全部"].concat([...new Set(visibleTasks.map(item => item.type))])
}

Page({
  data: {
    roleName: "项目经理",
    role: "project_manager",
    active: "全部",
    tabs: ["全部", "审批", "验收", "整改", "照片", "费用", "交付"],
    tasks,
    shownTasks: tasks,
    stats: {
      todo: tasks.length,
      urgent: tasks.filter(item => item.level === "urgent").length,
      today: 4
    }
  },
  onShow() {
    const app = getApp()
    const role = app.globalData.role || "project_manager"
    const tabs = getTabs(role)
    const active = tabs.includes(this.data.active) ? this.data.active : "全部"
    const shownTasks = filterTasks(active, role)
    this.setData({
      role,
      roleName: app.globalData.roleName || "项目经理",
      tabs,
      active,
      shownTasks,
      stats: {
        todo: shownTasks.length,
        urgent: shownTasks.filter(item => item.level === "urgent").length,
        today: Math.min(4, shownTasks.length)
      }
    })
  },
  changeTab(e) {
    const active = e.currentTarget.dataset.tab
    const shownTasks = filterTasks(active, this.data.role)
    this.setData({
      active,
      shownTasks
    })
  },
  goTask(e) {
    const item = tasks.find(task => task.id === e.currentTarget.dataset.id)
    if (!item) return
    if (item.permission && !can(this.data.role, item.permission)) {
      wx.showToast({ title: "当前角色无此待办权限", icon: "none" })
      return
    }
    if (item.url === "/pages/approval/list") return wx.switchTab({ url: item.url })
    wx.navigateTo({ url: item.url })
  },
  clearRead() {
    wx.showToast({ title: "已模拟全部已读", icon: "success" })
  }
})
