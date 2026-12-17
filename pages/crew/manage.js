const { projects } = require("../../utils/mock")
const { can } = require("../../utils/permission")

Page({
  data: {
    project: projects[0],
    roleName: "施工队/工长",
    canManage: false,
    teamInfo: {
      name: "样例施工一队",
      leader: "工长甲",
      phone: "未提供",
      mode: "本项目唯一施工队/工长"
    },
    workTypes: [
      { name: "量尺", worker: "工长甲", status: "待上传" },
      { name: "水电", worker: "技工01", status: "施工中" },
      { name: "瓦工", worker: "技工03", status: "待进场" },
      { name: "木工", worker: "技工02", status: "待进场" },
      { name: "油工", worker: "技工04", status: "待进场" }
    ],
    crew: [
      { id: "c1", name: "技工01", job: "水电工", phone: "未提供", node: "水电工程", status: "施工中", photos: 8 },
      { id: "c2", name: "技工02", job: "木工", phone: "未提供", node: "木工工程", status: "待进场", photos: 0 },
      { id: "c3", name: "技工03", job: "瓦工", phone: "未提供", node: "瓦工工程", status: "待进场", photos: 0 },
      { id: "c4", name: "技工04", job: "油工", phone: "未提供", node: "油漆工程", status: "待进场", photos: 0 }
    ]
  },
  onLoad(options) {
    const project = projects.find(item => item.id === options.id) || projects[0]
    this.setData({ project })
  },
  onShow() {
    const role = getApp().globalData.role || "worker"
    this.setData({
      roleName: getApp().globalData.roleName || "施工队/工长",
      canManage: can(role, "manageCrew")
    })
  },
  assign() {
    if (!this.data.canManage) {
      wx.showToast({ title: "当前角色不能维护工人", icon: "none" })
      return
    }
    const crew = this.data.crew.concat({
      id: `c${this.data.crew.length + 1}`,
      name: "新施工人员",
      job: "待分配工种",
      phone: "待补充",
      node: "待分配节点",
      status: "待确认",
      photos: 0
    })
    this.setData({ crew })
    wx.showToast({ title: "已新增施工人员", icon: "success" })
  },
  remind(e) {
    wx.showToast({ title: `已提醒${e.currentTarget.dataset.name}`, icon: "success" })
  }
})
