const { projects } = require("../../../utils/mock")
const { can } = require("../../../utils/permission")
const { getUploadsByProject } = require("../../../utils/constructionAssets")

const timeline = require("../../../utils/timeline")

function withUploadedAssets(items, projectId) {
  const uploads = getUploadsByProject(projectId)
  // Construction process is the internal source screen for the later public sync.
  // It combines fixed demo timeline data with locally uploaded trial assets.
  return items.map(item => ({
    ...item,
    assets: item.assets.concat(uploads.filter(asset => asset.nodeId === item.nodeId))
  }))
}

function enrichTimeline(items) {
  // Split assets by media type so WXML can render large image grids first, then
  // video/panorama/material chips. This matches the business goal of showing
  // renovation quality primarily through photos.
  return items.map(item => {
    const images = item.assets.filter(asset => asset.type === "image")
    const videos = item.assets.filter(asset => asset.type === "video")
    const panoramas = item.assets.filter(asset => asset.type === "panorama")
    const materials = item.assets.filter(asset => asset.type === "main_material" || asset.type === "furniture")
    return {
      ...item,
      imageCount: images.length,
      videoCount: videos.length,
      panoramaCount: panoramas.length,
      materialCount: materials.length,
      visibleImages: images.slice(0, 6),
      richAssets: item.assets.filter(asset => asset.type !== "image")
    }
  })
}

Page({
  data: {
    project: projects[0],
    role: "project_manager",
    roleName: "项目经理",
    activeTab: "timeline",
    tabs: [
      { key: "timeline", name: "时间线" },
      { key: "assets", name: "资料" },
      { key: "acceptance", name: "验收" },
      { key: "rectification", name: "整改" }
    ],
    permissions: {},
    canOperateUpload: false,
    canOperateAcceptance: false,
    canOperateRectification: false,
    timeline: enrichTimeline(timeline),
    assetStats: []
  },
  onLoad(options) {
    const project = projects.find(item => item.id === options.id) || projects[0]
    this.setData({ project })
  },
  onShow() {
    const app = getApp()
    const role = app.globalData.role || "project_manager"
    const enrichedTimeline = enrichTimeline(withUploadedAssets(timeline, this.data.project.id))
    const permissions = {
      viewNodeList: can(role, "viewNodeList"),
      viewConstructionLog: can(role, "viewConstructionLog"),
      viewPhotoArchive: can(role, "viewPhotoArchive"),
      updateNodeProgress: can(role, "updateNodeProgress"),
      uploadNodePhoto: can(role, "uploadNodePhoto"),
      reviewAcceptance: can(role, "reviewAcceptance"),
      viewRectification: can(role, "viewRectification"),
      createRectification: can(role, "createRectification")
    }
    this.setData({
      role,
      roleName: app.globalData.roleName || "项目经理",
      permissions,
      canOperateUpload: permissions.updateNodeProgress || permissions.uploadNodePhoto,
      canOperateAcceptance: permissions.reviewAcceptance,
      canOperateRectification: permissions.createRectification,
      timeline: enrichedTimeline,
      assetStats: this.buildAssetStats(enrichedTimeline)
    })
  },
  buildAssetStats(items) {
    const allAssets = items.reduce((list, item) => list.concat(item.assets), [])
    return [
      { name: "图片", value: `${allAssets.filter(item => item.type === "image").length}张` },
      { name: "视频", value: `${allAssets.filter(item => item.type === "video").length}个` },
      { name: "全景", value: `${allAssets.filter(item => item.type === "panorama").length}条` },
      { name: "主材家具", value: `${allAssets.filter(item => item.type === "main_material" || item.type === "furniture").length}项` }
    ]
  },
  changeTab(e) {
    this.setData({ activeTab: e.currentTarget.dataset.tab })
  },
  goNodeDetail(e) {
    const nodeId = e.currentTarget.dataset.node
    wx.navigateTo({ url: `/pages/node/detail?id=${this.data.project.id}&node=${nodeId}` })
  },
  goUpload(e) {
    if (!this.data.canOperateUpload) {
      wx.showToast({ title: "当前角色无上传权限", icon: "none" })
      return
    }
    const nodeId = e.currentTarget.dataset.node
    wx.navigateTo({ url: `/pages/node/list?id=${this.data.project.id}&node=${nodeId || ""}` })
  },
  goArchive() {
    wx.navigateTo({ url: `/pages/photo/archive/index?id=${this.data.project.id}` })
  },
  goAcceptance(e) {
    if (!this.data.canOperateAcceptance) {
      wx.showToast({ title: "当前角色无验收权限", icon: "none" })
      return
    }
    const nodeId = e.currentTarget.dataset.node
    wx.navigateTo({ url: `/pages/acceptance/index?id=${this.data.project.id}&node=${nodeId || ""}` })
  },
  goRectification() {
    if (!this.data.permissions.viewRectification) {
      wx.showToast({ title: "当前角色无整改权限", icon: "none" })
      return
    }
    wx.navigateTo({ url: `/pages/rectification/list?id=${this.data.project.id}` })
  },
  previewAsset(e) {
    const nodeId = e.currentTarget.dataset.node
    const type = e.currentTarget.dataset.type
    const assetId = e.currentTarget.dataset.asset || (type === "image" ? "demo-image" : type === "video" ? "demo-video" : "")
    wx.navigateTo({ url: `/pages/asset/detail/index?id=${this.data.project.id}&node=${nodeId || ""}&asset=${assetId}` })
  }
})
