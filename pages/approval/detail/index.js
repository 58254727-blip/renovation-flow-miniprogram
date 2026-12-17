const { approvals } = require("../../../utils/mock")
const { can } = require("../../../utils/permission")

const flow = [
  "外部系统审批",
  "门店店长确认",
  "片区负责人确认",
  "商务初审人确认",
  "商务复核人确认",
  "运营复核人确认",
  "项目经理审批",
  "派一个施工队/工长",
  "施工队接单并维护工人"
]

Page({
  data: {
    approval: approvals[0],
    roleName: "门店经理",
    canViewCost: false,
    flow,
    current: 1,
    comments: [
      { role: "外部系统", content: "房源、业主和装修预算已完成前置审批。", time: "04-28 09:30" },
      { role: "门店店长", content: "确认房源具备装修代卖条件，建议尽快分配项目经理。", time: "待处理" }
    ]
  },
  onLoad(options) {
    const snapshot = getApp().globalData.reviewPreview
    const approval = snapshot && snapshot.id === options.id ? snapshot : approvals.find(row => row.id === options.id)
    const step = approval && approval.flowSteps ? approval.flowSteps.findIndex(s => s.state === "current") : -1
    const current = !approval ? -1 : approval.status === "已进入施工" ? flow.length :
      step >= 0 ? step + 1 : flow.findIndex(x => "待" + x === approval.status)
    this.setData({ approval: approval || null, current })
  },
  onShow() {
    const app = getApp()
    const role = app.globalData.role || "store_manager"
    this.setData({
      roleName: app.globalData.roleName || "门店经理",
      canView: can(role, "viewProjectReceive"),
      canHandle: Boolean(this.data.approval && this.data.approval.canHandle),
      canViewCost: can(role, "viewCost")
    })
  },
  approve() {
    wx.showToast({ title: "已模拟审批通过", icon: "success" })
  },
  reject() {
    wx.showToast({ title: "已模拟驳回", icon: "none" })
  }
})
