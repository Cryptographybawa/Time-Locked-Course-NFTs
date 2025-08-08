<template>
  <div class="dashboard">
    <!-- Header Section -->
    <section class="bg-gradient-to-r from-blue-600 to-purple-600 text-white">
      <div class="container-responsive py-12">
        <div class="flex flex-col md:flex-row md:items-center md:justify-between">
          <div>
            <h1 class="text-3xl md:text-4xl font-bold mb-2">
              Welcome back!
            </h1>
            <p class="text-blue-100 text-lg">
              Continue your learning journey with time-locked courses
            </p>
          </div>
          <div class="mt-6 md:mt-0">
            <div class="bg-white/10 backdrop-blur-sm rounded-lg p-4">
              <div class="text-sm text-blue-100 mb-1">Wallet Address</div>
              <div class="font-mono text-sm">
                {{ stacksStore.userAddress ? formatAddress(stacksStore.userAddress) : 'Not connected' }}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- Stats Section -->
    <section class="py-8 bg-white border-b">
      <div class="container-responsive">
        <div class="grid grid-cols-2 md:grid-cols-4 gap-6">
          <div class="text-center">
            <div class="text-2xl md:text-3xl font-bold text-blue-600 mb-1">
              {{ enrolledCourses.length }}
            </div>
            <div class="text-gray-600 text-sm">Enrolled Courses</div>
          </div>
          <div class="text-center">
            <div class="text-2xl md:text-3xl font-bold text-green-600 mb-1">
              {{ completedModules }}
            </div>
            <div class="text-gray-600 text-sm">Modules Completed</div>
          </div>
          <div class="text-center">
            <div class="text-2xl md:text-3xl font-bold text-purple-600 mb-1">
              {{ totalModules }}
            </div>
            <div class="text-gray-600 text-sm">Total Modules</div>
          </div>
          <div class="text-center">
            <div class="text-2xl md:text-3xl font-bold text-orange-600 mb-1">
              {{ Math.round(completionPercentage) }}%
            </div>
            <div class="text-gray-600 text-sm">Overall Progress</div>
          </div>
        </div>
      </div>
    </section>

    <!-- Main Content -->
    <section class="py-8">
      <div class="container-responsive">
        <div class="grid lg:grid-cols-3 gap-8">
          <!-- Enrolled Courses -->
          <div class="lg:col-span-2">
            <div class="flex items-center justify-between mb-6">
              <h2 class="text-2xl font-bold text-gray-900">My Courses</h2>
              <router-link
                to="/courses"
                class="btn btn-outline btn-sm"
              >
                Browse More
              </router-link>
            </div>
            
            <div v-if="loading" class="space-y-4">
              <div v-for="i in 3" :key="i" class="card animate-pulse">
                <div class="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
                <div class="h-3 bg-gray-200 rounded w-1/2 mb-4"></div>
                <div class="h-2 bg-gray-200 rounded w-full"></div>
              </div>
            </div>
            
            <div v-else-if="enrolledCourses.length === 0" class="text-center py-12">
              <div class="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <svg class="w-8 h-8 text-gray-400" fill="currentColor" viewBox="0 0 20 20">
                  <path fill-rule="evenodd" d="M3 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm0 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm0 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1z" clip-rule="evenodd"></path>
                </svg>
              </div>
              <h3 class="text-lg font-medium text-gray-900 mb-2">No courses yet</h3>
              <p class="text-gray-600 mb-4">Start your learning journey by enrolling in a course</p>
              <router-link to="/courses" class="btn btn-primary">
                Browse Courses
              </router-link>
            </div>
            
            <div v-else class="space-y-4">
              <div
                v-for="course in enrolledCourses"
                :key="course.id"
                class="card hover:shadow-lg transition-shadow duration-200 cursor-pointer"
                @click="viewCourse(course.id)"
              >
                <div class="flex items-start justify-between mb-4">
                  <div class="flex-1">
                    <h3 class="text-lg font-semibold text-gray-900 mb-1">
                      {{ course.title }}
                    </h3>
                    <p class="text-gray-600 text-sm mb-2">
                      {{ course.description }}
                    </p>
                    <div class="flex items-center text-sm text-gray-500">
                      <svg class="w-4 h-4 mr-1" fill="currentColor" viewBox="0 0 20 20">
                        <path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-12a1 1 0 10-2 0v4a1 1 0 00.293.707l2.828 2.829a1 1 0 101.415-1.415L11 9.586V6z" clip-rule="evenodd"></path>
                      </svg>
                      <span>{{ course.moduleCount }} modules</span>
                      <span class="mx-2">•</span>
                      <span>{{ course.instructor }}</span>
                    </div>
                  </div>
                  <div class="ml-4">
                    <div class="text-right mb-2">
                      <span class="text-sm font-medium text-gray-900">
                        {{ getCourseProgress(course.id).completed }}/{{ getCourseProgress(course.id).total }}
                      </span>
                      <span class="text-xs text-gray-500 ml-1">modules</span>
                    </div>
                    <div class="w-24 bg-gray-200 rounded-full h-2">
                      <div
                        class="bg-blue-600 h-2 rounded-full transition-all duration-300"
                        :style="{ width: `${getCourseProgress(course.id).percentage}%` }"
                      ></div>
                    </div>
                  </div>
                </div>
                
                <!-- Next Module Info -->
                <div v-if="getNextModule(course.id)" class="bg-blue-50 rounded-lg p-3">
                  <div class="flex items-center justify-between">
                    <div>
                      <div class="text-sm font-medium text-blue-900">
                        Next: {{ getNextModule(course.id)?.title }}
                      </div>
                      <div class="text-xs text-blue-600">
                        {{ getModuleStatus(course.id, getNextModule(course.id)?.id) }}
                      </div>
                    </div>
                    <button
                      v-if="isModuleUnlocked(course.id, getNextModule(course.id)?.id)"
                      class="btn btn-primary btn-sm"
                      @click.stop="viewModule(course.id, getNextModule(course.id)?.id)"
                    >
                      Continue
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
          
          <!-- Sidebar -->
          <div class="space-y-6">
            <!-- Recent Activity -->
            <div class="card">
              <h3 class="text-lg font-semibold text-gray-900 mb-4">Recent Activity</h3>
              <div v-if="recentActivity.length === 0" class="text-center py-4">
                <p class="text-gray-500 text-sm">No recent activity</p>
              </div>
              <div v-else class="space-y-3">
                <div
                  v-for="activity in recentActivity"
                  :key="activity.id"
                  class="flex items-start space-x-3"
                >
                  <div class="flex-shrink-0">
                    <div
                      class="w-8 h-8 rounded-full flex items-center justify-center"
                      :class="{
                        'bg-green-100 text-green-600': activity.type === 'completed',
                        'bg-blue-100 text-blue-600': activity.type === 'unlocked',
                        'bg-purple-100 text-purple-600': activity.type === 'enrolled'
                      }"
                    >
                      <svg v-if="activity.type === 'completed'" class="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                        <path fill-rule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clip-rule="evenodd"></path>
                      </svg>
                      <svg v-else-if="activity.type === 'unlocked'" class="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                        <path d="M10 2L3 9l7 7 7-7-7-7zM10 4.83L14.17 9 10 13.17 5.83 9 10 4.83z"></path>
                      </svg>
                      <svg v-else class="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                        <path d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"></path>
                      </svg>
                    </div>
                  </div>
                  <div class="flex-1 min-w-0">
                    <p class="text-sm text-gray-900">{{ activity.title }}</p>
                    <p class="text-xs text-gray-500">{{ formatDate(activity.timestamp) }}</p>
                  </div>
                </div>
              </div>
            </div>
            
            <!-- Achievements -->
            <div class="card">
              <h3 class="text-lg font-semibold text-gray-900 mb-4">Achievements</h3>
              <div class="space-y-3">
                <div
                  v-for="achievement in achievements"
                  :key="achievement.id"
                  class="flex items-center space-x-3 p-2 rounded-lg"
                  :class="achievement.unlocked ? 'bg-yellow-50' : 'bg-gray-50'"
                >
                  <div
                    class="w-8 h-8 rounded-full flex items-center justify-center"
                    :class="achievement.unlocked ? 'bg-yellow-100 text-yellow-600' : 'bg-gray-200 text-gray-400'"
                  >
                    <svg class="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                      <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z"></path>
                    </svg>
                  </div>
                  <div class="flex-1">
                    <p class="text-sm font-medium" :class="achievement.unlocked ? 'text-gray-900' : 'text-gray-500'">
                      {{ achievement.title }}
                    </p>
                    <p class="text-xs" :class="achievement.unlocked ? 'text-gray-600' : 'text-gray-400'">
                      {{ achievement.description }}
                    </p>
                  </div>
                </div>
              </div>
            </div>
            
            <!-- Quick Actions -->
            <div class="card">
              <h3 class="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h3>
              <div class="space-y-2">
                <router-link to="/courses" class="btn btn-outline w-full justify-start">
                  <svg class="w-4 h-4 mr-2" fill="currentColor" viewBox="0 0 20 20">
                    <path fill-rule="evenodd" d="M10 3a1 1 0 011 1v5h5a1 1 0 110 2h-5v5a1 1 0 11-2 0v-5H4a1 1 0 110-2h5V4a1 1 0 011-1z" clip-rule="evenodd"></path>
                  </svg>
                  Browse Courses
                </router-link>
                <button
                  @click="refreshData"
                  class="btn btn-outline w-full justify-start"
                  :disabled="loading"
                >
                  <svg class="w-4 h-4 mr-2" fill="currentColor" viewBox="0 0 20 20">
                    <path fill-rule="evenodd" d="M4 2a1 1 0 011 1v2.101a7.002 7.002 0 0111.601 2.566 1 1 0 11-1.885.666A5.002 5.002 0 005.999 7H9a1 1 0 010 2H4a1 1 0 01-1-1V3a1 1 0 011-1zm.008 9.057a1 1 0 011.276.61A5.002 5.002 0 0014.001 13H11a1 1 0 110-2h5a1 1 0 011 1v5a1 1 0 11-2 0v-2.101a7.002 7.002 0 01-11.601-2.566 1 1 0 01.61-1.276z" clip-rule="evenodd"></path>
                  </svg>
                  Refresh Data
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useStacksStore } from '../stores/stacks'
import { useNotificationStore } from '../stores/notifications'

interface Course {
  id: string
  title: string
  description: string
  instructor: string
  moduleCount: number
  price: number
  isActive: boolean
}

interface Activity {
  id: string
  type: 'completed' | 'unlocked' | 'enrolled'
  title: string
  timestamp: Date
}

interface Achievement {
  id: string
  title: string
  description: string
  unlocked: boolean
}

interface Module {
  id: string
  title: string
  unlockBlock: number
}

const router = useRouter()
const stacksStore = useStacksStore()
const notificationStore = useNotificationStore()

const loading = ref(true)
const enrolledCourses = ref<Course[]>([])
const courseProgress = ref<Record<string, { completed: number; total: number }>>({})
const courseModules = ref<Record<string, Module[]>>({})
const recentActivity = ref<Activity[]>([])
const achievements = ref<Achievement[]>([
  {
    id: '1',
    title: 'First Steps',
    description: 'Complete your first module',
    unlocked: false
  },
  {
    id: '2',
    title: 'Course Completer',
    description: 'Complete your first course',
    unlocked: false
  },
  {
    id: '3',
    title: 'Dedicated Learner',
    description: 'Complete 5 modules',
    unlocked: false
  },
  {
    id: '4',
    title: 'Knowledge Seeker',
    description: 'Enroll in 3 courses',
    unlocked: false
  }
])

const completedModules = computed(() => {
  return Object.values(courseProgress.value).reduce((total, progress) => total + progress.completed, 0)
})

const totalModules = computed(() => {
  return Object.values(courseProgress.value).reduce((total, progress) => total + progress.total, 0)
})

const completionPercentage = computed(() => {
  if (totalModules.value === 0) return 0
  return (completedModules.value / totalModules.value) * 100
})

const formatAddress = (address: string) => {
  if (!address) return ''
  return `${address.slice(0, 6)}...${address.slice(-4)}`
}

const formatDate = (date: Date) => {
  return new Intl.RelativeTimeFormat('en', { numeric: 'auto' }).format(
    Math.ceil((date.getTime() - Date.now()) / (1000 * 60 * 60 * 24)),
    'day'
  )
}

const getCourseProgress = (courseId: string) => {
  return courseProgress.value[courseId] || { completed: 0, total: 0, percentage: 0 }
}

const getNextModule = (courseId: string) => {
  const modules = courseModules.value[courseId] || []
  const progress = courseProgress.value[courseId]
  if (!progress) return null
  
  // Find the first incomplete module
  return modules[progress.completed] || null
}

const getModuleStatus = (courseId: string, moduleId: string | undefined) => {
  if (!moduleId) return ''
  
  const modules = courseModules.value[courseId] || []
  const module = modules.find(m => m.id === moduleId)
  if (!module) return ''
  
  const currentBlock = stacksStore.currentBlockHeight || 0
  if (currentBlock >= module.unlockBlock) {
    return 'Available now'
  } else {
    const blocksRemaining = module.unlockBlock - currentBlock
    const hoursRemaining = Math.ceil(blocksRemaining / 60) // Assuming ~1 minute per block
    return `Unlocks in ${hoursRemaining} hours`
  }
}

const isModuleUnlocked = (courseId: string, moduleId: string | undefined) => {
  if (!moduleId) return false
  
  const modules = courseModules.value[courseId] || []
  const module = modules.find(m => m.id === moduleId)
  if (!module) return false
  
  const currentBlock = stacksStore.currentBlockHeight || 0
  return currentBlock >= module.unlockBlock
}

const viewCourse = (courseId: string) => {
  router.push(`/course/${courseId}`)
}

const viewModule = (courseId: string, moduleId: string) => {
  router.push(`/course/${courseId}/module/${moduleId}`)
}

const loadEnrolledCourses = async () => {
  try {
    if (!stacksStore.userAddress) {
      console.log('No user address available')
      return
    }

    // Load user's NFTs to find enrolled courses
    await stacksStore.loadUserNFTs()
    
    // For demo purposes, we'll create some mock data
    // In a real implementation, this would query the smart contract
    enrolledCourses.value = [
      {
        id: '1',
        title: 'Introduction to Blockchain Development',
        description: 'Learn the fundamentals of blockchain technology and smart contract development.',
        instructor: 'Dr. Sarah Chen',
        moduleCount: 8,
        price: 50,
        isActive: true
      },
      {
        id: '2',
        title: 'Advanced Clarity Programming',
        description: 'Master advanced concepts in Clarity smart contract development.',
        instructor: 'Prof. Michael Rodriguez',
        moduleCount: 12,
        price: 75,
        isActive: true
      }
    ]
    
    // Mock course progress
    courseProgress.value = {
      '1': { completed: 3, total: 8 },
      '2': { completed: 1, total: 12 }
    }
    
    // Mock course modules
    courseModules.value = {
      '1': [
        { id: 'm1', title: 'What is Blockchain?', unlockBlock: 150000 },
        { id: 'm2', title: 'Cryptocurrency Basics', unlockBlock: 151440 },
        { id: 'm3', title: 'Smart Contracts', unlockBlock: 152880 },
        { id: 'm4', title: 'Stacks Network', unlockBlock: 154320 }
      ],
      '2': [
        { id: 'm1', title: 'Clarity Syntax', unlockBlock: 150000 },
        { id: 'm2', title: 'Data Types', unlockBlock: 151440 }
      ]
    }
    
    // Mock recent activity
    recentActivity.value = [
      {
        id: '1',
        type: 'completed',
        title: 'Completed "Smart Contracts" module',
        timestamp: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000)
      },
      {
        id: '2',
        type: 'unlocked',
        title: 'New module "Stacks Network" unlocked',
        timestamp: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000)
      },
      {
        id: '3',
        type: 'enrolled',
        title: 'Enrolled in "Advanced Clarity Programming"',
        timestamp: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)
      }
    ]
    
    // Update achievements based on progress
    updateAchievements()
    
  } catch (error) {
    console.error('Failed to load enrolled courses:', error)
    notificationStore.addErrorNotification(
      'Loading Failed',
      'Failed to load your enrolled courses. Please try again.'
    )
  }
}

const updateAchievements = () => {
  const totalCompleted = completedModules.value
  const totalCourses = enrolledCourses.value.length
  
  achievements.value = achievements.value.map(achievement => {
    switch (achievement.id) {
      case '1':
        return { ...achievement, unlocked: totalCompleted >= 1 }
      case '2':
        return { ...achievement, unlocked: Object.values(courseProgress.value).some(p => p.completed === p.total && p.total > 0) }
      case '3':
        return { ...achievement, unlocked: totalCompleted >= 5 }
      case '4':
        return { ...achievement, unlocked: totalCourses >= 3 }
      default:
        return achievement
    }
  })
}

const refreshData = async () => {
  loading.value = true
  await loadEnrolledCourses()
  loading.value = false
  notificationStore.addSuccessNotification(
    'Data Refreshed',
    'Your dashboard data has been updated'
  )
}

onMounted(async () => {
  if (!stacksStore.isConnected) {
    router.push('/')
    return
  }
  
  await loadEnrolledCourses()
  loading.value = false
})
</script>

<style scoped>
.dashboard {
  min-height: 100vh;
  background-color: #f9fafb;
}

.btn.justify-start {
  justify-content: flex-start;
}
</style>