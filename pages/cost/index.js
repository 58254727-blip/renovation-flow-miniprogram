const { costItems } = require("../../utils/mock")
const { can } = require("../../utils/permission")

Page({
  data: {
    costItems,
    canView: false,
    canEdit: true,
    roleName: "项目经理"
  },
  onShow() {
    const role = getApp().globalData.role || "project_manager"
    this.setData({
      canView: can(role, "viewCost"),
      canEdit: can(role, "editCost"),
      roleName: getApp().globalData.roleName || "项目经理"
    })
  },
  addCost() {
    if (!this.data.canView) {
      wx.showToast({ title: "当前角色无费用权限", icon: "none" })
      return
    }
    if (!this.data.canEdit) {
      wx.showToast({ title: "当前角色只能查看费用", icon: "none" })
      return
    }
    wx.showToast({ title: "静态Demo：新增费用", icon: "none" })
  },
  goDetail() {
    if (!this.data.canView) {
      wx.showToast({ title: "当前角色无费用权限", icon: "none" })
      return
    }
    wx.navigateTo({ url: "/pages/cost/detail/index?id=p1" })
  }
})
