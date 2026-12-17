const { projects } = require("../../../utils/mock")
const { getUploadsByProject, readChoice, saveChoice } = require("../../../utils/constructionAssets")
const { can } = require("../../../utils/permission")
const { saveSyncResult, getSyncHistory } = require("../../../utils/syncRecords")

const timeline = require("../../../utils/timeline")

const defaultTimeline = timeline.map(node => ({
  id: node.id,
  nodeId: node.nodeId,
  date: node.date,
  node: node.node,
  log: node.log,
  hidden: false,
  assets: node.assets.map(asset => ({ ...asset, hidden: false }))
}))

function getDraftKey(projectId) {
  return `syncTimelineDraft:${projectId || "default"}`
}

function buildSummary(timeline) {
  const visibleNodes = timeline.filter(node => !node.hidden).map(node => ({ ...node, assets: node.assets.filter(asset => !asset.hidden) }))
  const visibleAssets = visibleNodes.flatMap(node => node.assets.filter(asset => !asset.hidden))
  const count = type => visibleAssets.filter(asset => asset.type === type).length
  return {
    visibleNodes,
    visibleAssets,
    imageCount: count("image"),
    videoCount: count("video"),
    panoramaCount: count("panorama"),
    materialCount: count("main_material"),
    furnitureCount: count("furniture")
  }
}

function buildDisplayTimeline(timeline) {
  return timeline.map(node => {
    const visibleAssets = node.assets.filter(asset => !asset.hidden)
    const images = node.assets.filter(asset => asset.type === "image")
    const otherAssets = node.assets.filter(asset => asset.type !== "image")
    return {
      ...node,
      images,
      otherAssets,
      assetCount: visibleAssets.length
    }
  })
}

function buildHistory(records) {
  return (records || []).slice(0, 5).map(record => ({
    ...record,
    assetSummary: `${record.stats.images}张照片 / ${record.stats.videos}个视频 / ${record.stats.panoramas}条全景`
  }))
}

function withUploadedAssets(timeline, projectId) {
  const uploads = getUploadsByProject(projectId)
  // Merge construction-team uploads into the public sync timeline. Uploaded
  // assets remain attached to their construction node, so the public display can
  // stay as one chronological process instead of a separate photo-picking flow.
  return timeline.map(node => ({
    ...node,
    assets: node.assets.concat(
      uploads.filter(asset => {
        const belongsToNode = asset.nodeId === node.nodeId
        const alreadyExists = node.assets.some(item => item.id === asset.id)
        return belongsToNode && !alreadyExists
      })
    ).map(asset => {
      const choice = readChoice(projectId, asset.id)
      const hidden = choice.publicVisible === false || choice.selectedSync === false
      return { ...asset, hidden }
    })
  }))
}

Page({
  data: {
    project: projects[0],
    roleName: "项目经理",
    canSync: false,
    timeline: defaultTimeline,
    displayTimeline: buildDisplayTimeline(defaultTimeline),
    summary: buildSummary(defaultTimeline),
    syncHistory: [],
    submitText: "确认同步"
  },
  onLoad(options) {
    const project = projects.find(item => item.id === options.id) || projects[0]
    const hasSyncedBefore = options.mode !== "first"
    this.setData({
      project,
      submitText: hasSyncedBefore ? "确认更新同步" : "确认同步"
    })
  },
  onShow() {
    const app = getApp()
    const role = app.globalData.role || "project_manager"
    const canSync = can(role, "syncShowcase")
    this.setData({
      roleName: app.globalData.roleName || "项目经理",
      canSync
    })
    if (!canSync) return
    this.loadDraft()
    this.refresh()
  },
  loadDraft() {
    const draft = wx.getStorageSync(getDraftKey(this.data.project.id))
    if (draft && draft.timeline) {
      this.setData({ timeline: draft.timeline })
    }
  },
  persistDraft() {
    wx.setStorageSync(getDraftKey(this.data.project.id), {
      projectId: this.data.project.id,
      timeline: this.data.timeline,
      updatedAt: Date.now()
    })
  },
  refresh() {
    const timeline = withUploadedAssets(this.data.timeline, this.data.project.id)
    this.setData({
      timeline,
      summary: buildSummary(timeline),
      displayTimeline: buildDisplayTimeline(timeline),
      syncHistory: buildHistory(getSyncHistory(this.data.project.id))
    })
  },
  toggleNode(e) {
    if (!this.ensureCanSync()) return
    const id = e.currentTarget.dataset.id
    const timeline = this.data.timeline.map(node => node.id === id ? { ...node, hidden: !node.hidden } : node)
    this.setData({ timeline })
    this.persistDraft()
    this.refresh()
  },
  toggleAsset(e) {
    if (!this.ensureCanSync()) return
    // Hiding one asset only removes it from this sync display. It does not delete
    // the original construction evidence, which keeps internal records complete.
    const nodeId = e.currentTarget.dataset.node
    const assetId = e.currentTarget.dataset.asset
    const stage = this.data.timeline.find(node => node.id === nodeId)
    const current = stage && stage.assets.find(asset => asset.id === assetId)
    if (!current) return
    if (readChoice(this.data.project.id, assetId).publicVisible === false) {
      wx.showToast({ title: "请先在素材详情恢复公开", icon: "none" })
      return
    }
    saveChoice(this.data.project.id, assetId, { selectedSync: !!current.hidden })
    const timeline = this.data.timeline.map(node => {
      if (node.id !== nodeId) return node
      return {
        ...node,
        assets: node.assets.map(asset => asset.id === assetId ? { ...asset, hidden: !asset.hidden } : asset)
      }
    })
    this.setData({ timeline })
    this.persistDraft()
    this.refresh()
  },
  resetAll() {
    if (!this.ensureCanSync()) return
    for (const node of this.data.timeline) {
      for (const asset of node.assets) saveChoice(this.data.project.id, asset.id, {selectedSync: true})
    }
    const timeline = this.data.timeline.map(node => ({
      ...node,
      hidden: false,
      assets: node.assets.map(asset => ({ ...asset, hidden: false }))
    }))
    this.setData({ timeline })
    this.persistDraft()
    this.refresh()
    wx.showToast({ title: "已恢复可见素材", icon: "success" })
  },
  confirmSync() {
    if (!this.ensureCanSync()) return
    const summary = buildSummary(withUploadedAssets(this.data.timeline, this.data.project.id))
    if (!summary.visibleNodes.length || !summary.visibleAssets.length) {
      wx.showToast({ title: "至少保留一个节点和素材", icon: "none" })
      return
    }
    const app = getApp()
    // Sync is intentionally repeatable: every confirmation represents the latest
    // curated construction timeline that should be shown in the demo listing.
    saveSyncResult(this.data.project.id, {
      projectId: this.data.project.id,
      mode: "update",
      timeline: this.data.timeline,
      selectedAssets: summary.visibleAssets,
      visibleNodes: summary.visibleNodes,
      publicTargetNames: ["客户可见", "房主可见"],
      operatorName: app.globalData.roleName || "项目经理",
      operatorRole: app.globalData.role || "project_manager",
      syncedAt: Date.now()
    })
    wx.navigateTo({ url: `/pages/sync/result/index?id=${this.data.project.id}&status=success&mode=update` })
  },
  ensureCanSync() {
    if (this.data.canSync) return true
    wx.showToast({ title: "当前角色无同步展示端权限", icon: "none" })
    return false
  }
})
