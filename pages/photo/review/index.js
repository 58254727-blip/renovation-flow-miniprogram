const photos = [
  { id: "p1", name: "开槽全景", slot: "隐蔽工程", status: "通过", note: "清晰可用" },
  { id: "p2", name: "水压测试", slot: "隐蔽工程", status: "待审核", note: "需监理确认数值" },
  { id: "p3", name: "管线走向", slot: "隐蔽工程", status: "需补拍", note: "厨房区域缺少近景" },
  { id: "p4", name: "封槽前照片", slot: "隐蔽工程", status: "通过", note: "已归档" }
]

Page({
  data: { photos, current: photos[0] },
  select(e) {
    const current = photos.find(item => item.id === e.currentTarget.dataset.id) || photos[0]
    this.setData({ current })
  },
  approve() {
    wx.showToast({ title: "已模拟通过", icon: "success" })
  },
  reject() {
    wx.showToast({ title: "已标记需补拍", icon: "none" })
  }
})
