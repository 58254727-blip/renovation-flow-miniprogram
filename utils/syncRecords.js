function getResultKey(projectId) {
  return `syncResult:${projectId || "default"}`
}

function getHistoryKey(projectId) {
  return `syncHistory:${projectId || "default"}`
}

function formatTime(timestamp) {
  const date = new Date(timestamp || Date.now())
  const pad = value => String(value).padStart(2, "0")
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())} ${pad(date.getHours())}:${pad(date.getMinutes())}`
}

function countByType(assets, type) {
  return (assets || []).filter(item => item.type === type).length
}

function buildRecord(payload) {
  const selectedAssets = payload.selectedAssets || []
  const visibleNodes = payload.visibleNodes || []
  const hiddenAssets = (payload.timeline || []).flatMap(node => (node.assets || []).filter(asset => asset.hidden))
  const syncedAt = payload.syncedAt || Date.now()
  // A sync record is an operation snapshot, not the complete public page payload.
  // It keeps enough statistics for audit/history while allowing repeated syncs
  // after new photos, videos, panorama URLs, materials, or furniture are added.
  return {
    id: `sync-${syncedAt}`,
    projectId: payload.projectId,
    mode: payload.mode || "update",
    result: payload.result || "success",
    operatorName: payload.operatorName || "项目经理 甲",
    operatorRole: payload.operatorRole || "项目经理",
    syncedAt,
    syncedText: formatTime(syncedAt),
    publicTargetNames: payload.publicTargetNames || ["客户可见", "房主可见"],
    visibleNodes,
    selectedAssets,
    hiddenCount: hiddenAssets.length,
    stats: {
      nodes: visibleNodes.length,
      images: countByType(selectedAssets, "image"),
      videos: countByType(selectedAssets, "video"),
      panoramas: countByType(selectedAssets, "panorama"),
      materials: countByType(selectedAssets, "main_material"),
      furniture: countByType(selectedAssets, "furniture")
    }
  }
}

function saveSyncResult(projectId, payload) {
  const record = buildRecord(payload)
  // Store latest result for the result page, and keep a short history list for
  // managers to check when the project was pushed to the demo listing again.
  wx.setStorageSync(getResultKey(projectId), {
    ...payload,
    record
  })
  const history = wx.getStorageSync(getHistoryKey(projectId)) || []
  wx.setStorageSync(getHistoryKey(projectId), [record].concat(history).slice(0, 30))
  return record
}

function getLatestSyncResult(projectId) {
  return wx.getStorageSync(getResultKey(projectId)) || {}
}

function getSyncHistory(projectId) {
  return wx.getStorageSync(getHistoryKey(projectId)) || []
}

module.exports = {
  saveSyncResult,
  getLatestSyncResult,
  getSyncHistory,
  formatTime
}
