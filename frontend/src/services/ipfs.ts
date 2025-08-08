import axios from 'axios'

interface IPFSConfig {
  gateway: string
  apiEndpoint: string
  projectId?: string
  projectSecret?: string
}

interface IPFSUploadResponse {
  hash: string
  size: number
  name: string
}

interface CourseMetadata {
  title: string
  description: string
  instructor: string
  modules: ModuleMetadata[]
  createdAt: string
  version: string
}

interface ModuleMetadata {
  id: number
  title: string
  description: string
  content: string
  estimatedDuration: number
  prerequisites: number[]
  learningObjectives: string[]
}

class IPFSService {
  private config: IPFSConfig
  private axiosInstance

  constructor(config?: Partial<IPFSConfig>) {
    this.config = {
      gateway: config?.gateway || 'https://ipfs.io/ipfs/',
      apiEndpoint: config?.apiEndpoint || 'https://api.pinata.cloud/pinning/pinFileToIPFS',
      projectId: config?.projectId,
      projectSecret: config?.projectSecret
    }

    this.axiosInstance = axios.create({
      timeout: 30000,
      headers: {
        'Content-Type': 'application/json'
      }
    })

    // Add auth headers if credentials are provided
    if (this.config.projectId && this.config.projectSecret) {
      this.axiosInstance.defaults.headers.common['Authorization'] = 
        `Bearer ${btoa(`${this.config.projectId}:${this.config.projectSecret}`)}`
    }
  }

  /**
   * Upload course metadata to IPFS
   */
  async uploadCourseMetadata(metadata: CourseMetadata): Promise<string> {
    try {
      const jsonData = JSON.stringify(metadata, null, 2)
      const blob = new Blob([jsonData], { type: 'application/json' })
      
      const formData = new FormData()
      formData.append('file', blob, 'course-metadata.json')
      
      const response = await this.uploadFile(formData)
      return response.hash
    } catch (error) {
      console.error('Failed to upload course metadata:', error)
      throw new Error('Failed to upload course metadata to IPFS')
    }
  }

  /**
   * Upload module content to IPFS
   */
  async uploadModuleContent(moduleData: ModuleMetadata): Promise<string> {
    try {
      const jsonData = JSON.stringify(moduleData, null, 2)
      const blob = new Blob([jsonData], { type: 'application/json' })
      
      const formData = new FormData()
      formData.append('file', blob, `module-${moduleData.id}.json`)
      
      const response = await this.uploadFile(formData)
      return response.hash
    } catch (error) {
      console.error('Failed to upload module content:', error)
      throw new Error('Failed to upload module content to IPFS')
    }
  }

  /**
   * Upload a file to IPFS
   */
  async uploadFile(formData: FormData): Promise<IPFSUploadResponse> {
    try {
      const response = await this.axiosInstance.post(this.config.apiEndpoint, formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      })

      return {
        hash: response.data.IpfsHash,
        size: response.data.PinSize,
        name: response.data.Timestamp
      }
    } catch (error) {
      console.error('IPFS upload failed:', error)
      throw new Error('Failed to upload file to IPFS')
    }
  }

  /**
   * Retrieve course metadata from IPFS
   */
  async getCourseMetadata(hash: string): Promise<CourseMetadata> {
    try {
      const url = `${this.config.gateway}${hash}`
      const response = await this.axiosInstance.get(url)
      
      return response.data as CourseMetadata
    } catch (error) {
      console.error('Failed to fetch course metadata:', error)
      throw new Error('Failed to retrieve course metadata from IPFS')
    }
  }

  /**
   * Retrieve module content from IPFS
   */
  async getModuleContent(hash: string): Promise<ModuleMetadata> {
    try {
      const url = `${this.config.gateway}${hash}`
      const response = await this.axiosInstance.get(url)
      
      return response.data as ModuleMetadata
    } catch (error) {
      console.error('Failed to fetch module content:', error)
      throw new Error('Failed to retrieve module content from IPFS')
    }
  }

  /**
   * Retrieve any JSON content from IPFS
   */
  async getContent<T = any>(hash: string): Promise<T> {
    try {
      const url = `${this.config.gateway}${hash}`
      const response = await this.axiosInstance.get(url)
      
      return response.data as T
    } catch (error) {
      console.error('Failed to fetch content:', error)
      throw new Error('Failed to retrieve content from IPFS')
    }
  }

  /**
   * Check if content exists on IPFS
   */
  async contentExists(hash: string): Promise<boolean> {
    try {
      const url = `${this.config.gateway}${hash}`
      const response = await this.axiosInstance.head(url)
      return response.status === 200
    } catch (error) {
      return false
    }
  }

  /**
   * Generate a content hash for verification
   */
  async generateContentHash(content: string): Promise<string> {
    const encoder = new TextEncoder()
    const data = encoder.encode(content)
    const hashBuffer = await crypto.subtle.digest('SHA-256', data)
    const hashArray = Array.from(new Uint8Array(hashBuffer))
    return hashArray.map(b => b.toString(16).padStart(2, '0')).join('')
  }

  /**
   * Create course metadata template
   */
  createCourseTemplate(title: string, description: string, instructor: string): CourseMetadata {
    return {
      title,
      description,
      instructor,
      modules: [],
      createdAt: new Date().toISOString(),
      version: '1.0.0'
    }
  }

  /**
   * Create module metadata template
   */
  createModuleTemplate(
    id: number,
    title: string,
    description: string,
    content: string,
    estimatedDuration: number = 60
  ): ModuleMetadata {
    return {
      id,
      title,
      description,
      content,
      estimatedDuration,
      prerequisites: [],
      learningObjectives: []
    }
  }

  /**
   * Validate course metadata structure
   */
  validateCourseMetadata(metadata: any): metadata is CourseMetadata {
    return (
      typeof metadata === 'object' &&
      typeof metadata.title === 'string' &&
      typeof metadata.description === 'string' &&
      typeof metadata.instructor === 'string' &&
      Array.isArray(metadata.modules) &&
      typeof metadata.createdAt === 'string' &&
      typeof metadata.version === 'string'
    )
  }

  /**
   * Validate module metadata structure
   */
  validateModuleMetadata(metadata: any): metadata is ModuleMetadata {
    return (
      typeof metadata === 'object' &&
      typeof metadata.id === 'number' &&
      typeof metadata.title === 'string' &&
      typeof metadata.description === 'string' &&
      typeof metadata.content === 'string' &&
      typeof metadata.estimatedDuration === 'number' &&
      Array.isArray(metadata.prerequisites) &&
      Array.isArray(metadata.learningObjectives)
    )
  }

  /**
   * Get IPFS gateway URL for a hash
   */
  getGatewayUrl(hash: string): string {
    return `${this.config.gateway}${hash}`
  }

  /**
   * Extract IPFS hash from URL
   */
  extractHashFromUrl(url: string): string | null {
    const match = url.match(/\/ipfs\/([a-zA-Z0-9]+)/)
    return match ? match[1] : null
  }

  /**
   * Update configuration
   */
  updateConfig(newConfig: Partial<IPFSConfig>): void {
    this.config = { ...this.config, ...newConfig }
    
    // Update auth headers if credentials changed
    if (newConfig.projectId || newConfig.projectSecret) {
      if (this.config.projectId && this.config.projectSecret) {
        this.axiosInstance.defaults.headers.common['Authorization'] = 
          `Bearer ${btoa(`${this.config.projectId}:${this.config.projectSecret}`)}`
      } else {
        delete this.axiosInstance.defaults.headers.common['Authorization']
      }
    }
  }
}

// Create and export a default instance
const ipfsService = new IPFSService({
  gateway: import.meta.env.VITE_IPFS_GATEWAY || 'https://ipfs.io/ipfs/',
  apiEndpoint: import.meta.env.VITE_IPFS_API_ENDPOINT || 'https://api.pinata.cloud/pinning/pinFileToIPFS',
  projectId: import.meta.env.VITE_IPFS_PROJECT_ID,
  projectSecret: import.meta.env.VITE_IPFS_PROJECT_SECRET
})

export default ipfsService
export { IPFSService, type CourseMetadata, type ModuleMetadata, type IPFSConfig, type IPFSUploadResponse }