const { projects, projectNodes, nodeStandards } = require("../../utils/mock")
const { can } = require("../../utils/permission")

Page({
  data: {
    project: projects[0],
    node: projectNodes[3],
    standard: nodeStandards["水电"],
    role: "project_manager",
    roleName: "项目经理",
    nodeStatus: "施工中",
    photoCounts: [2, 4, 1, 11],
    permissions: {}
  },
  onLoad(options) {
    const project = projects.find(item => item.id === options.id) || projects[0]
    const node = projectNodes.find(item => item.id === options.node) || projectNodes.find(item => item.type === project.node.replace("工程", "")) || projectNodes[3]
    const standard = nodeStandards[node.type] || nodeStandards["水电"]
    this.setData({
      project,
      node,
      standard,
      nodeStatus: node.status,
      photoCounts: standard.photoSlots.map((_, index) => index === 0 ? Math.max(1, Math.floor(node.photos / 4)) : index === 1 ? Math.max(0, Math.floor(node.photos / 3)) : index === 2 ? Math.max(0, Math.floor(node.photos / 5)) : Math.max(0, node.photos - Math.floor(node.photos / 4) - Math.floor(node.photos / 3) - Math.floor(node.photos / 5)))
    })
  },
  onShow() {
    const role = getApp().globalData.role || "project_manager"
    this.setData({
      role,
      roleName: getApp().globalData.roleName || "项目经理",
      permissions: {
        uploadNodePhoto: can(role, "uploadNodePhoto"),
        updateNodeProgress: can(role, "updateNodeProgress"),
        submitNodeForAcceptance: can(role, "submitNodeForAcceptance"),
        reviewAcceptance: can(role, "reviewAcceptance")
      }
    })
  },
  startWork() {
    if (!this.data.permissions.updateNodeProgress) {
      wx.showToast({ title: "当前角色不能更新施工进度", icon: "none" })
      return
    }
    this.setData({ nodeStatus: "施工中" })
    wx.showToast({ title: "已更新为施工中", icon: "success" })
  },
  finishWork() {
    if (!this.data.permissions.updateNodeProgress) {
      wx.showToast({ title: "当前角色不能更新施工进度", icon: "none" })
      return
    }
    this.setData({ nodeStatus: "已完工" })
    wx.showToast({ title: "已更新为完工", icon: "success" })
  },
  upload(e) {
    if (!this.data.permissions.uploadNodePhoto) {
      wx.showToast({ title: "当前角色不能上传照片", icon: "none" })
      return
    }
    const index = Number(e.currentTarget.dataset.index)
    const photoCounts = this.data.photoCounts.slice()
    photoCounts[index] = photoCounts[index] + 1
    this.setData({ photoCounts })
    wx.showToast({ title: "照片已上传", icon: "success" })
  },
  submitProgress() {
    if (!this.data.permissions.submitNodeForAcceptance) {
      wx.showToast({ title: "仅施工队/工长可提交验收", icon: "none" })
      return
    }
    this.setData({ nodeStatus: "待验收" })
    wx.showToast({ title: "已提交监理/项目经理验收", icon: "success" })
  },
  submit() {
    wx.navigateTo({ url: `/pages/acceptance/index?id=${this.data.project.id}&node=${this.data.node.id}` })
  }
})
