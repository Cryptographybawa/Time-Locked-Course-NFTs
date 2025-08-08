<template>
  <div class="home">
    <!-- Hero Section -->
    <section class="bg-gradient-to-br from-blue-600 via-purple-600 to-blue-800 text-white">
      <div class="container-responsive py-20">
        <div class="text-center">
          <h1 class="text-4xl md:text-6xl font-bold mb-6 leading-tight">
            Learn at Your Own
            <span class="text-gradient bg-gradient-to-r from-yellow-400 to-orange-500 bg-clip-text text-transparent">
              Pace
            </span>
          </h1>
          <p class="text-xl md:text-2xl mb-8 text-blue-100 max-w-3xl mx-auto">
            Revolutionary time-locked educational NFTs that unlock course content progressively based on blockchain time, ensuring structured learning and preventing information overload.
          </p>
          <div class="flex flex-col sm:flex-row gap-4 justify-center">
            <router-link
              to="/courses"
              class="btn btn-primary btn-lg shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-200"
            >
              Explore Courses
            </router-link>
            <button
              v-if="!stacksStore.isConnected"
              @click="connectWallet"
              class="btn btn-outline btn-lg border-white text-white hover:bg-white hover:text-blue-600 shadow-lg"
            >
              Connect Wallet
            </button>
            <router-link
              v-else
              to="/dashboard"
              class="btn btn-outline btn-lg border-white text-white hover:bg-white hover:text-blue-600 shadow-lg"
            >
              Go to Dashboard
            </router-link>
          </div>
        </div>
      </div>
    </section>

    <!-- Features Section -->
    <section class="py-20 bg-white">
      <div class="container-responsive">
        <div class="text-center mb-16">
          <h2 class="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
            Why Time-Locked Learning?
          </h2>
          <p class="text-xl text-gray-600 max-w-2xl mx-auto">
            Our innovative approach combines blockchain technology with educational psychology to create the optimal learning experience.
          </p>
        </div>
        
        <div class="grid md:grid-cols-3 gap-8">
          <div class="text-center p-6 rounded-lg hover:shadow-lg transition-shadow duration-300">
            <div class="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <svg class="w-8 h-8 text-blue-600" fill="currentColor" viewBox="0 0 20 20">
                <path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-12a1 1 0 10-2 0v4a1 1 0 00.293.707l2.828 2.829a1 1 0 101.415-1.415L11 9.586V6z" clip-rule="evenodd"></path>
              </svg>
            </div>
            <h3 class="text-xl font-semibold text-gray-900 mb-2">Progressive Unlocking</h3>
            <p class="text-gray-600">
              Course modules unlock automatically based on blockchain time, ensuring you don't rush through content and maintain optimal learning pace.
            </p>
          </div>
          
          <div class="text-center p-6 rounded-lg hover:shadow-lg transition-shadow duration-300">
            <div class="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <svg class="w-8 h-8 text-green-600" fill="currentColor" viewBox="0 0 20 20">
                <path fill-rule="evenodd" d="M6.267 3.455a3.066 3.066 0 001.745-.723 3.066 3.066 0 013.976 0 3.066 3.066 0 001.745.723 3.066 3.066 0 012.812 2.812c.051.643.304 1.254.723 1.745a3.066 3.066 0 010 3.976 3.066 3.066 0 00-.723 1.745 3.066 3.066 0 01-2.812 2.812 3.066 3.066 0 00-1.745.723 3.066 3.066 0 01-3.976 0 3.066 3.066 0 00-1.745-.723 3.066 3.066 0 01-2.812-2.812 3.066 3.066 0 00-.723-1.745 3.066 3.066 0 010-3.976 3.066 3.066 0 00.723-1.745 3.066 3.066 0 012.812-2.812zm7.44 5.252a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clip-rule="evenodd"></path>
              </svg>
            </div>
            <h3 class="text-xl font-semibold text-gray-900 mb-2">NFT Ownership</h3>
            <p class="text-gray-600">
              Own your educational journey with SIP-009 compliant NFTs that represent your course enrollment and can be transferred or traded.
            </p>
          </div>
          
          <div class="text-center p-6 rounded-lg hover:shadow-lg transition-shadow duration-300">
            <div class="w-16 h-16 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <svg class="w-8 h-8 text-purple-600" fill="currentColor" viewBox="0 0 20 20">
                <path d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"></path>
              </svg>
            </div>
            <h3 class="text-xl font-semibold text-gray-900 mb-2">Decentralized Storage</h3>
            <p class="text-gray-600">
              Course content is stored on IPFS, ensuring permanent availability and resistance to censorship while maintaining high performance.
            </p>
          </div>
        </div>
      </div>
    </section>

    <!-- How It Works Section -->
    <section class="py-20 bg-gray-50">
      <div class="container-responsive">
        <div class="text-center mb-16">
          <h2 class="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
            How It Works
          </h2>
          <p class="text-xl text-gray-600 max-w-2xl mx-auto">
            Simple steps to start your decentralized learning journey
          </p>
        </div>
        
        <div class="grid md:grid-cols-4 gap-8">
          <div class="text-center">
            <div class="w-12 h-12 bg-blue-600 text-white rounded-full flex items-center justify-center mx-auto mb-4 text-xl font-bold">
              1
            </div>
            <h3 class="text-lg font-semibold text-gray-900 mb-2">Connect Wallet</h3>
            <p class="text-gray-600 text-sm">
              Connect your Stacks wallet to interact with the platform
            </p>
          </div>
          
          <div class="text-center">
            <div class="w-12 h-12 bg-blue-600 text-white rounded-full flex items-center justify-center mx-auto mb-4 text-xl font-bold">
              2
            </div>
            <h3 class="text-lg font-semibold text-gray-900 mb-2">Choose Course</h3>
            <p class="text-gray-600 text-sm">
              Browse available courses and select one that interests you
            </p>
          </div>
          
          <div class="text-center">
            <div class="w-12 h-12 bg-blue-600 text-white rounded-full flex items-center justify-center mx-auto mb-4 text-xl font-bold">
              3
            </div>
            <h3 class="text-lg font-semibold text-gray-900 mb-2">Enroll & Pay</h3>
            <p class="text-gray-600 text-sm">
              Pay the course fee and receive your course NFT
            </p>
          </div>
          
          <div class="text-center">
            <div class="w-12 h-12 bg-blue-600 text-white rounded-full flex items-center justify-center mx-auto mb-4 text-xl font-bold">
              4
            </div>
            <h3 class="text-lg font-semibold text-gray-900 mb-2">Learn & Progress</h3>
            <p class="text-gray-600 text-sm">
              Access content as it unlocks and track your progress
            </p>
          </div>
        </div>
      </div>
    </section>

    <!-- Stats Section -->
    <section class="py-20 bg-blue-600 text-white">
      <div class="container-responsive">
        <div class="grid md:grid-cols-4 gap-8 text-center">
          <div>
            <div class="text-4xl font-bold mb-2">{{ stats.totalCourses }}</div>
            <div class="text-blue-200">Courses Available</div>
          </div>
          <div>
            <div class="text-4xl font-bold mb-2">{{ stats.totalStudents }}</div>
            <div class="text-blue-200">Students Enrolled</div>
          </div>
          <div>
            <div class="text-4xl font-bold mb-2">{{ stats.totalModules }}</div>
            <div class="text-blue-200">Modules Completed</div>
          </div>
          <div>
            <div class="text-4xl font-bold mb-2">{{ stats.totalInstructors }}</div>
            <div class="text-blue-200">Expert Instructors</div>
          </div>
        </div>
      </div>
    </section>

    <!-- CTA Section -->
    <section class="py-20 bg-white">
      <div class="container-responsive text-center">
        <h2 class="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
          Ready to Start Learning?
        </h2>
        <p class="text-xl text-gray-600 mb-8 max-w-2xl mx-auto">
          Join thousands of learners who are already experiencing the future of education with time-locked course NFTs.
        </p>
        <div class="flex flex-col sm:flex-row gap-4 justify-center">
          <router-link
            to="/courses"
            class="btn btn-primary btn-lg shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-200"
          >
            Browse Courses
          </router-link>
          <router-link
            to="/about"
            class="btn btn-outline btn-lg"
          >
            Learn More
          </router-link>
        </div>
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useStacksStore } from '../stores/stacks'
import { useNotificationStore } from '../stores/notifications'

const stacksStore = useStacksStore()
const notificationStore = useNotificationStore()

const stats = ref({
  totalCourses: 0,
  totalStudents: 0,
  totalModules: 0,
  totalInstructors: 0
})

const connectWallet = async () => {
  try {
    await stacksStore.connectWallet()
    notificationStore.addSuccessNotification(
      'Wallet Connected',
      'Successfully connected to your Stacks wallet'
    )
  } catch (error) {
    console.error('Failed to connect wallet:', error)
    notificationStore.addErrorNotification(
      'Connection Failed',
      'Failed to connect to your wallet. Please try again.'
    )
  }
}

const loadStats = async () => {
  try {
    // In a real implementation, these would be loaded from the smart contract
    // For now, we'll use mock data that updates over time
    const animateCounter = (target: number, key: keyof typeof stats.value) => {
      let current = 0
      const increment = target / 50
      const timer = setInterval(() => {
        current += increment
        if (current >= target) {
          stats.value[key] = target
          clearInterval(timer)
        } else {
          stats.value[key] = Math.floor(current)
        }
      }, 30)
    }
    
    // Simulate loading stats with animation
    setTimeout(() => {
      animateCounter(12, 'totalCourses')
      animateCounter(1247, 'totalStudents')
      animateCounter(3891, 'totalModules')
      animateCounter(28, 'totalInstructors')
    }, 500)
  } catch (error) {
    console.error('Failed to load stats:', error)
  }
}

onMounted(() => {
  loadStats()
})
</script>

<style scoped>
.home {
  min-height: 100vh;
}

.text-gradient {
  background: linear-gradient(135deg, #fbbf24 0%, #f59e0b 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

/* Custom animations */
@keyframes float {
  0%, 100% {
    transform: translateY(0px);
  }
  50% {
    transform: translateY(-10px);
  }
}

.float {
  animation: float 3s ease-in-out infinite;
}
</style>