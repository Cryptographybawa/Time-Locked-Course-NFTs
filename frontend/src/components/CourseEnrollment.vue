<template>
  <div class="course-enrollment">
    <div class="container mx-auto px-4 py-8">
      <h1 class="text-3xl font-bold text-gray-900 mb-8">Time-Locked Courses</h1>
      
      <!-- Course Creation Form (Admin Only) -->
      <div v-if="isAdmin" class="bg-white rounded-lg shadow-md p-6 mb-8">
        <h2 class="text-xl font-semibold mb-4">Create New Course</h2>
        <form @submit.prevent="createCourse" class="space-y-4">
          <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">Course Title</label>
              <input
                v-model="newCourse.title"
                type="text"
                required
                class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Enter course title"
              />
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">Instructor Address</label>
              <input
                v-model="newCourse.instructor"
                type="text"
                required
                class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="SP..."
              />
            </div>
          </div>
          
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">Description</label>
            <textarea
              v-model="newCourse.description"
              required
              rows="3"
              class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Course description"
            ></textarea>
          </div>
          
          <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">Total Modules</label>
              <input
                v-model.number="newCourse.totalModules"
                type="number"
                min="1"
                required
                class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">Unlock Interval (blocks)</label>
              <input
                v-model.number="newCourse.unlockInterval"
                type="number"
                min="1"
                required
                class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">Price (microSTX)</label>
              <input
                v-model.number="newCourse.price"
                type="number"
                min="0"
                required
                class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>
          
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">IPFS Hash</label>
            <input
              v-model="newCourse.ipfsHash"
              type="text"
              required
              class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="QmYwAPJzv5CZsnA625s3Xf2nemtYgPpHdWEz79ojWnPbdG"
            />
          </div>
          
          <button
            type="submit"
            :disabled="isCreatingCourse"
            class="w-full bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50"
          >
            {{ isCreatingCourse ? 'Creating...' : 'Create Course' }}
          </button>
        </form>
      </div>
      
      <!-- Available Courses -->
      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <div
          v-for="course in availableCourses"
          :key="course.id"
          class="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-lg transition-shadow"
        >
          <div class="p-6">
            <h3 class="text-xl font-semibold text-gray-900 mb-2">{{ course.title }}</h3>
            <p class="text-gray-600 mb-4">{{ course.description }}</p>
            
            <div class="space-y-2 text-sm text-gray-500 mb-4">
              <div class="flex justify-between">
                <span>Modules:</span>
                <span>{{ course.totalModules }}</span>
              </div>
              <div class="flex justify-between">
                <span>Unlock Interval:</span>
                <span>{{ course.unlockInterval }} blocks</span>
              </div>
              <div class="flex justify-between">
                <span>Price:</span>
                <span>{{ formatSTX(course.price) }} STX</span>
              </div>
              <div class="flex justify-between">
                <span>Instructor:</span>
                <span class="truncate ml-2">{{ course.instructor }}</span>
              </div>
            </div>
            
            <div v-if="getUserEnrollment(course.id)" class="mb-4">
              <div class="bg-green-50 border border-green-200 rounded-md p-3">
                <div class="flex items-center">
                  <svg class="w-5 h-5 text-green-400 mr-2" fill="currentColor" viewBox="0 0 20 20">
                    <path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clip-rule="evenodd"></path>
                  </svg>
                  <span class="text-green-800 font-medium">Enrolled</span>
                </div>
                <div class="mt-2 text-sm text-green-700">
                  <div>Completed: {{ getUserEnrollment(course.id).completedModules }}/{{ course.totalModules }} modules</div>
                  <div>Unlocked: {{ getUnlockedModules(course.id) }} modules</div>
                </div>
              </div>
            </div>
            
            <button
              v-if="!getUserEnrollment(course.id)"
              @click="enrollInCourse(course.id)"
              :disabled="isEnrolling"
              class="w-full bg-green-600 text-white py-2 px-4 rounded-md hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-green-500 disabled:opacity-50"
            >
              {{ isEnrolling ? 'Enrolling...' : `Enroll for ${formatSTX(course.price)} STX` }}
            </button>
            
            <button
              v-else
              @click="viewCourse(course.id)"
              class="w-full bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              View Course
            </button>
          </div>
        </div>
      </div>
      
      <!-- Loading State -->
      <div v-if="isLoading" class="text-center py-8">
        <div class="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
        <p class="mt-2 text-gray-600">Loading courses...</p>
      </div>
      
      <!-- Empty State -->
      <div v-else-if="availableCourses.length === 0" class="text-center py-12">
        <svg class="mx-auto h-12 w-12 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.746 0 3.332.477 4.5 1.253v13C19.832 18.477 18.246 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
        </svg>
        <h3 class="mt-2 text-sm font-medium text-gray-900">No courses available</h3>
        <p class="mt-1 text-sm text-gray-500">Get started by creating your first course.</p>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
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

const stacksStore = useStacksStore()
const notificationStore = useNotificationStore()

const isLoading = ref(true)
const isEnrolling = ref(false)
const isCreatingCourse = ref(false)
const availableCourses = ref<Course[]>([])
const userEnrollments = ref<Map<number, StudentProgress>>(new Map())

const newCourse = ref({
  title: '',
  description: '',
  instructor: '',
  totalModules: 1,
  unlockInterval: 144, // 1 day in blocks
  price: 1000000, // 1 STX
  ipfsHash: ''
})

const isAdmin = computed(() => {
  return stacksStore.userAddress === stacksStore.contractOwner
})

const formatSTX = (microSTX: number): string => {
  return (microSTX / 1000000).toFixed(2)
}

const getUserEnrollment = (courseId: number): StudentProgress | undefined => {
  return userEnrollments.value.get(courseId)
}

const getUnlockedModules = (courseId: number): number => {
  const enrollment = getUserEnrollment(courseId)
  const course = availableCourses.value.find(c => c.id === courseId)
  
  if (!enrollment || !course) return 0
  
  const blocksSinceEnrollment = stacksStore.currentBlockHeight - enrollment.enrolledBlock
  const unlockedCount = Math.floor(blocksSinceEnrollment / course.unlockInterval)
  
  return Math.min(unlockedCount, course.totalModules)
}

const loadCourses = async () => {
  try {
    isLoading.value = true
    
    // Get total number of courses
    const lastTokenId = await stacksStore.callReadOnlyFunction(
      'get-last-token-id',
      []
    )
    
    const courseCount = parseInt(lastTokenId.toString())
    const courses: Course[] = []
    
    // Load each course
    for (let i = 1; i <= courseCount; i++) {
      try {
        const courseInfo = await stacksStore.callReadOnlyFunction(
          'get-course-info',
          [i]
        )
        
        if (courseInfo) {
          courses.push({
            id: i,
            title: courseInfo.title,
            description: courseInfo.description,
            instructor: courseInfo.instructor,
            totalModules: parseInt(courseInfo['total-modules']),
            unlockInterval: parseInt(courseInfo['unlock-interval']),
            startBlock: parseInt(courseInfo['start-block']),
            price: parseInt(courseInfo.price),
            ipfsHash: courseInfo['ipfs-hash'],
            active: courseInfo.active
          })
        }
      } catch (error) {
        console.warn(`Failed to load course ${i}:`, error)
      }
    }
    
    availableCourses.value = courses.filter(course => course.active)
    
    // Load user enrollments
    if (stacksStore.userAddress) {
      await loadUserEnrollments()
    }
  } catch (error) {
    console.error('Failed to load courses:', error)
    notificationStore.addNotification({
      type: 'error',
      title: 'Error',
      message: 'Failed to load courses'
    })
  } finally {
    isLoading.value = false
  }
}

const loadUserEnrollments = async () => {
  if (!stacksStore.userAddress) return
  
  const enrollments = new Map<number, StudentProgress>()
  
  for (const course of availableCourses.value) {
    try {
      const progress = await stacksStore.callReadOnlyFunction(
        'get-student-progress',
        [stacksStore.userAddress, course.id]
      )
      
      if (progress) {
        enrollments.set(course.id, {
          enrolledBlock: parseInt(progress['enrolled-block']),
          completedModules: parseInt(progress['completed-modules']),
          lastAccessBlock: parseInt(progress['last-access-block'])
        })
      }
    } catch (error) {
      console.warn(`Failed to load enrollment for course ${course.id}:`, error)
    }
  }
  
  userEnrollments.value = enrollments
}

const createCourse = async () => {
  try {
    isCreatingCourse.value = true
    
    await stacksStore.callContractFunction(
      'create-course',
      [
        newCourse.value.title,
        newCourse.value.description,
        newCourse.value.instructor,
        newCourse.value.totalModules,
        newCourse.value.unlockInterval,
        newCourse.value.price,
        newCourse.value.ipfsHash
      ]
    )
    
    notificationStore.addNotification({
      type: 'success',
      title: 'Success',
      message: 'Course created successfully!'
    })
    
    // Reset form
    newCourse.value = {
      title: '',
      description: '',
      instructor: '',
      totalModules: 1,
      unlockInterval: 144,
      price: 1000000,
      ipfsHash: ''
    }
    
    // Reload courses
    await loadCourses()
  } catch (error) {
    console.error('Failed to create course:', error)
    notificationStore.addNotification({
      type: 'error',
      title: 'Error',
      message: 'Failed to create course'
    })
  } finally {
    isCreatingCourse.value = false
  }
}

const enrollInCourse = async (courseId: number) => {
  try {
    isEnrolling.value = true
    
    await stacksStore.callContractFunction(
      'enroll-in-course',
      [courseId]
    )
    
    notificationStore.addNotification({
      type: 'success',
      title: 'Success',
      message: 'Successfully enrolled in course!'
    })
    
    // Reload enrollments
    await loadUserEnrollments()
  } catch (error) {
    console.error('Failed to enroll in course:', error)
    notificationStore.addNotification({
      type: 'error',
      title: 'Error',
      message: 'Failed to enroll in course'
    })
  } finally {
    isEnrolling.value = false
  }
}

const viewCourse = (courseId: number) => {
  // Navigate to course detail view
  // This would typically use Vue Router
  console.log('Viewing course:', courseId)
}

onMounted(() => {
  loadCourses()
})
</script>

<style scoped>
.course-enrollment {
  min-height: 100vh;
  background-color: #f9fafb;
}

.container {
  max-width: 1200px;
}

.truncate {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
</style>