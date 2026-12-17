const coverPool = [
  "/assets/project-covers/cover-1.png",
  "/assets/project-covers/cover-2.png",
  "/assets/project-covers/cover-3.png",
  "/assets/project-covers/cover-4.png"
]

// Demo upload store for the trial mini program.
// In production, image/video files should be uploaded to Aliyun OSS by backend
// signed upload APIs, and this module can be replaced by API calls that return
// persistent file IDs, OSS URLs, thumbnails, and audit status.
const typeNameMap = {
  image: "图片",
  video: "视频",
  panorama: "全景",
  main_material: "主材",
  furniture: "家具"
}

const titleMap = {
  image: ["现场补充照片", "施工过程照片", "节点细节照片"],
  video: ["现场施工视频", "节点讲解视频", "验收过程视频"],
  panorama: ["现场 720 全景", "节点全景 URL"],
  main_material: ["主材进场记录", "材料品牌记录", "用料细节记录"],
  furniture: ["家具软装记录", "软装搭配记录"]
}

function getStorageKey(projectId) {
  return `constructionUploads:${projectId || "default"}`
}

function readUploads(projectId) {
  // Local storage keeps the prototype usable without a backend. It is not the
  // final source of truth and should not be used for cross-device data.
  return wx.getStorageSync(getStorageKey(projectId)) || []
}

function saveUploads(projectId, uploads) {
  wx.setStorageSync(getStorageKey(projectId), uploads)
}

function createUpload(projectId, nodeId, type, extra = {}) {
  const current = readUploads(projectId)
  const sameTypeCount = current.filter(item => item.nodeId === nodeId && item.type === type).length
  const titles = titleMap[type] || ["现场资料"]
  const title = extra.title || titles[sameTypeCount % titles.length]
  const now = new Date()
  const asset = {
    id: `upload-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
    projectId,
    nodeId,
    type,
    typeName: typeNameMap[type] || "资料",
    title,
    src: type === "image" ? coverPool[current.length % coverPool.length] : "",
    url: type === "panorama" ? extra.url || "https://tour.example.org/sample/site-demo" : "",
    meta: extra.meta || "施工人员上传 · 待项目经理/监理确认",
    status: extra.status || "待确认",
    // hidden=false means the asset is available for later showcase sync by default.
    // The sync page can hide a single asset without deleting the construction record.
    hidden: false,
    createdAt: now.getTime(),
    createdText: `${now.getMonth() + 1}-${now.getDate()} ${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`
  }
  saveUploads(projectId, [asset].concat(current))
  return asset
}

function getUploadsByProject(projectId) {
  return readUploads(projectId)
}

function getUploadsByNode(projectId, nodeId) {
  return readUploads(projectId).filter(item => item.nodeId === nodeId)
}

function readChoice(projectId, assetId) {
  return wx.getStorageSync("sample:visibility:" + projectId + ":" + assetId) || {}
}

function saveChoice(projectId, assetId, change) {
  const key = "sample:visibility:" + projectId + ":" + assetId
  wx.setStorageSync(key, { ...readChoice(projectId, assetId), ...change })
}

module.exports = {
  readChoice,
  saveChoice,
  createUpload,
  getUploadsByProject,
  getUploadsByNode
}
