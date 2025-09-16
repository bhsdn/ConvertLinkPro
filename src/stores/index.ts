import { createPinia } from 'pinia'

// 创建 Pinia 实例
export const pinia = createPinia()

// 导出所有 store
export { useProjectsStore } from './modules/projects'
export { useSubProjectsStore } from './modules/subProjects'
export { useContentsStore } from './modules/contents'
export { useTextCommandsStore } from './modules/textCommands'
export { useContentTypesStore } from './modules/contentTypes'

export default pinia