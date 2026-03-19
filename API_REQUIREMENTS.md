# API Requirements

这份清单对应当前前端已经预留好的数据结构。后端按这个协议提供接口，前端切到 API 模式会比较顺。

## 1. 基本约定
- Base URL：`/api/vr`
- 响应格式建议统一：
```json
{
  "code": 0,
  "message": "ok",
  "data": {}
}
```
- 前端当前预留环境变量：
  - `VITE_SCENE_DATA_SOURCE=api`
  - `VITE_API_BASE_URL=http://your-host/api/vr`

## 2. 场景运行时总配置
### `GET /api/vr/runtime-config`
用途：前端启动时获取场景、头部文案、默认场景。

返回建议：
```json
{
  "defaultSceneId": "office",
  "header": {
    "title": "312 全景漫游",
    "subtitle": "办公室 · 走廊沉浸式体验"
  },
  "scenes": [
    {
      "id": "office",
      "name": "312 办公室",
      "order": 1,
      "panoramaImages": [
        "/img/312.right.jpg",
        "/img/312.left.jpg",
        "/img/312.top.jpg",
        "/img/312.bottom.jpg",
        "/img/312.front.jpg",
        "/img/312.back.jpg"
      ],
      "position": { "x": 0, "y": 0, "z": 0 },
      "rotation": { "x": 0, "y": 3.1415926, "z": 0 },
      "camera": {
        "enter": {
          "position": { "x": -1.9, "y": 0.01, "z": 0.62 },
          "target": { "x": 0, "y": 0, "z": 0 }
        },
        "leave": {
          "position": { "x": 1.93, "y": 0.04, "z": 0.5 },
          "target": { "x": 0, "y": 0, "z": 0 }
        }
      },
      "hotspots": []
    }
  ]
}
```

## 3. 单场景热点列表
### `GET /api/vr/scenes/:sceneId/hotspots`
用途：切换场景后重新获取该场景热点，便于后端动态下发设备状态。

返回建议：
```json
{
  "sceneId": "office",
  "hotspots": [
    {
      "id": "sensor-office-01",
      "type": "sensor",
      "title": "温湿度传感器",
      "description": "实时监测办公室环境数据",
      "icon": "🌡️",
      "direction": { "x": -0.8458, "y": -0.397, "z": 0.3564 },
      "payload": {
        "deviceId": "sensor-office-01",
        "deviceType": "sensor",
        "temperature": 24.5,
        "humidity": 55,
        "status": "正常",
        "sampling": "实时"
      },
      "style": {
        "size": 68,
        "color": "#34a4ff",
        "pulseColor": "rgba(52, 164, 255, 0.95)"
      }
    }
  ]
}
```

## 4. 热点通用字段
所有热点统一建议字段：
```json
{
  "id": "string",
  "type": "info | sensor | control",
  "roomId": "string",
  "title": "string",
  "description": "string",
  "icon": "string",
  "targetRoomId": "string|null",
  "direction": { "x": 0, "y": 0, "z": 0 },
  "position": { "x": 0, "y": 0, "z": 0 },
  "payload": {},
  "actions": [],
  "tooltip": {},
  "meta": {},
  "style": {
    "size": 68,
    "color": "#34a4ff",
    "pulseColor": "rgba(52, 164, 255, 0.95)"
  }
}
```

说明：
- `direction` 与 `position` 至少给一个，纯全景项目优先给 `direction`
- `payload` 放业务数据
- `actions` 放控制型热点的动作定义
- `meta` 放扩展信息，比如权限、楼层、标签等

## 5. 三类热点建议
### 5.1 场景跳转热点 `info`
```json
{
  "id": "door-to-corridor",
  "type": "info",
  "title": "门",
  "description": "前往走廊",
  "targetRoomId": "corridor",
  "direction": { "x": -0.901, "y": -0.1196, "z": -0.4171 }
}
```

### 5.2 传感器热点 `sensor`
```json
{
  "id": "sensor-office-01",
  "type": "sensor",
  "title": "温湿度传感器",
  "payload": {
    "deviceId": "sensor-office-01",
    "deviceType": "sensor",
    "temperature": 24.5,
    "humidity": 55,
    "status": "正常",
    "sampling": "实时"
  }
}
```

### 5.3 控制热点 `control`
```json
{
  "id": "ac-office-01",
  "type": "control",
  "title": "空调控制面板",
  "description": "点击打开空调控制面板",
  "payload": {
    "deviceId": "ac-office-01",
    "deviceType": "airConditioner",
    "online": true,
    "state": {
      "power": "off",
      "mode": "cool",
      "temperature": 26,
      "windSpeed": "auto"
    }
  },
  "actions": [
    { "id": "toggle-power", "label": "开关机", "command": "togglePower" },
    { "id": "set-temperature", "label": "调温", "command": "setTemperature" }
  ]
}
```

## 6. 设备详情接口
### `GET /api/vr/devices/:deviceId`
用途：点击 `sensor` 或 `control` 热点后，拉更完整设备数据。

返回建议：
```json
{
  "deviceId": "ac-office-01",
  "deviceType": "airConditioner",
  "name": "办公室空调",
  "online": true,
  "state": {
    "power": "off",
    "mode": "cool",
    "temperature": 26,
    "windSpeed": "auto"
  },
  "capabilities": ["togglePower", "setTemperature", "setMode", "setWindSpeed"]
}
```

## 7. 设备控制接口
### `POST /api/vr/devices/:deviceId/commands`
用途：控制型热点执行设备动作。

请求建议：
```json
{
  "command": "setTemperature",
  "params": {
    "temperature": 24
  }
}
```

返回建议：
```json
{
  "success": true,
  "message": "ok",
  "state": {
    "power": "on",
    "mode": "cool",
    "temperature": 24,
    "windSpeed": "auto"
  }
}
```

## 8. 可选：场景头部信息
### `GET /api/vr/scenes/:sceneId/header`
当前前端已预留，但不是强依赖。

返回建议：
```json
{
  "title": "312 全景漫游",
  "subtitle": "办公室 · 走廊沉浸式体验"
}
```

## 9. 后端实现建议
- 场景配置建议后台可管理，但前端要求输出结构稳定
- `direction` 建议直接存三维单位向量，避免前端重复换算
- 设备实时状态如果变化频繁，后续可以加：
  - WebSocket 推送
  - SSE 推送
  - 短轮询接口
- 控制命令要返回最新状态，前端才能立即刷新面板

## 10. 当前前端已预留的接入点
- 数据源切换环境变量：`VITE_SCENE_DATA_SOURCE`
- API 根路径环境变量：`VITE_API_BASE_URL`
- 服务层文件：`src/services/sceneService.js`
- 控制型热点 schema：`type: 'control'`
- 控制型热点点击占位逻辑：`src/App.vue`
