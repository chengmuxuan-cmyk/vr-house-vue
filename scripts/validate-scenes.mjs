// ?????????????? CI ?????
﻿import { validateSceneConfig } from '../src/config/sceneConfig.js'

const result = validateSceneConfig()

if (!result.valid) {
  console.error('sceneConfig 校验失败:')
  result.errors.forEach((error) => console.error(`- ${error}`))
  process.exit(1)
}

console.info('sceneConfig 校验通过')
