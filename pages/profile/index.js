const { getScopeText } = require("../../utils/permission")

Page({
  data: {
    user: getApp().globalData.user,
    roleKey: "project_manager",
    roleName: "项目经理",
    scopeText: "本人负责项目",
    org: "展示端 · 示范一店",
    stats: [
      { name: "我的项目", value: "12" },
      { name: "待验收", value: "3" },
      { name: "待整改", value: "2" }
    ],
    permissions: [
      "查看项目",
      "施工节点",
      "照片归档",
      "整改闭环",
      "交付确认"
    ]
  },
  onShow() {
    const app = getApp()
    const roleKey = app.globalData.role || "project_manager"
    this.setData({
      user: app.globalData.user,
      roleKey,
      roleName: app.globalData.roleName || "项目经理",
      scopeText: getScopeText(roleKey),
      org: app.globalData.org || "展示端 · 示范一店"
    })
  },
  goLogin() {
    wx.navigateTo({ url: "/pages/login/index" })
  },
  goOwner() {
    wx.navigateTo({ url: "/pages/owner/home?id=p1" })
  },
  goHelp() {
    wx.navigateTo({ url: "/pages/help/center/index" })
  },
  goMessage() {
    wx.switchTab({ url: "/pages/message/index" })
  }
})
