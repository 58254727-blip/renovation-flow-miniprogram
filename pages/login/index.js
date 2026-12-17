const { roles } = require("../../utils/mock")

Page({
  data: {
    roles,
    current: "project_manager"
  },
  selectRole(e) {
    this.setData({ current: e.currentTarget.dataset.role })
  },
  enter() {
    const role = this.data.roles.find(item => item.key === this.data.current)
    getApp().globalData.role = this.data.current
    getApp().globalData.roleName = role ? role.name : "项目经理"
    wx.switchTab({ url: "/pages/home/index" })
  }
})
