import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import {
  AppConfig,
  UserSession,
  showConnect,
  openContractCall,
} from '@stacks/connect'
import {
  StacksMainnet,
  StacksTestnet,
  StacksMocknet,
} from '@stacks/network'
import {
  callReadOnlyFunction,
  cvToJSON,
  standardPrincipalCV,
  uintCV,
  stringUtf8CV,
  stringAsciiCV,
  PostConditionMode,
} from '@stacks/transactions'

interface StacksState {
  userSession: UserSession | null
  userData: any
  isConnected: boolean
  network: any
  contractAddress: string
  contractName: string
  currentBlockHeight: number
}

export const useStacksStore = defineStore('stacks', () => {
  // State
  const userSession = ref<UserSession | null>(null)
  const userData = ref<any>(null)
  const isConnected = ref(false)
  const network = ref<any>(null)
  const contractAddress = ref('')
  const contractName = ref('time-locked-nft')
  const currentBlockHeight = ref(0)
  const contractOwner = ref('')

  // Computed
  const userAddress = computed(() => {
    return userData.value?.profile?.stxAddress?.testnet || 
           userData.value?.profile?.stxAddress?.mainnet || 
           null
  })

  const networkType = computed(() => {
    return process.env.NODE_ENV === 'production' ? 'mainnet' : 'testnet'
  })

  // Actions
  const initializeStacks = () => {
    const appConfig = new AppConfig(['store_write', 'publish_data'])
    userSession.value = new UserSession({ appConfig })
    
    // Set network based on environment
    if (networkType.value === 'mainnet') {
      network.value = new StacksMainnet()
      contractAddress.value = 'SP2PABAF9FTAJYNFZH93XENAJ8FVY99RRM50D2JG9' // Replace with actual mainnet address
    } else {
      network.value = new StacksTestnet()
      contractAddress.value = 'ST1PQHQKV0RJXZFY1DGX8MNSNYVE3VGZJSRTPGZGM' // Replace with actual testnet address
    }
    
    // Check if user is already signed in
    if (userSession.value.isUserSignedIn()) {
      userData.value = userSession.value.loadUserData()
      isConnected.value = true
    }
    
    // Initialize block height tracking
    updateBlockHeight()
    
    // Update block height every 30 seconds
    setInterval(updateBlockHeight, 30000)
  }

  const connectWallet = () => {
    if (!userSession.value) return
    
    showConnect({
      appDetails: {
        name: 'Time-Locked Course NFTs',
        icon: window.location.origin + '/logo.svg',
      },
      redirectTo: '/',
      onFinish: () => {
        userData.value = userSession.value!.loadUserData()
        isConnected.value = true
      },
      userSession: userSession.value,
    })
  }

  const disconnectWallet = () => {
    if (userSession.value) {
      userSession.value.signUserOut()
      userData.value = null
      isConnected.value = false
    }
  }

  const updateBlockHeight = async () => {
    try {
      const response = await fetch(`${network.value.coreApiUrl}/extended/v1/block`)
      const data = await response.json()
      currentBlockHeight.value = data.height
    } catch (error) {
      console.warn('Failed to fetch current block height:', error)
    }
  }

  const callReadOnlyFunction = async (
    functionName: string,
    functionArgs: any[]
  ) => {
    try {
      const options = {
        contractAddress: contractAddress.value,
        contractName: contractName.value,
        functionName,
        functionArgs: convertArgsToCV(functionArgs),
        network: network.value,
        senderAddress: userAddress.value || contractAddress.value,
      }

      const result = await callReadOnlyFunction(options)
      return cvToJSON(result).value
    } catch (error) {
      console.error(`Error calling ${functionName}:`, error)
      throw error
    }
  }

  const callContractFunction = async (
    functionName: string,
    functionArgs: any[],
    postConditions: any[] = []
  ) => {
    if (!userSession.value || !isConnected.value) {
      throw new Error('User not connected')
    }

    return new Promise((resolve, reject) => {
      openContractCall({
        network: network.value,
        contractAddress: contractAddress.value,
        contractName: contractName.value,
        functionName,
        functionArgs: convertArgsToCV(functionArgs),
        postConditions,
        postConditionMode: PostConditionMode.Deny,
        onFinish: (data) => {
          console.log('Transaction submitted:', data)
          resolve(data)
        },
        onCancel: () => {
          reject(new Error('Transaction cancelled'))
        },
      })
    })
  }

  const convertArgsToCV = (args: any[]) => {
    return args.map(arg => {
      if (typeof arg === 'string') {
        // Check if it's a principal address
        if (arg.startsWith('SP') || arg.startsWith('ST')) {
          return standardPrincipalCV(arg)
        }
        // Check if it looks like an IPFS hash or other ASCII string
        if (arg.match(/^[a-zA-Z0-9]+$/)) {
          return stringAsciiCV(arg)
        }
        // Default to UTF-8 string
        return stringUtf8CV(arg)
      }
      if (typeof arg === 'number') {
        return uintCV(arg)
      }
      if (typeof arg === 'boolean') {
        return arg ? uintCV(1) : uintCV(0)
      }
      // For complex types, you might need additional conversion logic
      return arg
    })
  }

  const getTransactionStatus = async (txId: string) => {
    try {
      const response = await fetch(
        `${network.value.coreApiUrl}/extended/v1/tx/${txId}`
      )
      const data = await response.json()
      return data
    } catch (error) {
      console.error('Error fetching transaction status:', error)
      throw error
    }
  }

  const waitForTransaction = async (txId: string, maxAttempts = 30) => {
    for (let i = 0; i < maxAttempts; i++) {
      try {
        const status = await getTransactionStatus(txId)
        
        if (status.tx_status === 'success') {
          return status
        }
        
        if (status.tx_status === 'abort_by_response' || status.tx_status === 'abort_by_post_condition') {
          throw new Error(`Transaction failed: ${status.tx_status}`)
        }
        
        // Wait 2 seconds before next attempt
        await new Promise(resolve => setTimeout(resolve, 2000))
      } catch (error) {
        if (i === maxAttempts - 1) {
          throw error
        }
      }
    }
    
    throw new Error('Transaction timeout')
  }

  const estimateTransactionFee = async (
    functionName: string,
    functionArgs: any[]
  ) => {
    try {
      const response = await fetch(
        `${network.value.coreApiUrl}/v2/fees/transaction`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            transaction_payload: {
              contract_address: contractAddress.value,
              contract_name: contractName.value,
              function_name: functionName,
              function_args: convertArgsToCV(functionArgs),
            },
          }),
        }
      )
      
      const data = await response.json()
      return data.estimated_cost
    } catch (error) {
      console.error('Error estimating transaction fee:', error)
      return null
    }
  }

  const getAccountBalance = async (address?: string) => {
    const targetAddress = address || userAddress.value
    if (!targetAddress) return null
    
    try {
      const response = await fetch(
        `${network.value.coreApiUrl}/extended/v1/address/${targetAddress}/balances`
      )
      const data = await response.json()
      return {
        stx: parseInt(data.stx.balance),
        locked: parseInt(data.stx.locked),
        unlocked: parseInt(data.stx.balance) - parseInt(data.stx.locked)
      }
    } catch (error) {
      console.error('Error fetching account balance:', error)
      return null
    }
  }

  const getNFTsOwnedByUser = async (address?: string) => {
    const targetAddress = address || userAddress.value
    if (!targetAddress) return []
    
    try {
      const response = await fetch(
        `${network.value.coreApiUrl}/extended/v1/tokens/nft/holdings?principal=${targetAddress}&asset_identifiers=${contractAddress.value}.${contractName.value}::time-locked-course`
      )
      const data = await response.json()
      return data.results || []
    } catch (error) {
      console.error('Error fetching NFTs:', error)
      return []
    }
  }

  // Initialize on store creation
  initializeStacks()

  return {
    // State
    userSession,
    userData,
    isConnected,
    network,
    contractAddress,
    contractName,
    currentBlockHeight,
    contractOwner,
    
    // Computed
    userAddress,
    networkType,
    
    // Actions
    initializeStacks,
    connectWallet,
    disconnectWallet,
    updateBlockHeight,
    callReadOnlyFunction,
    callContractFunction,
    getTransactionStatus,
    waitForTransaction,
    estimateTransactionFee,
    getAccountBalance,
    getNFTsOwnedByUser,
  }
})