const { projects } = require("../../../utils/mock")
const { can } = require("../../../utils/permission")
const { getUploadsByProject, readChoice, saveChoice } = require("../../../utils/constructionAssets")

const timeline = require("../../../utils/timeline")

const fallbackAssets = timeline.flatMap(node => node.assets.map(asset => ({
  ...asset, nodeId: node.nodeId, nodeName: node.node, uploader: node.author,
  createdText: node.date + " " + node.time, remark: node.log
})))

function normalizeAsset(asset, project) {
  return {
    projectId: project.id,
    projectTitle: project.title,
    nodeName: asset.nodeName || asset.node || asset.nodeId || "施工节点",
    uploader: asset.uploader || asset.owner || "施工人员",
    source: asset.source || "现场上传",
    createdText: asset.createdText || "05-12 16:20",
    status: asset.status || "待确认",
    syncStatus: asset.syncStatus || "未同步",
    publicVisible: asset.publicVisible !== false,
    selectedSync: asset.selectedSync !== false,
    remark: asset.remark || asset.meta || "该素材用于记录装修过程，项目经理或施工监理确认后可对客户/房主展示。",
    src: asset.src || "/assets/project-covers/cover-1.png",
    typeName: asset.typeName || "资料",
    ...asset
  }
}

Page({
  data: {
    project: projects[0],
    asset: null,
    roleName: "项目经理",
    canView: true,
    canEditPublic: false,
    canSync: false,
    canRectify: false,
    infoRows: [],
    statusRows: []
  },
  onLoad(options) {
    const project = projects.find(item => item.id === options.id) || projects[0]
    const uploads = getUploadsByProject(project.id)
    const asset = uploads.find(item => item.id === options.asset) ||
      fallbackAssets.find(item => item.id === options.asset) ||
      fallbackAssets[0]
    const assetId = asset.id
    const choice = readChoice(project.id, assetId)
    this.setData({ project, asset: normalizeAsset({ ...asset, id: assetId, projectId: project.id, ...choice }, project) })
    this.buildRows()
  },
  onShow() {
    const app = getApp()
    const role = app.globalData.role || "project_manager"
    this.setData({
      roleName: app.globalData.roleName || "项目经理",
      canView: can(role, "viewPhotoArchive") || can(role, "viewNodeList"),
      canEditPublic: can(role, "syncShowcase") || can(role, "reviewAcceptance"),
      canSync: can(role, "syncShowcase"),
      canRectify: can(role, "createRectification")
    })
  },
  buildRows() {
    const asset = this.data.asset
    this.setData({
      infoRows: [
        { label: "所属项目", value: asset.projectTitle },
        { label: "所属节点", value: asset.nodeName },
        { label: "上传人", value: asset.uploader },
        { label: "上传来源", value: asset.source },
        { label: "上传时间", value: asset.createdText }
      ],
      statusRows: [
        { label: "公开状态", value: asset.publicVisible ? "客户/房主可见" : "已隐藏" },
        { label: "本次同步", value: asset.selectedSync ? "参与同步" : "不参与同步" },
        { label: "同步状态", value: asset.syncStatus },
        { label: "当前状态", value: asset.status }
      ]
    })
  },
  updateChoice(patch) {
    const asset = this.data.asset
    saveChoice(this.data.project.id, asset.id, patch)
    this.setData({ asset: { ...asset, ...patch } })
  },
  togglePublic() {
    if (!this.data.canEditPublic) {
      wx.showToast({ title: "当前角色不能调整公开状态", icon: "none" })
      return
    }
    this.updateChoice({ publicVisible: !this.data.asset.publicVisible })
    this.buildRows()
  },
  toggleSync() {
    if (!this.data.canSync) {
      wx.showToast({ title: "当前角色无同步权限", icon: "none" })
      return
    }
    this.updateChoice({ selectedSync: !this.data.asset.selectedSync })
    this.buildRows()
  },
  confirmSyncable() {
    if (!this.data.canEditPublic) {
      wx.showToast({ title: "当前角色不能确认素材", icon: "none" })
      return
    }
    this.updateChoice({ status: "可同步", publicVisible: true, selectedSync: true })
    this.buildRows()
    wx.showToast({ title: "已确认可同步", icon: "success" })
  },
  createRectification() {
    if (!this.data.canRectify) {
      wx.showToast({ title: "当前角色不能发起整改", icon: "none" })
      return
    }
    wx.navigateTo({ url: `/pages/rectification/list?id=${this.data.project.id}` })
  }
})
