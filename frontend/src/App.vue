<template>
  <div id="app" class="min-h-screen bg-gray-50">
    <!-- Navigation Header -->
    <nav class="bg-white shadow-sm border-b border-gray-200">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="flex justify-between items-center h-16">
          <!-- Logo and Brand -->
          <div class="flex items-center">
            <router-link to="/" class="flex items-center">
              <div class="flex-shrink-0">
                <svg class="h-8 w-8 text-blue-600" fill="currentColor" viewBox="0 0 20 20">
                  <path fill-rule="evenodd" d="M3 4a1 1 0 011-1h12a1 1 0 011 1v2a1 1 0 01-1 1H4a1 1 0 01-1-1V4zm0 4a1 1 0 011-1h12a1 1 0 011 1v2a1 1 0 01-1 1H4a1 1 0 01-1-1V8zm0 4a1 1 0 011-1h12a1 1 0 011 1v2a1 1 0 01-1 1H4a1 1 0 01-1-1v-2z" clip-rule="evenodd"></path>
                </svg>
              </div>
              <div class="ml-3">
                <h1 class="text-xl font-bold text-gray-900">TimeLock Learn</h1>
                <p class="text-xs text-gray-500">Decentralized Education</p>
              </div>
            </router-link>
          </div>

          <!-- Navigation Links -->
          <div class="hidden md:block">
            <div class="ml-10 flex items-baseline space-x-4">
              <router-link
                to="/"
                class="nav-link"
                :class="{ 'nav-link-active': $route.name === 'Home' }"
              >
                Home
              </router-link>
              <router-link
                to="/courses"
                class="nav-link"
                :class="{ 'nav-link-active': $route.name === 'CourseEnrollment' }"
              >
                Courses
              </router-link>
              <router-link
                v-if="stacksStore.isConnected"
                to="/dashboard"
                class="nav-link"
                :class="{ 'nav-link-active': $route.name === 'Dashboard' }"
              >
                Dashboard
              </router-link>
              <router-link
                to="/about"
                class="nav-link"
                :class="{ 'nav-link-active': $route.name === 'About' }"
              >
                About
              </router-link>
            </div>
          </div>

          <!-- Wallet Connection -->
          <div class="flex items-center space-x-4">
            <!-- Network Status -->
            <div v-if="stacksStore.isConnected" class="hidden sm:flex items-center text-sm text-gray-500">
              <div class="w-2 h-2 bg-green-400 rounded-full mr-2"></div>
              <span>{{ stacksStore.network === 'mainnet' ? 'Mainnet' : 'Testnet' }}</span>
            </div>

            <!-- User Balance -->
            <div v-if="stacksStore.isConnected && stacksStore.balance !== null" class="hidden sm:block text-sm text-gray-600">
              {{ formatSTX(stacksStore.balance) }} STX
            </div>

            <!-- Wallet Button -->
            <button
              v-if="!stacksStore.isConnected"
              @click="connectWallet"
              class="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-md text-sm font-medium focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
            >
              Connect Wallet
            </button>

            <!-- User Menu -->
            <div v-else class="relative">
              <button
                @click="showUserMenu = !showUserMenu"
                class="flex items-center text-sm text-gray-700 hover:text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 rounded-md p-2"
              >
                <div class="w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center text-white text-xs font-medium mr-2">
                  {{ stacksStore.userAddress?.slice(0, 2).toUpperCase() }}
                </div>
                <span class="hidden sm:block">{{ formatAddress(stacksStore.userAddress) }}</span>
                <svg class="ml-1 h-4 w-4" fill="currentColor" viewBox="0 0 20 20">
                  <path fill-rule="evenodd" d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clip-rule="evenodd"></path>
                </svg>
              </button>

              <!-- Dropdown Menu -->
              <div
                v-if="showUserMenu"
                class="absolute right-0 mt-2 w-48 bg-white rounded-md shadow-lg py-1 z-50 border border-gray-200"
                @click="showUserMenu = false"
              >
                <router-link
                  to="/dashboard"
                  class="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                >
                  Dashboard
                </router-link>
                <div class="border-t border-gray-100"></div>
                <button
                  @click="disconnectWallet"
                  class="block w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                >
                  Disconnect Wallet
                </button>
              </div>
            </div>

            <!-- Mobile Menu Button -->
            <button
              @click="showMobileMenu = !showMobileMenu"
              class="md:hidden inline-flex items-center justify-center p-2 rounded-md text-gray-400 hover:text-gray-500 hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-inset focus:ring-blue-500"
            >
              <svg class="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path v-if="!showMobileMenu" stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6h16M4 12h16M4 18h16"></path>
                <path v-else stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path>
              </svg>
            </button>
          </div>
        </div>
      </div>

      <!-- Mobile Menu -->
      <div v-if="showMobileMenu" class="md:hidden">
        <div class="px-2 pt-2 pb-3 space-y-1 sm:px-3 border-t border-gray-200">
          <router-link
            to="/"
            class="mobile-nav-link"
            :class="{ 'mobile-nav-link-active': $route.name === 'Home' }"
            @click="showMobileMenu = false"
          >
            Home
          </router-link>
          <router-link
            to="/courses"
            class="mobile-nav-link"
            :class="{ 'mobile-nav-link-active': $route.name === 'CourseEnrollment' }"
            @click="showMobileMenu = false"
          >
            Courses
          </router-link>
          <router-link
            v-if="stacksStore.isConnected"
            to="/dashboard"
            class="mobile-nav-link"
            :class="{ 'mobile-nav-link-active': $route.name === 'Dashboard' }"
            @click="showMobileMenu = false"
          >
            Dashboard
          </router-link>
          <router-link
            to="/about"
            class="mobile-nav-link"
            :class="{ 'mobile-nav-link-active': $route.name === 'About' }"
            @click="showMobileMenu = false"
          >
            About
          </router-link>
        </div>
      </div>
    </nav>

    <!-- Main Content -->
    <main class="flex-1">
      <router-view />
    </main>

    <!-- Notifications -->
    <NotificationContainer />

    <!-- Loading Overlay -->
    <div
      v-if="stacksStore.isLoading"
      class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50"
    >
      <div class="bg-white rounded-lg p-6 max-w-sm mx-4">
        <div class="flex items-center">
          <div class="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600 mr-3"></div>
          <span class="text-gray-900">{{ stacksStore.loadingMessage || 'Processing...' }}</span>
        </div>
      </div>
    </div>

    <!-- Footer -->
    <footer class="bg-white border-t border-gray-200 mt-auto">
      <div class="max-w-7xl mx-auto py-6 px-4 sm:px-6 lg:px-8">
        <div class="flex flex-col md:flex-row justify-between items-center">
          <div class="flex items-center mb-4 md:mb-0">
            <p class="text-gray-500 text-sm">
              © 2024 TimeLock Learn. Built on Stacks blockchain.
            </p>
          </div>
          <div class="flex space-x-6">
            <a href="#" class="text-gray-400 hover:text-gray-500">
              <span class="sr-only">GitHub</span>
              <svg class="h-5 w-5" fill="currentColor" viewBox="0 0 20 20">
                <path fill-rule="evenodd" d="M10 0C4.477 0 0 4.484 0 10.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.531 1.032 1.531 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0110 4.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.203 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.942.359.31.678.921.678 1.856 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0020 10.017C20 4.484 15.522 0 10 0z" clip-rule="evenodd"></path>
              </svg>
            </a>
            <a href="#" class="text-gray-400 hover:text-gray-500">
              <span class="sr-only">Twitter</span>
              <svg class="h-5 w-5" fill="currentColor" viewBox="0 0 20 20">
                <path d="M6.29 18.251c7.547 0 11.675-6.253 11.675-11.675 0-.178 0-.355-.012-.53A8.348 8.348 0 0020 3.92a8.19 8.19 0 01-2.357.646 4.118 4.118 0 001.804-2.27 8.224 8.224 0 01-2.605.996 4.107 4.107 0 00-6.993 3.743 11.65 11.65 0 01-8.457-4.287 4.106 4.106 0 001.27 5.477A4.073 4.073 0 01.8 7.713v.052a4.105 4.105 0 003.292 4.022 4.095 4.095 0 01-1.853.07 4.108 4.108 0 003.834 2.85A8.233 8.233 0 010 16.407a11.616 11.616 0 006.29 1.84"></path>
              </svg>
            </a>
          </div>
        </div>
      </div>
    </footer>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue'
import { useStacksStore } from './stores/stacks'
import { useNotificationStore } from './stores/notifications'
import NotificationContainer from './components/NotificationContainer.vue'

const stacksStore = useStacksStore()
const notificationStore = useNotificationStore()

const showUserMenu = ref(false)
const showMobileMenu = ref(false)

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

const disconnectWallet = () => {
  stacksStore.disconnectWallet()
  showUserMenu.value = false
  notificationStore.addInfoNotification(
    'Wallet Disconnected',
    'Your wallet has been disconnected'
  )
}

const formatAddress = (address: string | null): string => {
  if (!address) return ''
  return `${address.slice(0, 6)}...${address.slice(-4)}`
}

const formatSTX = (amount: number): string => {
  return (amount / 1000000).toFixed(2) // Convert microSTX to STX
}

// Close menus when clicking outside
const handleClickOutside = (event: Event) => {
  const target = event.target as Element
  if (!target.closest('.relative')) {
    showUserMenu.value = false
  }
  if (!target.closest('.md\\:hidden')) {
    showMobileMenu.value = false
  }
}

onMounted(() => {
  document.addEventListener('click', handleClickOutside)
  
  // Initialize Stacks connection if previously connected
  if (localStorage.getItem('stacks-wallet-connected') === 'true') {
    stacksStore.connectWallet().catch(console.error)
  }
})

onUnmounted(() => {
  document.removeEventListener('click', handleClickOutside)
})
</script>

<style scoped>
.nav-link {
  @apply text-gray-500 hover:text-gray-900 px-3 py-2 rounded-md text-sm font-medium transition-colors duration-200;
}

.nav-link-active {
  @apply text-blue-600 bg-blue-50;
}

.mobile-nav-link {
  @apply text-gray-500 hover:text-gray-900 block px-3 py-2 rounded-md text-base font-medium transition-colors duration-200;
}

.mobile-nav-link-active {
  @apply text-blue-600 bg-blue-50;
}

#app {
  display: flex;
  flex-direction: column;
  min-height: 100vh;
}

main {
  flex: 1;
}
</style>