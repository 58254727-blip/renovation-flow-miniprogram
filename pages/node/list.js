const { projects } = require("../../utils/mock")
const { can } = require("../../utils/permission")
const { createUpload, getUploadsByNode } = require("../../utils/constructionAssets")

const uploadStatuses = [
  { key: "local", name: "本地记录" },
  { key: "oss", name: "待传 OSS" },
  { key: "review", name: "待验收确认" }
]

const nodeNameMap = {
  n1: "量房评估",
  n4: "水电工程",
  n5: "瓦工工程",
  n8: "安装保洁"
}

Page({
  data: {
    project: projects[0],
    role: "project_manager",
    roleName: "项目经理",
    canView: false,
    permissions: {},
    isWorkerMode: false,
    canUpload: false,
    canReview: false,
    currentNodeId: "n4",
    nodeInfo: {
      index: "3/12",
      name: "水电工程",
      status: "施工中",
      owner: "经理甲",
      deadline: "今日 18:00",
      progress: 62
    },
    todayTasks: [
      { name: "上传节点过程照片", status: "待上传" },
      { name: "上传施工讲解视频", status: "待上传" },
      { name: "补充关键部位特写", status: "待补充" }
    ],
    photos: [],
    videos: [],
    panoramas: [],
    materialRecords: [],
    constructionLog: "今日完成节点施工资料整理，验收主要查看现场照片和施工视频，其他资料只作为补充。",
    checks: [
      "照片是否覆盖施工前、施工中、完工后的关键位置",
      "照片是否清晰展示隐蔽工程、收口、平整度等重点部位",
      "视频是否能看清现场整体情况和关键施工细节",
      "照片/视频是否能支撑通过或整改判断",
      "发现问题时是否能定位到具体房间和部位"
    ],
    result: "pass",
    uploadStatuses
  },
  onLoad(options) {
    const project = projects.find(item => item.id === options.id) || projects[0]
    const currentNodeId = options.node || "n4"
    this.setData({
      project,
      currentNodeId,
      nodeInfo: {
        ...this.data.nodeInfo,
        name: nodeNameMap[currentNodeId] || "水电工程"
      }
    })
  },
  onShow() {
    const app = getApp()
    const role = app.globalData.role || "project_manager"
    const permissions = {
      updateNodeProgress: can(role, "updateNodeProgress"),
      uploadNodePhoto: can(role, "uploadNodePhoto"),
      reviewAcceptance: can(role, "reviewAcceptance"),
      viewInspection: can(role, "viewInspection")
    }
    this.setData({
      role,
      roleName: app.globalData.roleName || "项目经理",
      canView: can(role, "viewNodeList"),
      permissions,
      isWorkerMode: role === "worker" || role === "crew_worker",
      canUpload: permissions.updateNodeProgress || permissions.uploadNodePhoto,
      canReview: permissions.reviewAcceptance
    })
    this.loadUploadedAssets()
  },
  canUploadMedia() {
    return this.data.canUpload
  },
  loadUploadedAssets() {
    const assets = getUploadsByNode(this.data.project.id, this.data.currentNodeId)
    this.setData({
      photos: assets.filter(item => item.type === "image"),
      videos: assets.filter(item => item.type === "video"),
      panoramas: assets.filter(item => item.type === "panorama"),
      materialRecords: assets.filter(item => item.type === "main_material" || item.type === "furniture")
    })
  },
  addAsset(type, toastName) {
    if (!this.canUploadMedia()) {
      wx.showToast({ title: "当前角色无上传权限", icon: "none" })
      return
    }
    createUpload(this.data.project.id, this.data.currentNodeId, type)
    this.loadUploadedAssets()
    wx.showToast({ title: `${toastName}已记录`, icon: "success" })
  },
  uploadPhoto() {
    this.addAsset("image", "照片")
  },
  uploadVideo() {
    this.addAsset("video", "视频")
  },
  editPanorama() {
    this.addAsset("panorama", "全景URL")
  },
  addMaterial() {
    this.addAsset("main_material", "主材")
  },
  addFurniture() {
    this.addAsset("furniture", "家具")
  },
  editLog() {
    if (!this.canUploadMedia()) {
      wx.showToast({ title: "当前角色无日志权限", icon: "none" })
      return
    }
    this.setData({
      constructionLog: `${this.data.nodeInfo.name}已补充施工日志，现场资料已进入待确认公开状态。`
    })
    wx.showToast({ title: "施工日志已更新", icon: "success" })
  },
  previewPanorama() {
    wx.showToast({ title: "试用版：全景预览入口", icon: "none" })
  },
  goAssetDetail(e) {
    wx.navigateTo({ url: `/pages/asset/detail/index?id=${this.data.project.id}&node=${this.data.currentNodeId}&asset=${e.currentTarget.dataset.asset}` })
  },
  submitProgress() {
    if (!this.data.canUpload) {
      wx.showToast({ title: "当前角色无提交权限", icon: "none" })
      return
    }
    this.setData({
      nodeInfo: { ...this.data.nodeInfo, progress: Math.min(100, this.data.nodeInfo.progress + 8), status: "待确认" }
    })
    wx.showToast({ title: "节点进度已提交", icon: "success" })
  },
  selectResult(e) {
    this.setData({ result: e.currentTarget.dataset.result })
  },
  submitAcceptance() {
    if (!this.data.permissions.reviewAcceptance) {
      wx.showToast({ title: "当前角色无验收权限", icon: "none" })
      return
    }
    wx.showToast({ title: "验收结果已提交", icon: "success" })
  }
})
