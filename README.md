# VR House Vue

基于 `Vue 3 + Three.js` 的全景漫游项目，当前支持：
- 多场景切换
- 基于 `direction` 的全景热点锚点
- `info / sensor / control` 三类热点
- 温湿度热点 hover / 弹窗展示
- 控制类热点扩展预留
- 页面内热点调试面板
- 公司品牌加载页
- 局域网 IP 访问
- 配置文件 / API 双数据入口预留

## 运行
```bash
npm install
npm run dev
```

默认地址：
- 本机：`http://localhost:5173`
- 局域网：`http://你的IP:5173`

说明：`vite.config.js` 已开启 `host: 0.0.0.0`，同网段设备可直接访问。

## 可用脚本
```bash
npm run dev
npm run build
npm run preview
npm run check:scenes
```

`npm run check:scenes` 会校验 `sceneConfig` 中的场景和热点结构是否完整。

## 目录结构
```text
public/
  img/                          # 全景立方体贴图
  icon_logo.png                # 公司加载页 logo
  icon_arrow-d93e5a7d.png      # 右侧导航箭头
  interactive-5a591ffc.png     # 热点光圈序列帧
scripts/
  validate-scenes.mjs          # sceneConfig 静态校验
src/
  components/
    debug/
      HotspotDebugPanel.vue    # 热点调试面板
    hotspot/
      HotspotLayer.vue         # 热点图层与 hover 卡片
    layout/
      HeaderBar.vue            # 顶部栏
      SceneSwitcher.vue        # 右侧场景切换
      TipsBar.vue              # 底部提示
    modals/
      SensorInfoModal.vue      # 传感器弹窗
    viewer/
      LoadingScreen.vue        # 加载页
      VRViewer.vue             # Three.js 入口
  composables/
    useHotspotDebugger.js      # 调试面板 / 编辑器 / 复制工具
    useHotspots.js             # 热点投影与遮挡
    useLoading.js              # 加载状态
    useSceneRuntime.js         # 场景运行时编排
    useSensorModal.js          # 传感器弹窗状态
    useThreeScene.js           # Three.js 初始化
    useViewerFrameTasks.js     # Viewer 帧任务注册
  config/
    appConfig.js               # 品牌 / 文案 / UI 配置
    debug.js                   # 日志与调试面板开关
    resources.js               # 预加载资源
    sceneConfig.js             # 本地场景配置与 schema
  services/
    sceneService.js            # 场景 / 热点数据服务层
  core/
    SceneManager.js            # 场景加载与切换管理
  utils/
    animations.js
    loader.js
    OrbitControls.js
    index.js
  App.vue                      # 页面装配入口
API_REQUIREMENTS.md            # 后端 API 需求清单
```

## 数据来源模式
当前默认仍然走 `sceneConfig.js`。

后续切到 API 时，只需要配置环境变量：
```bash
VITE_SCENE_DATA_SOURCE=api
VITE_API_BASE_URL=http://your-host/api/vr
```

前端已经预留好的入口：
- `src/services/sceneService.js`
- `src/composables/useSceneRuntime.js`
- `src/core/SceneManager.js`

也就是说，后续主要是把后端接口按约定补齐，不需要再重构业务层。

## 场景配置
新增场景时，当前主要只需要修改 `src/config/sceneConfig.js`。

### 必填字段
```js
meeting: {
  id: 'meeting',
  name: '会议室',
  order: 3,
  panoramaImages: [
    '/img/meeting.right.jpg',
    '/img/meeting.left.jpg',
    '/img/meeting.top.jpg',
    '/img/meeting.bottom.jpg',
    '/img/meeting.front.jpg',
    '/img/meeting.back.jpg',
  ],
  position: { x: 100, y: 0, z: 0 },
  rotation: { x: 0, y: 0, z: 0 },
  camera: {
    enter: {
      position: { x: 98, y: 1.6, z: 2 },
      target: { x: 100, y: 1.6, z: 0 },
    },
    leave: {
      position: { x: 102, y: 1.6, z: 2 },
      target: { x: 100, y: 1.6, z: 0 },
    },
  },
  hotspots: [],
}
```

### 热点统一 schema
```js
{
  id,
  type,              // info | sensor | control
  roomId,
  title,
  description,
  icon,
  targetRoomId,
  direction,
  position,
  payload,
  actions,
  tooltip,
  meta,
  style,
}
```

### 热点类型示例
#### 1. 场景跳转 `info`
```js
{
  id: 'door-to-corridor',
  type: 'info',
  title: '门',
  description: '前往走廊',
  icon: '🚪',
  targetRoomId: 'corridor',
  direction: new THREE.Vector3(-0.901, -0.1196, -0.4171),
}
```

#### 2. 传感器 `sensor`
```js
{
  id: 'sensor-office-01',
  type: 'sensor',
  title: '温湿度传感器',
  description: '实时监测办公室环境数据',
  icon: '🌡️',
  direction: new THREE.Vector3(-0.8458, -0.3970, 0.3564),
  payload: {
    deviceId: 'sensor-office-01',
    deviceType: 'sensor',
    temperature: 24.5,
    humidity: 55,
    status: '正常',
    sampling: '实时',
  },
}
```

#### 3. 控制类 `control`
```js
{
  id: 'ac-office-01',
  type: 'control',
  title: '空调控制面板',
  description: '点击打开空调控制面板',
  icon: '🎛️',
  direction: new THREE.Vector3(-0.7321, -0.1824, 0.6563),
  payload: {
    deviceId: 'ac-office-01',
    deviceType: 'airConditioner',
    online: true,
    state: {
      power: 'off',
      mode: 'cool',
      temperature: 26,
      windSpeed: 'auto',
    },
  },
  actions: [
    { id: 'toggle-power', label: '开关机', command: 'togglePower' },
    { id: 'set-temperature', label: '调温', command: 'setTemperature' },
  ],
}
```

### 为什么推荐 `direction`
因为全景背景本身没有真实几何深度。热点如果挂在有限距离世界点上，镜头轻微平移时就会明显漂移；`direction` 更适合“固定在图像某个位置”的场景。

## 新增场景步骤
1. 把 6 张全景图放到 `public/img/`
2. 在 `src/config/sceneConfig.js` 新增场景对象
3. 设置 `camera.enter` 和 `camera.leave`
4. 添加该场景热点
5. 执行 `npm run check:scenes`
6. 启动项目验证切换、热点和视角

如果要修改默认首场景：
- `src/config/sceneConfig.js`
- `sceneAppConfig.defaultSceneId`

## 调试工具
调试面板默认关闭。

开启面板：
```js
window.debugTools.setPanelVisible('hotspot', true)
```

### `window.debugThree`
用于取相机位置、热点方向和临时标点。

```js
window.debugThree.getCoords()
window.debugThree.probeHotspot({ offsetX: 120, offsetY: -60, marker: true })
window.debugThree.placeTestHotspot({ offsetX: 120, offsetY: -60 })
window.debugThree.clearTestHotspots()
```

### `window.hotspotDebug`
用于操作页面内热点调试面板。

```js
window.hotspotDebug.getState()
window.hotspotDebug.getHotspots()
window.hotspotDebug.beginEdit('door')
window.hotspotDebug.copyCamera()
window.hotspotDebug.copyHotspot()
window.hotspotDebug.copyScene()
window.hotspotDebug.togglePanel(true)
```

### 调试面板支持
- 查看当前场景热点总数 / 可见数
- 查看热点当前屏幕投影坐标
- 查看热点当前 `direction`
- 直接拖拽编辑热点方向
- 一键复制 `enter / leave / camera / hotspot / scene` 代码片段
- 面板内直接切换场景

## API 对接说明
完整后端接口清单见：
- `API_REQUIREMENTS.md`

建议后端优先实现：
1. `GET /api/vr/runtime-config`
2. `GET /api/vr/scenes/:sceneId/hotspots`
3. `GET /api/vr/devices/:deviceId`
4. `POST /api/vr/devices/:deviceId/commands`

这样前端就能逐步从“本地配置”切到“接口驱动”。

## 当前已经完成的结构优化
- `App.vue` 的场景运行时状态已下沉到 `useSceneRuntime.js`
- 调试编辑逻辑已下沉到 `useHotspotDebugger.js`
- 传感器弹窗状态已下沉到 `useSensorModal.js`
- Viewer 帧任务注册已下沉到 `useViewerFrameTasks.js`
- 组件已按 `layout / viewer / hotspot / debug / modals` 分组
- 热点数据模型统一为 `payload + actions + style + direction/position`
- 品牌和通用文案集中到 `src/config/appConfig.js`
- 增加 `npm run check:scenes` 做配置静态校验
- 新增服务层 `sceneService.js`，后续可平滑接 API

## 常见问题
### 1. 为什么局域网还是访问不到？
检查：
- 当前机器防火墙是否放行 `5173`
- 访问设备是否和开发机在同一网段
- 是否使用了正确 IP（不是 `localhost`）

### 2. 新增场景后右侧导航没有出现？
检查：
- 新场景是否有唯一 `id`
- `sceneConfig` 是否正确导出
- `npm run check:scenes` 是否通过

### 3. 热点为什么会漂移？
优先检查该热点是不是用了 `position`。对纯全景场景，建议改为 `direction`。
