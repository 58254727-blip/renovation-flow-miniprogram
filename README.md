# 筑记 · 装修流程小程序

**Renovation Flow** is a WeChat Mini Program demo for tracking renovation work, reviewing defects and preparing a handover. It runs locally with fictional projects and illustrated rooms.

从门店接单到施工交付，一套房的进展可以沿同一条时间线查看。项目经理能在展示前逐项检查施工记录，隐藏不适合展示的照片，保留内部原记录。

| 客厅 | 卧室 | 厨房 | 浴室 |
|:---:|:---:|:---:|:---:|
| ![客厅示意图](assets/project-covers/cover-1.png) | ![卧室示意图](assets/project-covers/cover-2.png) | ![厨房示意图](assets/project-covers/cover-3.png) | ![浴室示意图](assets/project-covers/cover-4.png) |

## 试走一个项目

用微信开发者工具导入仓库根目录，按工具提示选择测试号或本地体验。前端无需安装依赖或启动数据库。

1. **查看进度**　选择「项目经理」进入「项目」，打开「样板间 A」。在施工时间线查看量房、水电、瓦工和软装记录。
2. **发起整改**　从「我的」切换为「施工监理」，进入验收页，选择需要整改的结果。在整改中心查看问题、责任方和截止时间。
3. **核对交付**　切回项目经理，在同步确认页隐藏一张照片，查看展示数量的变化。确认后可以查阅本地同步记录。

## 演示范围

项目包含 31 个注册页面，覆盖项目接收、派工、节点记录、巡检、验收、整改、用料、费用和交付等场景。页面使用虚构项目与示意插画，金额、人员、项目编号和看板数字仅供演示。

- 角色切换用于观察界面差异。正式应用需要服务端鉴权。
- 素材、展示选择和同步记录使用本机缓存。清除小程序缓存可重置这些记录。
- 部分审批、通知、费用及上传交互仅模拟界面反馈。该版本不连接真实业务系统，不发送真实通知，不处理支付，也不会把资料发布到外部平台。

## 运行检查

使用 Node.js 20 或以上版本，在仓库根目录执行以下命令。

```sh
node scripts/check-miniprogram.js
node --test tests/flow.test.js
```

第一条检查页面文件、脚本语法、配置、路由和资源引用。第二条在内存中模拟小程序接口，检查页面初始化、角色切换、整改跳转、施工素材归属、隐藏状态和本地同步历史。实际界面仍需在微信开发者工具或设备上查看。

## 目录

| 路径 | 内容 |
| --- | --- |
| `pages/` | 各业务页面与交互 |
| `utils/mock.js` | 虚构项目和角色 |
| `utils/permission.js` | 演示角色的操作范围 |
| `utils/timeline.js` | 施工记录与展示页共用的示例素材 |
| `utils/constructionAssets.js`、`utils/syncRecords.js` | 本地素材选择与同步记录 |
| `scripts/`、`tests/` | 静态检查与流程测试 |

## 使用说明

本仓库用于公开展示源码，暂未授予开源许可证。请勿在问题反馈中提交真实住址、证件、施工照片或其他私人资料。
