const { can } = require("../../utils/permission")

const { rectifications } = require("../../utils/mock")

Page({
  data: {
    role: "project_manager",
    canReview: true,
    canSubmit: false
  },
  onLoad({id}) {
    const issue = rectifications.find(r => r.id === id) || rectifications.find(r => r.projectId === id)
    this.setData({ issue: issue || null })
  },
  onShow() {
    const role = getApp().globalData.role || "project_manager"
    this.setData({
      role,
      canReview: can(role, "reviewRectification"),
      canSubmit: can(role, "submitRectification")
    })
  },
  submit() {
    wx.showToast({ title: "整改已提交", icon: "success" })
  },
  pass() {
    if (!this.data.canReview) {
      wx.showToast({ title: "仅项目经理可复验", icon: "none" })
      return
    }
    wx.showToast({ title: "复验通过", icon: "success" })
  }
})
