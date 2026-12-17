const { projects, projectNodes, nodeStandards } = require("../../utils/mock")
const { can } = require("../../utils/permission")

Page({
  data: {
    project: projects[0],
    node: projectNodes[3],
    standard: nodeStandards["水电"],
    result: "pass",
    checks: [
      "照片是否覆盖施工前、施工中、完工后的关键位置",
      "照片是否清晰展示隐蔽工程、收口、平整度等重点部位",
      "视频是否能看清现场整体情况和关键施工细节",
      "照片/视频是否能支撑通过或整改判断",
      "发现问题时是否能定位到具体房间和部位"
    ],
    role: "project_manager",
    canReview: true
  },
  onLoad(options) {
    const project = projects.find(item => item.id === options.id) || projects[0]
    const node = projectNodes.find(item => item.id === options.node) || projectNodes.find(item => item.type === project.node.replace("工程", "")) || projectNodes[3]
    const standard = nodeStandards[node.type] || nodeStandards["水电"]
    this.setData({
      project,
      node,
      standard
    })
  },
  onShow() {
    const role = getApp().globalData.role || "project_manager"
    this.setData({
      role,
      canReview: can(role, "reviewAcceptance")
    })
  },
  setResult(e) {
    this.setData({ result: e.currentTarget.dataset.result })
  },
  confirm() {
    if (!this.data.canReview) {
      wx.showToast({ title: "当前角色只能提交资料，不能最终验收", icon: "none" })
      return
    }
    if (this.data.result === "fix") {
      wx.navigateTo({ url: `/pages/rectification/detail?id=${this.data.project.id}` })
    } else {
      wx.showToast({ title: "验收通过", icon: "success" })
    }
  }
})
