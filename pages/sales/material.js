const { can } = require("../../utils/permission")

Page({
  data: {
    canView: false,
    canEdit: true,
    roleName: "项目经理"
  },
  onShow() {
    const role = getApp().globalData.role || "project_manager"
    this.setData({
      canView: can(role, "viewSalesMaterial"),
      canEdit: can(role, "editSalesMaterial"),
      roleName: getApp().globalData.roleName || "项目经理"
    })
  },
  share() {
    if (!this.data.canView) {
      wx.showToast({ title: "当前角色无销售资料权限", icon: "none" })
      return
    }
    if (!this.data.canEdit) {
      wx.showToast({ title: "当前角色只能查看销售资料", icon: "none" })
      return
    }
    wx.showToast({ title: "已生成推广素材", icon: "success" })
  }
})
