const { rectifications } = require("../../utils/mock")
const { can } = require("../../utils/permission")

Page({
  data: {
    allItems: rectifications,
    items: rectifications,
    active: "全部",
    filters: ["全部", "待整改", "待复验", "已完成"],
    roleName: "项目经理",
    permissions: {}
  },
  onShow() {
    const role = getApp().globalData.role || "project_manager"
    this.setData({
      roleName: getApp().globalData.roleName || "项目经理",
      permissions: {
        submitRectification: can(role, "submitRectification"),
        reviewRectification: can(role, "reviewRectification")
      }
    })
  },
  setFilter(e) {
    const active = e.currentTarget.dataset.status
    const items = active === "全部" ? this.data.allItems : this.data.allItems.filter(item => item.status === active)
    this.setData({ active, items })
  },
  goDetail(e) {
    wx.navigateTo({ url: `/pages/rectification/detail?id=${e.currentTarget.dataset.id}` })
  },
  quickSubmit(e) {
    if (!this.data.permissions.submitRectification) {
      wx.showToast({ title: "当前角色不能提交整改", icon: "none" })
      return
    }
    this.updateStatus(e.currentTarget.dataset.id, "待复验", "整改已提交")
  },
  quickReview(e) {
    if (!this.data.permissions.reviewRectification) {
      wx.showToast({ title: "当前角色不能复验", icon: "none" })
      return
    }
    this.updateStatus(e.currentTarget.dataset.id, "已完成", "复验通过")
  },
  updateStatus(id, status, title) {
    const allItems = this.data.allItems.map(item => item.id === id ? { ...item, status, photosAfter: Math.max(item.photosAfter, 2) } : item)
    const items = this.data.active === "全部" ? allItems : allItems.filter(item => item.status === this.data.active)
    this.setData({ allItems, items })
    wx.showToast({ title, icon: "success" })
  }
})
