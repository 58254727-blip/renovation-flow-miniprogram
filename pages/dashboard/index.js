const { can } = require("../../utils/permission")

const baseRiskStats = [
  { name: "即将超期", value: 5, desc: "2个水电验收逾期风险", color: "orange", url: "/pages/message/index" },
  { name: "超预算", value: 3, desc: "平均超出8.6%", color: "red", url: "/pages/cost/index?id=p1", permission: "viewCost" },
  { name: "整改未关", value: 7, desc: "4个待施工队提交", color: "blue", url: "/pages/rectification/list?id=p1" }
]

function getRiskStats(role) {
  return baseRiskStats.filter(item => !item.permission || can(role, item.permission))
}

Page({
  data: {
    roleName: "演示管理员",
    canView: true,
    canViewCost: true,
    month: "2030年4月",
    kpis: [
      { name: "在管项目", value: "46", trend: "+12%", tone: "green" },
      { name: "施工中", value: "29", trend: "63%", tone: "blue" },
      { name: "待验收", value: "8", trend: "需处理", tone: "orange" },
      { name: "已成交", value: "12", trend: "+4套", tone: "green" }
    ],
    riskStats: baseRiskStats,
    stages: [
      { name: "审批确认", count: 6, rate: 18 },
      { name: "施工准备", count: 4, rate: 12 },
      { name: "施工中", count: 19, rate: 58 },
      { name: "整改验收", count: 7, rate: 22 },
      { name: "交付同步", count: 10, rate: 31 }
    ],
    stores: [
      { name: "示范一店", count: 12, deal: 4, rate: 92 },
      { name: "示范三店", count: 9, deal: 3, rate: 76 },
      { name: "示范四店", count: 7, deal: 2, rate: 58 },
      { name: "示范五店", count: 6, deal: 1, rate: 44 }
    ],
    teams: [
      { name: "样例施工一队", projects: 8, score: 96, issue: "整改率 6%" },
      { name: "样例施工二队", projects: 6, score: 89, issue: "超期 1个" },
      { name: "样例施工三队", projects: 5, score: 82, issue: "整改率 14%" }
    ],
    sale: {
      synced: 10,
      showing: 38,
      dealRate: 26,
      avgIncrease: "15万"
    }
  },
  onShow() {
    const role = getApp().globalData.role || "hq_admin"
    this.setData({
      roleName: getApp().globalData.roleName || "演示管理员",
      canView: can(role, "viewDashboard"),
      canViewCost: can(role, "viewCost"),
      riskStats: getRiskStats(role)
    })
  },
  goApproval() {
    wx.switchTab({ url: "/pages/approval/list" })
  },
  goRisk(e) {
    if (!e.currentTarget.dataset.url) return
    if (e.currentTarget.dataset.url === "/pages/message/index") return wx.switchTab({ url: e.currentTarget.dataset.url })
    wx.navigateTo({ url: e.currentTarget.dataset.url })
  },
  goDelivery() {
    wx.navigateTo({ url: "/pages/delivery/index?id=p1" })
  },
  goSales() {
    wx.navigateTo({ url: "/pages/sales/material?id=p1" })
  },
  goTeamScore() {
    wx.navigateTo({ url: "/pages/team/score/index" })
  }
})
