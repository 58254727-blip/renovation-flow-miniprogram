const { projects } = require("../../../utils/mock")
const { can } = require("../../../utils/permission")

const logs = [
  { id: "l1", date: "04-28", node: "水电工程", weather: "晴", workers: "4人", content: "完成厨房、卫生间水管固定，强弱电分离布线完成80%。", photos: 8, issue: "厨房水管固定间距需复查", author: "技工01" },
  { id: "l2", date: "04-27", node: "水电工程", weather: "多云", workers: "3人", content: "完成客厅、卧室线管开槽，现场成品保护已铺设。", photos: 6, issue: "无", author: "技工02" },
  { id: "l3", date: "04-26", node: "拆改工程", weather: "晴", workers: "5人", content: "拆改垃圾清运完成，非承重墙拆除范围与方案一致。", photos: 5, issue: "无", author: "工长乙" }
]

Page({
  data: {
    project: projects[0],
    roleName: "施工队/工长",
    canView: false,
    canViewPhoto: false,
    canEdit: false,
    logs,
    stats: {
      days: 12,
      photos: 48,
      issues: 1
    }
  },
  onLoad(options) {
    const project = projects.find(item => item.id === options.id) || projects[0]
    this.setData({ project })
  },
  onShow() {
    const app = getApp()
    const role = app.globalData.role || "worker"
    this.setData({
      roleName: app.globalData.roleName || "施工队/工长",
      canView: can(role, "viewConstructionLog"),
      canViewPhoto: can(role, "viewPhotoArchive"),
      canEdit: can(role, "editConstructionLog")
    })
  },
  addLog() {
    if (!this.data.canEdit) {
      wx.showToast({ title: "当前角色只能查看日志", icon: "none" })
      return
    }
    wx.showToast({ title: "已模拟新增日志", icon: "success" })
  },
  goPhoto() {
    if (!this.data.canViewPhoto) {
      wx.showToast({ title: "当前角色无照片归档权限", icon: "none" })
      return
    }
    wx.navigateTo({ url: `/pages/photo/archive/index?id=${this.data.project.id}` })
  }
})
