import { describe, it, expect, beforeEach, vi } from 'vitest'
import { setActivePinia, createPinia } from 'pinia'
import { useProjectsStore } from '@/stores/modules/projects'
import { apiGet, apiPost, apiPut, apiDelete } from '@/utils/api'

// Mock API calls for testing
vi.mock('@/utils/api', () => ({
  apiGet: vi.fn(),
  apiPost: vi.fn(),
  apiPut: vi.fn(),
  apiDelete: vi.fn()
}))

describe('API Integration Tests', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
  })

  describe('Projects Store API Integration', () => {
    it('should fetch projects successfully', async () => {
      const mockResponse = {
        success: true,
        data: {
          data: [
            {
              id: '1',
              name: 'Test Project',
              description: 'Test Description',
              subProjectCount: 2,
              totalContents: 10,
              expiredContents: 1,
              createdAt: '2024-01-01T00:00:00Z',
              updatedAt: '2024-01-01T00:00:00Z'
            }
          ],
          page: 1,
          limit: 10,
          total: 1,
          totalPages: 1
        }
      }

      ;(apiGet as any).mockResolvedValue(mockResponse)

      const store = useProjectsStore()
      await store.fetchProjects()

      expect(apiGet).toHaveBeenCalledWith('/projects', {
        page: 1,
        limit: 10,
        search: ''
      })
      expect(store.projects).toHaveLength(1)
      expect(store.projects[0].name).toBe('Test Project')
    })

    it('should create project successfully', async () => {
      const newProject = {
        name: 'New Project',
        description: 'New Description'
      }

      const mockResponse = {
        success: true,
        data: {
          id: '2',
          name: 'New Project',
          description: 'New Description',
          subProjectCount: 0,
          totalContents: 0,
          expiredContents: 0,
          createdAt: '2024-01-01T00:00:00Z',
          updatedAt: '2024-01-01T00:00:00Z'
        }
      }

      ;(apiPost as any).mockResolvedValue(mockResponse)

      const store = useProjectsStore()
      const result = await store.createProject(newProject)

      expect(apiPost).toHaveBeenCalledWith('/projects', newProject)
      expect(result.name).toBe('New Project')
      expect(store.projects).toHaveLength(1)
    })

    it('should handle API errors gracefully', async () => {
      const mockError = {
        success: false,
        error: 'Failed to fetch projects'
      }

      ;(apiGet as any).mockResolvedValue(mockError)

      const store = useProjectsStore()
      
      try {
        await store.fetchProjects()
      } catch (error) {
        expect(error).toBeInstanceOf(Error)
        expect(store.error).toBe('Failed to fetch projects')
      }
    })
  })

  describe('API Response Validation', () => {
    it('should validate project data structure', async () => {
      const mockResponse = {
        success: true,
        data: {
          data: [
            {
              id: '1',
              name: 'Test Project',
              description: 'Test Description',
              subProjectCount: 2,
              totalContents: 10,
              expiredContents: 1,
              createdAt: '2024-01-01T00:00:00Z',
              updatedAt: '2024-01-01T00:00:00Z'
            }
          ],
          page: 1,
          limit: 10,
          total: 1,
          totalPages: 1
        }
      }

      ;(apiGet as any).mockResolvedValue(mockResponse)

      const store = useProjectsStore()
      await store.fetchProjects()

      const project = store.projects[0]
      expect(project).toHaveProperty('id')
      expect(project).toHaveProperty('name')
      expect(project).toHaveProperty('description')
      expect(project).toHaveProperty('subProjectCount')
      expect(project).toHaveProperty('totalContents')
      expect(project).toHaveProperty('expiredContents')
      expect(project).toHaveProperty('createdAt')
      expect(project).toHaveProperty('updatedAt')
    })
  })
})