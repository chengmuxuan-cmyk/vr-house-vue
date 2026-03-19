export const appUiConfig = {
  brand: {
    shortName: 'BM',
    fullName: 'Becky Mamba',
    controlLabel: 'CONTROL CENTER',
    logo: '/icon_logo.png',
  },
  header: {
    badge: '3D',
    title: '312 全景漫游',
    subtitle: '办公室 · 走廊沉浸式体验',
  },
  viewMode: {
    default: 'tour',
    modes: [
      { id: 'tour', label: '漫游' },
      { id: 'panorama', label: '全景' },
    ],
  },
  tips: {
    text: '技术支持：浙江贝基曼巴新材料有限公司 · 400-833-0018',
  },
  hotspot: {
    tooltip: {
      minWidth: 220,
      maxWidth: 340,
      sensorMetrics: [
        { key: 'temperature', label: '温度', suffix: '°C' },
        { key: 'humidity', label: '湿度', suffix: '%' },
      ],
    },
  },
  sensorModal: {
    kicker: 'Indoor Environment',
    labels: {
      temperature: '当前温度',
      humidity: '当前湿度',
      status: '状态',
      sampling: '采样',
    },
    defaults: {
      status: '正常',
      sampling: '实时',
    },
  },
  sceneSwitcher: {
    positionTop: '40%',
    gap: 18,
  },
  debug: {
    visibleFields: {
      camera: true,
      hotspotDirection: true,
      snippets: true,
    },
  },
}

export function getHeaderBadge() {
  return appUiConfig.header.badge
}

export function getTipsText() {
  return appUiConfig.tips.text
}

export default appUiConfig
