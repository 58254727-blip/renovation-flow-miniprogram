const { getHomeShortcutKeys } = require("../../utils/permission")

const baseShortcuts = [
  { key: "project", name: "项目列表", icon: "项", color: "blue", url: "/pages/project/list" },
  { key: "approval", name: "项目接收", icon: "接", color: "cyan", url: "/pages/approval/list" },
  { key: "dashboard", name: "管理看板", icon: "板", color: "purple", url: "/pages/dashboard/index" },
  { key: "message", name: "消息待办", icon: "讯", color: "orange", url: "/pages/message/index", badge: 12 }
]

Page({
  data: {
    role: "project_manager",
    roleName: "项目经理",
    shortcuts: baseShortcuts,
    todos: [
      { title: "样板间 A 108m² 水电验收", desc: "水电工程 · 顾问甲　今天 10:00", status: "待验收", color: "blue", url: "/pages/project/detail?id=p1" },
      { title: "样板间 B 86m² 瓦工验收", desc: "瓦面工程 · 顾问乙　今天 14:30", status: "待验收", color: "orange", url: "/pages/project/detail?id=p2" },
      { title: "样板间 C 96m² 节点巡检", desc: "木工工程 · 顾问丙　今天 16:00", status: "待处理", color: "purple", url: "/pages/project/detail?id=p3" }
    ],
    overview: [
      { name: "进行中项目", value: 4 },
      { name: "待验收", value: 2 },
      { name: "整改中", value: 1 },
      { name: "本月交付", value: 0 }
    ]
  },
  onShow() {
    const app = getApp()
    const role = app.globalData.role || "project_manager"
    const roleName = app.globalData.roleName || "项目经理"
    const allowedKeys = getHomeShortcutKeys(role)
    const shortcuts = baseShortcuts.filter(item => allowedKeys.includes(item.key))
    this.setData({ role, roleName, shortcuts })
  },
  go(e) {
    const url = e.currentTarget.dataset.url
    const tabPages = ["/pages/home/index", "/pages/project/list", "/pages/approval/list", "/pages/message/index", "/pages/profile/index"]
    if (tabPages.includes(url)) {
      wx.switchTab({ url })
      return
    }
    wx.navigateTo({ url })
  },
  goTodo(e) {
    wx.navigateTo({ url: e.currentTarget.dataset.url })
  },
  goProjects() {
    wx.switchTab({ url: "/pages/project/list" })
  }
})
