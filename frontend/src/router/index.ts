import { createRouter, createWebHistory } from 'vue-router'
import { useStacksStore } from '../stores/stacks'

// Lazy load components for better performance
const CourseEnrollment = () => import('../components/CourseEnrollment.vue')
const CourseViewer = () => import('../components/CourseViewer.vue')
const Home = () => import('../views/Home.vue')
const About = () => import('../views/About.vue')
const Dashboard = () => import('../views/Dashboard.vue')

const routes = [
  {
    path: '/',
    name: 'Home',
    component: Home,
    meta: {
      title: 'Time-Locked Course NFTs',
      description: 'Decentralized educational platform with progressive content unlocking'
    }
  },
  {
    path: '/about',
    name: 'About',
    component: About,
    meta: {
      title: 'About - Time-Locked Course NFTs',
      description: 'Learn about our innovative time-locked educational platform'
    }
  },
  {
    path: '/dashboard',
    name: 'Dashboard',
    component: Dashboard,
    meta: {
      title: 'Dashboard - Time-Locked Course NFTs',
      description: 'Manage your enrolled courses and track progress',
      requiresAuth: true
    }
  },
  {
    path: '/courses',
    name: 'CourseEnrollment',
    component: CourseEnrollment,
    meta: {
      title: 'Courses - Time-Locked Course NFTs',
      description: 'Browse and enroll in available courses'
    }
  },
  {
    path: '/course/:id',
    name: 'CourseViewer',
    component: CourseViewer,
    props: true,
    meta: {
      title: 'Course Content - Time-Locked Course NFTs',
      description: 'Access your enrolled course content',
      requiresAuth: true,
      requiresEnrollment: true
    }
  },
  {
    path: '/course/:id/module/:moduleId',
    name: 'ModuleViewer',
    component: CourseViewer,
    props: true,
    meta: {
      title: 'Module Content - Time-Locked Course NFTs',
      description: 'Access specific module content',
      requiresAuth: true,
      requiresEnrollment: true
    }
  },
  {
    path: '/:pathMatch(.*)*',
    name: 'NotFound',
    component: () => import('../views/NotFound.vue'),
    meta: {
      title: 'Page Not Found - Time-Locked Course NFTs',
      description: 'The page you are looking for does not exist'
    }
  }
]

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes,
  scrollBehavior(to, from, savedPosition) {
    // Always scroll to top when navigating to a new route
    if (savedPosition) {
      return savedPosition
    } else {
      return { top: 0 }
    }
  }
})

// Navigation guards
router.beforeEach(async (to, from, next) => {
  const stacksStore = useStacksStore()
  
  // Update document title
  if (to.meta.title) {
    document.title = to.meta.title as string
  }
  
  // Update meta description
  if (to.meta.description) {
    const metaDescription = document.querySelector('meta[name="description"]')
    if (metaDescription) {
      metaDescription.setAttribute('content', to.meta.description as string)
    }
  }
  
  // Check authentication requirements
  if (to.meta.requiresAuth) {
    if (!stacksStore.isConnected) {
      // Redirect to home with a message to connect wallet
      next({
        name: 'Home',
        query: { 
          redirect: to.fullPath,
          message: 'Please connect your wallet to access this page'
        }
      })
      return
    }
  }
  
  // Check course enrollment requirements
  if (to.meta.requiresEnrollment && to.params.id) {
    try {
      const courseId = parseInt(to.params.id as string)
      
      if (isNaN(courseId)) {
        next({ name: 'NotFound' })
        return
      }
      
      // Check if user is enrolled in the course
      const isEnrolled = await checkCourseEnrollment(stacksStore, courseId)
      
      if (!isEnrolled) {
        next({
          name: 'CourseEnrollment',
          query: {
            message: 'You must be enrolled in this course to access its content'
          }
        })
        return
      }
    } catch (error) {
      console.error('Error checking course enrollment:', error)
      next({
        name: 'CourseEnrollment',
        query: {
          message: 'Unable to verify course enrollment'
        }
      })
      return
    }
  }
  
  next()
})

// Helper function to check course enrollment
async function checkCourseEnrollment(stacksStore: any, courseId: number): Promise<boolean> {
  try {
    if (!stacksStore.userAddress) {
      return false
    }
    
    // Check if user owns an NFT for this course
    const nftHoldings = await stacksStore.getNFTHoldings()
    
    // Look for an NFT with the course ID
    const enrolledCourse = nftHoldings.find((nft: any) => {
      // Parse the NFT metadata to get course ID
      try {
        const metadata = JSON.parse(nft.metadata || '{}')
        return metadata.courseId === courseId
      } catch {
        return false
      }
    })
    
    return !!enrolledCourse
  } catch (error) {
    console.error('Error checking NFT holdings:', error)
    return false
  }
}

// Route helper functions
export const routeHelpers = {
  goToCourse(courseId: number) {
    return router.push({ name: 'CourseViewer', params: { id: courseId.toString() } })
  },
  
  goToModule(courseId: number, moduleId: number) {
    return router.push({ 
      name: 'ModuleViewer', 
      params: { 
        id: courseId.toString(),
        moduleId: moduleId.toString()
      }
    })
  },
  
  goToCourses() {
    return router.push({ name: 'CourseEnrollment' })
  },
  
  goToDashboard() {
    return router.push({ name: 'Dashboard' })
  },
  
  goHome() {
    return router.push({ name: 'Home' })
  }
}

export default router