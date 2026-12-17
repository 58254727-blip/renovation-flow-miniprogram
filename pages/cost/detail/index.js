const { can } = require("../../../utils/permission")

Page({
  data: {
    canView: false,
    canEdit: false,
    roleName: "项目经理",
    request: {
      title: "水电材料费用",
      amount: "¥15,000",
      payee: "样例施工一队",
      node: "水电工程",
      status: "待项目经理确认",
      invoice: "待补充"
    },
    auditFlow: [
      { role: "施工队", action: "提交费用和票据", status: "已提交" },
      { role: "项目经理", action: "确认费用合理性", status: "待处理" },
      { role: "财务", action: "审核票据并付款", status: "待处理" }
    ]
  },
  onShow() {
    const app = getApp()
    const role = app.globalData.role || "project_manager"
    this.setData({
      roleName: app.globalData.roleName || "项目经理",
      canView: can(role, "viewCost"),
      canEdit: can(role, "editCost")
    })
  },
  approve() {
    if (!this.data.canEdit) {
      wx.showToast({ title: "当前角色不能确认费用", icon: "none" })
      return
    }
    wx.showToast({ title: "已模拟确认费用", icon: "success" })
  },
  reject() {
    if (!this.data.canEdit) {
      wx.showToast({ title: "当前角色不能退回费用", icon: "none" })
      return
    }
    wx.showToast({ title: "已退回补充票据", icon: "none" })
  }
})
