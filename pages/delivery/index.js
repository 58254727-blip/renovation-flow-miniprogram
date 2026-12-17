const { projects, deliveryChecklist } = require("../../utils/mock")
const { can } = require("../../utils/permission")

function normalizeChecklist() {
  return deliveryChecklist.map(item => ({ ...item }))
}

function getStats(list) {
  const done = list.filter(item => item.status === "已完成").length
  const pending = list.filter(item => item.status !== "已完成").length
  return {
    done,
    pending,
    total: list.length,
    readyRate: Math.round(done / list.length * 100)
  }
}

Page({
  data: {
    project: projects[0],
    checklist: normalizeChecklist(),
    roleName: "项目经理",
    canView: false,
    canConfirm: false,
    canSync: false,
    canViewSales: false,
    supervisorConfirmed: false,
    stats: getStats(normalizeChecklist()),
    syncStatus: "待施工监理确认",
    salesReady: [
      { name: "竣工照片", value: "64张", status: "已完成" },
      { name: "前后对比", value: "8组", status: "已完成" },
      { name: "材料清单", value: "待确认", status: "待确认" },
      { name: "装修卖点", value: "待生成", status: "待处理" }
    ]
  },
  onLoad(options) {
    const project = projects.find(item => item.id === options.id) || projects[0]
    this.setData({ project })
  },
  onShow() {
    const app = getApp()
    const role = app.globalData.role || "project_manager"
    const canSync = can(role, "syncShowcase")
    this.setData({
      roleName: app.globalData.roleName || "项目经理",
      canView: can(role, "viewDelivery"),
      canConfirm: can(role, "confirmDelivery"),
      canSync,
      canViewSales: can(role, "viewSalesMaterial"),
      supervisorConfirmed: canSync ? true : this.data.supervisorConfirmed,
      syncStatus: canSync && this.data.syncStatus === "待施工监理确认" ? "待项目经理同步" : this.data.syncStatus
    })
  },
  confirmItem(e) {
    if (!this.data.canConfirm) {
      wx.showToast({ title: "当前角色只能查看交付状态", icon: "none" })
      return
    }

    const id = e.currentTarget.dataset.id
    const checklist = this.data.checklist.map(item => {
      if (item.id !== id) return item
      return { ...item, status: item.status === "已完成" ? "待确认" : "已完成" }
    })

    this.setData({
      checklist,
      stats: getStats(checklist)
    })
  },
  confirmReady() {
    if (!this.data.canConfirm) {
      wx.showToast({ title: "当前角色不能确认交付", icon: "none" })
      return
    }

    if (this.data.stats.pending > 0) {
      wx.showToast({ title: "仍有资料未完成", icon: "none" })
      return
    }

    this.setData({
      supervisorConfirmed: true,
      syncStatus: "待项目经理同步"
    })
    wx.showToast({ title: "已确认具备同步条件", icon: "success" })
  },
  syncShowcase() {
    if (!this.data.canSync) {
      wx.showToast({ title: "仅项目经理可同步", icon: "none" })
      return
    }

    if (this.data.stats.pending > 0) {
      wx.showToast({ title: "仍有资料未完成", icon: "none" })
      return
    }

    this.setData({
      supervisorConfirmed: true,
      syncStatus: "已同步展示端"
    })
    wx.navigateTo({ url: `/pages/sync/result/index?id=${this.data.project.id}&status=success` })
  },
  goSales() {
    if (!this.data.canViewSales) {
      wx.showToast({ title: "当前角色无销售资料权限", icon: "none" })
      return
    }
    wx.navigateTo({ url: `/pages/sales/material?id=${this.data.project.id}` })
  }
})
