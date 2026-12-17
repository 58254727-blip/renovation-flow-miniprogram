// Offline checks for page lifecycles, navigation and the local demo store.
// Run with node --test tests/flow.test.js
const test = require('node:test')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const appConfig = require('../app.json')
const { roles, projects } = require('../utils/mock')
const media = require('../utils/constructionAssets')
const history = require('../utils/syncRecords')
const { can } = require('../utils/permission')
const root = path.join(__dirname, '..')
const store = new Map()
const routes = new Map()
let app, lastURL
const event = dataset => ({ currentTarget: { dataset } })

global.App = definition => { app = definition }
global.getApp = () => app
global.getCurrentPages = () => []
global.wx = {
  getStorageSync: key => structuredClone(store.get(key)),
  setStorageSync: (key, value) => store.set(key, structuredClone(value)),
  showToast() {},
  navigateBack() {},
  switchTab({url}) {
    assert.ok(appConfig.tabBar.list.some(t => '/' + t.pagePath === url), url)
    lastURL = url
  },
  navigateTo({url}) {
    assert.ok(routes.has(url.split('?')[0].slice(1)), url)
    lastURL = url
  }
}
require('../app')
for (const route of appConfig.pages) {
  global.Page = definition => routes.set(route, definition)
  require(path.join(root, route + '.js'))
}
function show(route, options = {id: 'p1'}) {
  const def = routes.get(route)
  assert.ok(def, route)
  const page = { ...def, data: structuredClone(def.data), setData(values) { Object.assign(this.data, values) } }
  page.onLoad?.(options)
  page.onShow?.()
  return page
}
function signIn(role) {
  const page = show('pages/login/index')
  page.selectRole(event({role}))
  page.enter()
  assert.equal(app.globalData.role, role)
}

test('All pages can initialize for each demo role', () => {
  assert.equal(routes.size, appConfig.pages.length)
  for (const {key} of roles) {
    signIn(key)
    for (const route of routes.keys()) {
      assert.doesNotThrow(() => show(route), key + ' ' + route)
    }
  }
})
test('Static event handlers and local assets resolve', () => {
  for (const [route, definition] of routes) {
    const template = fs.readFileSync(path.join(root, route + '.wxml'), 'utf8')
    for (const [, method] of template.matchAll(/\b(?:bind|catch):?\w+="(\w+)"/g)) {
      assert.equal(typeof definition[method], 'function', route + ' #' + method)
    }
  }
  for (const file of [...routes.keys(), 'utils/constructionAssets']) {
    const js = fs.readFileSync(path.join(root, file + '.js'), 'utf8')
    for (const [asset] of js.matchAll(/\/assets\/[\w./-]+\.(?:png|jpg)/g)) {
      assert.ok(fs.existsSync(path.join(root, asset)), asset)
    }
  }
})
test('Project codes agree between list and detail', () => {
  signIn('project_manager')
  const list = show('pages/project/list').data.projects
  assert.equal(list.length, projects.length)
  for (const row of list) {
    const record = show('pages/project/detail', {id: row.id}).data.project
    for (const key of ['title','code','manager','owner','status','progress']) assert.equal(row[key], record[key], row.id + ' ' + key)
    assert.equal(projects.find(p => p.id === row.id).code, row.code)
  }
})
test('Intake moves to the next reviewer only for an eligible role', () => {
  signIn('store_manager')
  const page = show('pages/approval/list')
  const first = page.data.approvals[0]
  assert.equal(first.canHandle, true)
  page.nextAction(event({id: first.id}))
  assert.notEqual(page.data.approvals[0].status, first.status)
  assert.equal(page.data.approvals[0].canHandle, false)
  signIn('district_lead')
  page.onShow()
  assert.equal(page.data.approvals[0].canHandle, true)
})
test('An inspection can lead to a correction, with restricted cost visibility', () => {
  signIn('construction_supervisor')
  assert.equal(can('crew_worker','reviewAcceptance'), false)
  assert.equal(can('crew_worker','viewCost'), false)
  assert.equal(can('project_manager','viewCost'), true)
  const page = show('pages/acceptance/index', {id:'p1',node:'n4'})
  page.setResult(event({result:'fix'}))
  page.confirm()
  assert.equal(lastURL, '/pages/rectification/detail?id=p1')
})
test('New media, display choices and sync history stay with the selected project', () => {
  store.clear()
  signIn('project_manager')
  const file = media.createUpload('p1','n1','image')
  assert.equal(media.getUploadsByNode('p1','n1')[0].id, file.id)
  assert.equal(media.getUploadsByProject('p2').length, 0)
  const page = show('pages/sync/confirm/index')
  const first = page.data.timeline[0]
  const hidden = first.assets[0].id
  page.toggleAsset(event({node:first.id,asset:hidden}))
  page.confirmSync()
  const results = history.getLatestSyncResult('p1')
  assert.ok(results.record.selectedAssets.length)
  assert.ok(!results.record.selectedAssets.some(item => item.id === hidden))
  assert.equal(history.getSyncHistory('p2').length, 0)
  const again = show('pages/sync/confirm/index')
  assert.equal(again.data.timeline[0].assets[0].hidden, true)
  again.resetAll()
  again.confirmSync()
  assert.equal(history.getSyncHistory('p1').length, 2)
  assert.equal(media.getUploadsByProject('p1').length, 1)
})

test('Trade photos follow their work stage and a hidden upload stays excluded', () => {
  store.clear()
  signIn('project_manager')
  const stages = ['n4','n5','n8']
  const files = stages.map(node => media.createUpload('p1', node, 'image'))
  const screen = show('pages/sync/confirm/index')
  for (const file of files) {
    const matches = screen.data.timeline.filter(n => n.assets.some(a => a.id === file.id))
    assert.deepEqual(matches.map(n => n.nodeId), [file.nodeId])
  }
  const detail = show('pages/asset/detail/index', {id:'p1', asset: files[0].id})
  detail.togglePublic()
  const sample = show('pages/asset/detail/index', {id:'p1', asset:'p2-1'})
  sample.toggleSync()
  screen.onShow()
  screen.confirmSync()
  const result = history.getLatestSyncResult('p1')
  for (const hiddenId of [files[0].id,'p2-1']) {
    assert.ok(!result.selectedAssets.some(a => a.id === hiddenId))
    assert.ok(!result.visibleNodes.flatMap(n => n.assets).some(a => a.id === hiddenId))
  }
  assert.equal(media.getUploadsByProject('p1').length, 3)
  const separate = show('pages/sync/confirm/index', {id:'p2'})
  assert.ok(separate.data.summary.visibleAssets.some(a => a.id === 'p2-1'))
})

test('Demo links keep the chosen project and use the right tab', () => {
  signIn('hq_admin')
  const task = show('pages/rectification/detail',{id:'r2'})
  assert.equal(task.data.issue.projectId,'p2')
  const hub = show('pages/dashboard/index')
  hub.goApproval()
  assert.equal(lastURL, '/pages/approval/list')
  hub.goRisk(event({url:'/pages/message/index'}))
  assert.equal(lastURL, '/pages/message/index')
  signIn('crew_worker')
  assert.equal(show('pages/approval/list').data.canView, false)
})
