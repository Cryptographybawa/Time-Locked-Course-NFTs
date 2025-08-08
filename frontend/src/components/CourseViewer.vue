<template>
  <div class="course-viewer">
    <div class="container mx-auto px-4 py-8">
      <!-- Course Header -->
      <div v-if="course" class="bg-white rounded-lg shadow-md p-6 mb-8">
        <div class="flex items-start justify-between mb-4">
          <div>
            <h1 class="text-3xl font-bold text-gray-900 mb-2">{{ course.title }}</h1>
            <p class="text-gray-600 mb-4">{{ course.description }}</p>
            <div class="flex items-center space-x-6 text-sm text-gray-500">
              <div class="flex items-center">
                <svg class="w-4 h-4 mr-1" fill="currentColor" viewBox="0 0 20 20">
                  <path fill-rule="evenodd" d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z" clip-rule="evenodd"></path>
                </svg>
                <span>{{ formatAddress(course.instructor) }}</span>
              </div>
              <div class="flex items-center">
                <svg class="w-4 h-4 mr-1" fill="currentColor" viewBox="0 0 20 20">
                  <path fill-rule="evenodd" d="M6 2a1 1 0 00-1 1v1H4a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V6a2 2 0 00-2-2h-1V3a1 1 0 10-2 0v1H7V3a1 1 0 00-1-1zm0 5a1 1 0 000 2h8a1 1 0 100-2H6z" clip-rule="evenodd"></path>
                </svg>
                <span>{{ course.totalModules }} modules</span>
              </div>
              <div class="flex items-center">
                <svg class="w-4 h-4 mr-1" fill="currentColor" viewBox="0 0 20 20">
                  <path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-12a1 1 0 10-2 0v4a1 1 0 00.293.707l2.828 2.829a1 1 0 101.415-1.415L11 9.586V6z" clip-rule="evenodd"></path>
                </svg>
                <span>{{ formatUnlockInterval(course.unlockInterval) }}</span>
              </div>
            </div>
          </div>
          <div class="text-right">
            <div class="text-2xl font-bold text-green-600 mb-1">
              {{ Math.round((progress?.completedModules || 0) / course.totalModules * 100) }}%
            </div>
            <div class="text-sm text-gray-500">Complete</div>
          </div>
        </div>
        
        <!-- Progress Bar -->
        <div class="w-full bg-gray-200 rounded-full h-2 mb-4">
          <div 
            class="bg-green-600 h-2 rounded-full transition-all duration-300"
            :style="{ width: `${(progress?.completedModules || 0) / course.totalModules * 100}%` }"
          ></div>
        </div>
        
        <!-- Course Stats -->
        <div class="grid grid-cols-3 gap-4 text-center">
          <div class="bg-blue-50 rounded-lg p-3">
            <div class="text-2xl font-bold text-blue-600">{{ unlockedModules }}</div>
            <div class="text-sm text-blue-800">Unlocked</div>
          </div>
          <div class="bg-green-50 rounded-lg p-3">
            <div class="text-2xl font-bold text-green-600">{{ progress?.completedModules || 0 }}</div>
            <div class="text-sm text-green-800">Completed</div>
          </div>
          <div class="bg-gray-50 rounded-lg p-3">
            <div class="text-2xl font-bold text-gray-600">{{ course.totalModules - (progress?.completedModules || 0) }}</div>
            <div class="text-sm text-gray-800">Remaining</div>
          </div>
        </div>
      </div>
      
      <!-- Module List -->
      <div class="space-y-4">
        <div
          v-for="moduleIndex in course?.totalModules || 0"
          :key="moduleIndex"
          class="bg-white rounded-lg shadow-md overflow-hidden"
          :class="{
            'opacity-50': !isModuleUnlocked(moduleIndex),
            'ring-2 ring-blue-500': selectedModule === moduleIndex
          }"
        >
          <div class="p-6">
            <div class="flex items-center justify-between mb-4">
              <div class="flex items-center">
                <div class="flex-shrink-0 mr-4">
                  <div 
                    class="w-10 h-10 rounded-full flex items-center justify-center text-white font-bold"
                    :class="getModuleStatusClass(moduleIndex)"
                  >
                    <svg v-if="isModuleCompleted(moduleIndex)" class="w-6 h-6" fill="currentColor" viewBox="0 0 20 20">
                      <path fill-rule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clip-rule="evenodd"></path>
                    </svg>
                    <svg v-else-if="isModuleUnlocked(moduleIndex)" class="w-6 h-6" fill="currentColor" viewBox="0 0 20 20">
                      <path fill-rule="evenodd" d="M18 8a6 6 0 01-7.743 5.743L10 14l-1 1-1 1H6v2H2v-4l4.257-4.257A6 6 0 1118 8zm-6-4a1 1 0 100 2 2 2 0 012 2 1 1 0 102 0 4 4 0 00-4-4z" clip-rule="evenodd"></path>
                    </svg>
                    <svg v-else class="w-6 h-6" fill="currentColor" viewBox="0 0 20 20">
                      <path fill-rule="evenodd" d="M5 9V7a5 5 0 0110 0v2a2 2 0 012 2v5a2 2 0 01-2 2H5a2 2 0 01-2-2v-5a2 2 0 012-2zm8-2v2H7V7a3 3 0 016 0z" clip-rule="evenodd"></path>
                    </svg>
                  </div>
                </div>
                <div>
                  <h3 class="text-lg font-semibold text-gray-900">
                    Module {{ moduleIndex }}: {{ getModuleTitle(moduleIndex) }}
                  </h3>
                  <p class="text-sm text-gray-600">{{ getModuleDescription(moduleIndex) }}</p>
                </div>
              </div>
              
              <div class="flex items-center space-x-2">
                <div v-if="!isModuleUnlocked(moduleIndex)" class="text-sm text-gray-500">
                  <div class="flex items-center">
                    <svg class="w-4 h-4 mr-1" fill="currentColor" viewBox="0 0 20 20">
                      <path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-12a1 1 0 10-2 0v4a1 1 0 00.293.707l2.828 2.829a1 1 0 101.415-1.415L11 9.586V6z" clip-rule="evenodd"></path>
                    </svg>
                    <span>Unlocks in {{ getTimeUntilUnlock(moduleIndex) }}</span>
                  </div>
                </div>
                
                <button
                  v-if="isModuleUnlocked(moduleIndex) && !isModuleCompleted(moduleIndex)"
                  @click="viewModule(moduleIndex)"
                  class="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  Start Module
                </button>
                
                <button
                  v-else-if="isModuleCompleted(moduleIndex)"
                  @click="viewModule(moduleIndex)"
                  class="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-green-500"
                >
                  Review
                </button>
              </div>
            </div>
            
            <!-- Module Content Preview -->
            <div v-if="selectedModule === moduleIndex && isModuleUnlocked(moduleIndex)" class="mt-4 border-t pt-4">
              <div class="bg-gray-50 rounded-lg p-4">
                <div v-if="loadingContent" class="text-center py-8">
                  <div class="inline-block animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600"></div>
                  <p class="mt-2 text-gray-600">Loading module content...</p>
                </div>
                
                <div v-else-if="moduleContent" class="prose max-w-none">
                  <div v-html="moduleContent"></div>
                  
                  <div class="mt-6 flex justify-between items-center">
                    <button
                      @click="selectedModule = null"
                      class="px-4 py-2 bg-gray-300 text-gray-700 rounded-md hover:bg-gray-400 focus:outline-none focus:ring-2 focus:ring-gray-500"
                    >
                      Close
                    </button>
                    
                    <button
                      v-if="!isModuleCompleted(moduleIndex)"
                      @click="completeModule(moduleIndex)"
                      :disabled="isCompletingModule"
                      class="px-6 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-green-500 disabled:opacity-50"
                    >
                      {{ isCompletingModule ? 'Completing...' : 'Mark as Complete' }}
                    </button>
                  </div>
                </div>
                
                <div v-else class="text-center py-8 text-gray-500">
                  <p>Failed to load module content. Please try again.</p>
                  <button
                    @click="loadModuleContent(moduleIndex)"
                    class="mt-2 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
                  >
                    Retry
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      
      <!-- Loading State -->
      <div v-if="isLoading" class="text-center py-12">
        <div class="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
        <p class="mt-2 text-gray-600">Loading course...</p>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, computed, watch } from 'vue'
import { useRoute } from 'vue-router'
import { useStacksStore } from '../stores/stacks'
import { useNotificationStore } from '../stores/notifications'

interface Course {
  id: number
  title: string
  description: string
  instructor: string
  totalModules: number
  unlockInterval: number
  startBlock: number
  price: number
  ipfsHash: string
  active: boolean
}

interface StudentProgress {
  enrolledBlock: number
  completedModules: number
  lastAccessBlock: number
}

interface ModuleInfo {
  unlockBlock: number
  ipfsHash: string
}

const route = useRoute()
const stacksStore = useStacksStore()
const notificationStore = useNotificationStore()

const isLoading = ref(true)
const loadingContent = ref(false)
const isCompletingModule = ref(false)
const course = ref<Course | null>(null)
const progress = ref<StudentProgress | null>(null)
const moduleInfos = ref<Map<number, ModuleInfo>>(new Map())
const selectedModule = ref<number | null>(null)
const moduleContent = ref<string | null>(null)

const courseId = computed(() => {
  return parseInt(route.params.id as string)
})

const unlockedModules = computed(() => {
  if (!course.value || !progress.value) return 0
  
  const blocksSinceEnrollment = stacksStore.currentBlockHeight - progress.value.enrolledBlock
  const unlockedCount = Math.floor(blocksSinceEnrollment / course.value.unlockInterval)
  
  return Math.min(unlockedCount, course.value.totalModules)
})

const formatAddress = (address: string): string => {
  return `${address.slice(0, 6)}...${address.slice(-4)}`
}

const formatUnlockInterval = (blocks: number): string => {
  const hours = Math.round(blocks / 6) // Assuming ~10 minute blocks
  if (hours < 24) {
    return `${hours} hours`
  }
  const days = Math.round(hours / 24)
  return `${days} days`
}

const isModuleUnlocked = (moduleIndex: number): boolean => {
  return moduleIndex <= unlockedModules.value
}

const isModuleCompleted = (moduleIndex: number): boolean => {
  return moduleIndex <= (progress.value?.completedModules || 0)
}

const getModuleStatusClass = (moduleIndex: number): string => {
  if (isModuleCompleted(moduleIndex)) {
    return 'bg-green-500'
  }
  if (isModuleUnlocked(moduleIndex)) {
    return 'bg-blue-500'
  }
  return 'bg-gray-400'
}

const getModuleTitle = (moduleIndex: number): string => {
  // In a real implementation, this would come from IPFS or the contract
  const titles = [
    'Introduction and Setup',
    'Core Concepts',
    'Practical Applications',
    'Advanced Techniques',
    'Final Project'
  ]
  return titles[moduleIndex - 1] || `Module ${moduleIndex}`
}

const getModuleDescription = (moduleIndex: number): string => {
  // In a real implementation, this would come from IPFS or the contract
  const descriptions = [
    'Get started with the fundamentals',
    'Learn the essential concepts',
    'Apply your knowledge in real scenarios',
    'Master advanced topics',
    'Complete your capstone project'
  ]
  return descriptions[moduleIndex - 1] || 'Module content description'
}

const getTimeUntilUnlock = (moduleIndex: number): string => {
  if (!course.value || !progress.value) return 'Unknown'
  
  const requiredBlocks = moduleIndex * course.value.unlockInterval
  const blocksSinceEnrollment = stacksStore.currentBlockHeight - progress.value.enrolledBlock
  const blocksRemaining = requiredBlocks - blocksSinceEnrollment
  
  if (blocksRemaining <= 0) return 'Available now'
  
  const hoursRemaining = Math.round(blocksRemaining / 6) // Assuming ~10 minute blocks
  if (hoursRemaining < 24) {
    return `${hoursRemaining} hours`
  }
  const daysRemaining = Math.round(hoursRemaining / 24)
  return `${daysRemaining} days`
}

const loadCourse = async () => {
  try {
    isLoading.value = true
    
    // Load course information
    const courseInfo = await stacksStore.callReadOnlyFunction(
      'get-course-info',
      [courseId.value]
    )
    
    if (!courseInfo) {
      throw new Error('Course not found')
    }
    
    course.value = {
      id: courseId.value,
      title: courseInfo.title,
      description: courseInfo.description,
      instructor: courseInfo.instructor,
      totalModules: parseInt(courseInfo['total-modules']),
      unlockInterval: parseInt(courseInfo['unlock-interval']),
      startBlock: parseInt(courseInfo['start-block']),
      price: parseInt(courseInfo.price),
      ipfsHash: courseInfo['ipfs-hash'],
      active: courseInfo.active
    }
    
    // Load user progress
    if (stacksStore.userAddress) {
      const progressInfo = await stacksStore.callReadOnlyFunction(
        'get-student-progress',
        [stacksStore.userAddress, courseId.value]
      )
      
      if (progressInfo) {
        progress.value = {
          enrolledBlock: parseInt(progressInfo['enrolled-block']),
          completedModules: parseInt(progressInfo['completed-modules']),
          lastAccessBlock: parseInt(progressInfo['last-access-block'])
        }
      }
    }
    
    // Load module unlock information
    await loadModuleInfos()
  } catch (error) {
    console.error('Failed to load course:', error)
    notificationStore.addErrorNotification(
      'Error',
      'Failed to load course information'
    )
  } finally {
    isLoading.value = false
  }
}

const loadModuleInfos = async () => {
  if (!course.value) return
  
  const infos = new Map<number, ModuleInfo>()
  
  for (let i = 1; i <= course.value.totalModules; i++) {
    try {
      const moduleInfo = await stacksStore.callReadOnlyFunction(
        'get-module-unlock-block',
        [courseId.value, i]
      )
      
      if (moduleInfo) {
        infos.set(i, {
          unlockBlock: parseInt(moduleInfo),
          ipfsHash: '' // This would be loaded separately in a real implementation
        })
      }
    } catch (error) {
      console.warn(`Failed to load module ${i} info:`, error)
    }
  }
  
  moduleInfos.value = infos
}

const viewModule = async (moduleIndex: number) => {
  if (!isModuleUnlocked(moduleIndex)) return
  
  selectedModule.value = moduleIndex
  await loadModuleContent(moduleIndex)
}

const loadModuleContent = async (moduleIndex: number) => {
  try {
    loadingContent.value = true
    moduleContent.value = null
    
    // In a real implementation, this would fetch content from IPFS
    // For now, we'll simulate loading with mock content
    await new Promise(resolve => setTimeout(resolve, 1000))
    
    const mockContent = `
      <h2>Module ${moduleIndex}: ${getModuleTitle(moduleIndex)}</h2>
      <p>This is the content for module ${moduleIndex}. In a real implementation, this would be loaded from IPFS using the module's hash.</p>
      <h3>Learning Objectives</h3>
      <ul>
        <li>Understand key concepts</li>
        <li>Apply practical skills</li>
        <li>Complete hands-on exercises</li>
      </ul>
      <h3>Content</h3>
      <p>Detailed course content would be displayed here, including text, images, videos, and interactive elements.</p>
      <div class="bg-blue-50 border-l-4 border-blue-400 p-4 my-4">
        <p class="text-blue-800"><strong>Note:</strong> This is a demonstration of the time-locked course system. Real content would be stored on IPFS and loaded dynamically.</p>
      </div>
    `
    
    moduleContent.value = mockContent
  } catch (error) {
    console.error('Failed to load module content:', error)
    notificationStore.addErrorNotification(
      'Error',
      'Failed to load module content'
    )
  } finally {
    loadingContent.value = false
  }
}

const completeModule = async (moduleIndex: number) => {
  try {
    isCompletingModule.value = true
    
    await stacksStore.callContractFunction(
      'complete-module',
      [courseId.value, moduleIndex]
    )
    
    notificationStore.addSuccessNotification(
      'Success',
      `Module ${moduleIndex} completed!`
    )
    
    // Reload progress
    await loadCourse()
    
    selectedModule.value = null
  } catch (error) {
    console.error('Failed to complete module:', error)
    notificationStore.addErrorNotification(
      'Error',
      'Failed to complete module'
    )
  } finally {
    isCompletingModule.value = false
  }
}

// Watch for route changes
watch(() => route.params.id, () => {
  if (route.params.id) {
    loadCourse()
  }
})

onMounted(() => {
  loadCourse()
})
</script>

<style scoped>
.course-viewer {
  min-height: 100vh;
  background-color: #f9fafb;
}

.container {
  max-width: 1000px;
}

.prose {
  color: #374151;
}

.prose h2 {
  font-size: 1.5rem;
  font-weight: 600;
  margin-bottom: 1rem;
  color: #1f2937;
}

.prose h3 {
  font-size: 1.25rem;
  font-weight: 600;
  margin-bottom: 0.75rem;
  margin-top: 1.5rem;
  color: #1f2937;
}

.prose p {
  margin-bottom: 1rem;
  line-height: 1.6;
}

.prose ul {
  margin-bottom: 1rem;
  padding-left: 1.5rem;
}

.prose li {
  margin-bottom: 0.5rem;
}
</style>