const { approvals } = require("../../utils/mock")
const { can } = require("../../utils/permission")

const approvalFlow = [
  { status: "待门店店长确认", role: "store_manager", action: "门店店长确认", nextStatus: "待片区负责人确认", source: "门店店长已确认", next: "片区负责人" },
  { status: "待片区负责人确认", role: "district_lead", action: "片区负责人确认", nextStatus: "待商务初审人确认", source: "片区负责人已确认", next: "商务初审人" },
  { status: "待商务初审人确认", role: "commercial_reviewer", action: "商务初审人确认", nextStatus: "待商务复核人确认", source: "商务初审人已确认", next: "商务复核人" },
  { status: "待商务复核人确认", role: "commercial_lead", action: "商务复核人确认", nextStatus: "待运营复核人确认", source: "商务复核人已确认", next: "运营复核人" },
  { status: "待运营复核人确认", role: "operations_reviewer", action: "运营复核人确认", nextStatus: "待项目经理审批", source: "运营复核人已确认", next: "项目经理" },
  { status: "待项目经理审批", role: "project_manager", action: "项目经理审批", nextStatus: "待项目经理派施工队/工长", source: "项目经理已审批", next: "项目经理派单" },
  { status: "待项目经理派施工队/工长", role: "project_manager", action: "派唯一施工队/工长", nextStatus: "待施工队接单", source: "已派给施工队/工长", next: "施工队/工长" },
  { status: "待施工队接单", role: "worker", action: "施工队接单并维护工人", nextStatus: "已进入施工", source: "施工队已接单", next: "量尺/施工节点" }
]

function canHandleByRole(stepRole, currentRole) {
  if (currentRole === stepRole) return true
  if (currentRole === "hq_admin") return true
  return false
}

Page({
  data: {
    approvals,
    roleName: "项目经理",
    canApprove: false,
    canViewCost: false,
    role: "project_manager"
  },
  onShow() {
    const role = getApp().globalData.role || "project_manager"
    this.setData({
      role,
      roleName: getApp().globalData.roleName || "项目经理",
      canView: can(role, "viewProjectReceive"),
      canApprove: can(role, "approveApplication"),
      canViewCost: can(role, "viewCost"),
      approvals: this.decorateApprovals(this.data.approvals, role)
    })
  },
  decorateApprovals(list, role) {
    return list.map(item => {
      let actionText = "查看进度"
      let canHandle = false
      const step = approvalFlow.find(flow => flow.status === item.status)
      const currentIndex = approvalFlow.findIndex(flow => flow.status === item.status)
      const flowSteps = approvalFlow.map((flow, index) => ({
        label: flow.action.replace("确认", "").replace("审批", ""),
        state: item.status === "已进入施工" || index < currentIndex ? "done" : index === currentIndex ? "current" : ""
      }))
      if (step && canHandleByRole(step.role, role)) {
        actionText = step.action
        canHandle = true
      }
      return { ...item, actionText, canHandle, flowSteps }
    })
  },
  nextAction(e) {
    const id = e.currentTarget.dataset.id
    const target = this.data.approvals.find(item => item.id === id)
    if (!target || !target.canHandle) {
      wx.showToast({ title: "当前角色不能处理该节点", icon: "none" })
      return
    }
    const approvals = this.data.approvals.map(item => {
      if (item.id !== id) return item
      const step = approvalFlow.find(flow => flow.status === item.status)
      if (!step) return item
      const nextItem = {
        ...item,
        status: step.nextStatus,
        source: step.source,
        next: step.next
      }
      if (step.status === "待运营复核人确认") {
        nextItem.projectManager = "经理甲"
        nextItem.supervisor = "监理甲"
      }
      if (step.status === "待项目经理派施工队/工长") {
        nextItem.constructionTeam = "样例施工一队"
      }
      if (step.status === "待施工队接单") {
        nextItem.crew = "工长：工长甲；工人：水电/瓦工/木工/油工"
      }
      return nextItem
    })
    this.setData({ approvals: this.decorateApprovals(approvals, this.data.role) })
    wx.showToast({ title: "已处理", icon: "success" })
  },
  reject(e) {
    const id = e.currentTarget.dataset.id
    const target = this.data.approvals.find(item => item.id === id)
    if (!target || !target.canHandle) {
      wx.showToast({ title: "当前角色不能退回该节点", icon: "none" })
      return
    }
    const approvals = this.data.approvals.map(item => {
      if (item.id !== id) return item
      return { ...item, status: "已退回", next: "外部系统修改" }
    })
    this.setData({ approvals: this.decorateApprovals(approvals, this.data.role) })
    wx.showToast({ title: "已驳回", icon: "none" })
  },
  goDetail(e) {
    if (!this.data.canView) return
    const selected = this.data.approvals.find(row => row.id === e.currentTarget.dataset.id)
    if (!selected) return
    getApp().globalData.reviewPreview = selected
    wx.navigateTo({ url: "/pages/approval/detail/index?id=" + selected.id })
  }
})
