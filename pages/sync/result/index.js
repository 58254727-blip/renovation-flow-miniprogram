const { projects } = require("../../../utils/mock")
const { getLatestSyncResult } = require("../../../utils/syncRecords")

Page({
  data: {
    project: projects[0],
    status: "success",
    mode: "update",
    resultTitle: "已更新展示端",
    resultSub: "装修过程时间线已更新到展示端",
    fields: []
  },
  onLoad(options) {
    const project = projects.find(item => item.id === options.id) || projects[0]
    const mode = options.mode || "update"
    const result = getLatestSyncResult(project.id)
    const selectedAssets = result.selectedAssets || []
    const visibleNodes = result.visibleNodes || []
    const countByType = type => selectedAssets.filter(item => item.type === type).length
    this.setData({
      project,
      status: options.status || "success",
      mode,
      resultTitle: mode === "first" ? "已同步展示端" : "已更新展示端",
      resultSub: mode === "first" ? "装修过程时间线已同步到展示端" : "装修过程时间线已更新到展示端",
      fields: [
        { name: "展示节点", value: `${visibleNodes.length || "-"}个`, ok: true },
        { name: "展示照片", value: `${countByType("image")}张`, ok: true },
        { name: "展示视频", value: `${countByType("video")}个 OSS 视频`, ok: true },
        { name: "全景链接", value: `${countByType("panorama")}条 URL`, ok: true },
        { name: "主材亮点", value: `${countByType("main_material")}项`, ok: true },
        { name: "家具软装", value: `${countByType("furniture")}项`, ok: true },
        { name: "公开对象", value: (result.publicTargetNames || ["客户可见", "房主可见"]).join("、"), ok: true }
      ]
    })
  },
  retry() {
    wx.navigateTo({ url: `/pages/sync/confirm/index?id=${this.data.project.id}&mode=update` })
  },
  goSales() {
    wx.navigateTo({ url: `/pages/sales/material?id=${this.data.project.id}` })
  },
  goHistory() {
    wx.navigateTo({ url: `/pages/sync/confirm/index?id=${this.data.project.id}&mode=update` })
  }
})
