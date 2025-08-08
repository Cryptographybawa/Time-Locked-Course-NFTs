;; Time-Locked Course NFT Contract
;; Implements SIP-009 NFT standard with time-based unlocking mechanism
;; Course content unlocks progressively based on Stacks blockchain block height

;; SIP-009 NFT trait implementation
(impl-trait 'SP2PABAF9FTAJYNFZH93XENAJ8FVY99RRM50D2JG9.nft-trait.nft-trait)

;; Constants
(define-constant CONTRACT-OWNER tx-sender)
(define-constant ERR-OWNER-ONLY (err u100))
(define-constant ERR-NOT-TOKEN-OWNER (err u101))
(define-constant ERR-NOT-FOUND (err u102))
(define-constant ERR-METADATA-FROZEN (err u103))
(define-constant ERR-CONTENT-LOCKED (err u104))
(define-constant ERR-INVALID-COURSE (err u105))
(define-constant ERR-UNAUTHORIZED (err u106))

;; Data Variables
(define-data-var last-token-id uint u0)
(define-data-var contract-uri (optional (string-utf8 256)) none)

;; NFT Definition
(define-non-fungible-token time-locked-course uint)

;; Course Structure
(define-map courses uint {
    title: (string-utf8 100),
    description: (string-utf8 500),
    instructor: principal,
    total-modules: uint,
    unlock-interval: uint,  ;; blocks between module unlocks
    start-block: uint,      ;; when first module unlocks
    price: uint,            ;; in microSTX
    ipfs-hash: (string-ascii 64),
    active: bool
})

;; Module unlock tracking
(define-map module-unlocks { course-id: uint, module-id: uint } {
    unlock-block: uint,
    ipfs-hash: (string-ascii 64)
})

;; Student progress tracking
(define-map student-progress { student: principal, course-id: uint } {
    enrolled-block: uint,
    completed-modules: uint,
    last-access-block: uint
})

;; Token metadata
(define-map token-metadata uint {
    course-id: uint,
    student: principal,
    enrollment-block: uint
})

;; Read-only functions

;; SIP-009 required functions
(define-read-only (get-last-token-id)
    (ok (var-get last-token-id))
)

(define-read-only (get-token-uri (token-id uint))
    (ok (var-get contract-uri))
)

(define-read-only (get-owner (token-id uint))
    (ok (nft-get-owner? time-locked-course token-id))
)

;; Course information functions
(define-read-only (get-course-info (course-id uint))
    (map-get? courses course-id)
)

(define-read-only (get-module-unlock-block (course-id uint) (module-id uint))
    (match (map-get? module-unlocks { course-id: course-id, module-id: module-id })
        unlock-info (some (get unlock-block unlock-info))
        none
    )
)

(define-read-only (is-module-unlocked (course-id uint) (module-id uint) (student principal))
    (let (
        (progress (map-get? student-progress { student: student, course-id: course-id }))
        (unlock-block (get-module-unlock-block course-id module-id))
    )
        (match progress
            student-data (
                match unlock-block
                    target-block (
                        (>= (+ (get enrolled-block student-data) target-block) block-height)
                    )
                    false
            )
            false
        )
    )
)

(define-read-only (get-student-progress (student principal) (course-id uint))
    (map-get? student-progress { student: student, course-id: course-id })
)

(define-read-only (get-unlocked-modules (student principal) (course-id uint))
    (match (get-student-progress student course-id)
        progress (
            (match (get-course-info course-id)
                course (
                    (let (
                        (enrolled-block (get enrolled-block progress))
                        (unlock-interval (get unlock-interval course))
                        (blocks-since-enrollment (- block-height enrolled-block))
                        (unlocked-count (/ blocks-since-enrollment unlock-interval))
                    )
                        (min unlocked-count (get total-modules course))
                    )
                )
                u0
            )
        )
        u0
    )
)

;; Public functions

;; Create a new course (only contract owner)
(define-public (create-course 
    (title (string-utf8 100))
    (description (string-utf8 500))
    (instructor principal)
    (total-modules uint)
    (unlock-interval uint)
    (price uint)
    (ipfs-hash (string-ascii 64))
)
    (let (
        (course-id (+ (var-get last-token-id) u1))
    )
        (asserts! (is-eq tx-sender CONTRACT-OWNER) ERR-OWNER-ONLY)
        (asserts! (> total-modules u0) ERR-INVALID-COURSE)
        (asserts! (> unlock-interval u0) ERR-INVALID-COURSE)
        
        (map-set courses course-id {
            title: title,
            description: description,
            instructor: instructor,
            total-modules: total-modules,
            unlock-interval: unlock-interval,
            start-block: block-height,
            price: price,
            ipfs-hash: ipfs-hash,
            active: true
        })
        
        (var-set last-token-id course-id)
        (ok course-id)
    )
)

;; Set module unlock information
(define-public (set-module-unlock 
    (course-id uint)
    (module-id uint)
    (unlock-block uint)
    (ipfs-hash (string-ascii 64))
)
    (begin
        (asserts! (is-eq tx-sender CONTRACT-OWNER) ERR-OWNER-ONLY)
        (asserts! (is-some (get-course-info course-id)) ERR-NOT-FOUND)
        
        (map-set module-unlocks 
            { course-id: course-id, module-id: module-id }
            { unlock-block: unlock-block, ipfs-hash: ipfs-hash }
        )
        (ok true)
    )
)

;; Enroll in a course (mint NFT)
(define-public (enroll-in-course (course-id uint))
    (let (
        (token-id (+ (var-get last-token-id) u1))
        (course (unwrap! (get-course-info course-id) ERR-NOT-FOUND))
    )
        (asserts! (get active course) ERR-INVALID-COURSE)
        
        ;; Transfer payment to instructor
        (try! (stx-transfer? (get price course) tx-sender (get instructor course)))
        
        ;; Mint NFT to student
        (try! (nft-mint? time-locked-course token-id tx-sender))
        
        ;; Set token metadata
        (map-set token-metadata token-id {
            course-id: course-id,
            student: tx-sender,
            enrollment-block: block-height
        })
        
        ;; Initialize student progress
        (map-set student-progress 
            { student: tx-sender, course-id: course-id }
            {
                enrolled-block: block-height,
                completed-modules: u0,
                last-access-block: block-height
            }
        )
        
        (var-set last-token-id token-id)
        (ok token-id)
    )
)

;; Mark module as completed
(define-public (complete-module (course-id uint) (module-id uint))
    (let (
        (progress (unwrap! (get-student-progress tx-sender course-id) ERR-NOT-FOUND))
        (course (unwrap! (get-course-info course-id) ERR-NOT-FOUND))
    )
        (asserts! (is-module-unlocked course-id module-id tx-sender) ERR-CONTENT-LOCKED)
        (asserts! (< (get completed-modules progress) (get total-modules course)) ERR-INVALID-COURSE)
        
        (map-set student-progress 
            { student: tx-sender, course-id: course-id }
            (merge progress {
                completed-modules: (+ (get completed-modules progress) u1),
                last-access-block: block-height
            })
        )
        (ok true)
    )
)

;; Transfer NFT (SIP-009 required)
(define-public (transfer (token-id uint) (sender principal) (recipient principal))
    (begin
        (asserts! (is-eq tx-sender sender) ERR-NOT-TOKEN-OWNER)
        (asserts! (is-some (nft-get-owner? time-locked-course token-id)) ERR-NOT-FOUND)
        
        ;; Update student progress to new owner
        (match (map-get? token-metadata token-id)
            metadata (
                (let (
                    (course-id (get course-id metadata))
                    (old-progress (map-get? student-progress { student: sender, course-id: course-id }))
                )
                    (match old-progress
                        progress (
                            (begin
                                ;; Transfer progress to new owner
                                (map-set student-progress 
                                    { student: recipient, course-id: course-id }
                                    progress
                                )
                                ;; Remove old progress
                                (map-delete student-progress { student: sender, course-id: course-id })
                                ;; Update token metadata
                                (map-set token-metadata token-id 
                                    (merge metadata { student: recipient })
                                )
                            )
                        )
                        true
                    )
                )
            )
            true
        )
        
        (nft-transfer? time-locked-course token-id sender recipient)
    )
)

;; Admin functions

;; Set contract URI
(define-public (set-contract-uri (uri (string-utf8 256)))
    (begin
        (asserts! (is-eq tx-sender CONTRACT-OWNER) ERR-OWNER-ONLY)
        (var-set contract-uri (some uri))
        (ok true)
    )
)

;; Deactivate course
(define-public (deactivate-course (course-id uint))
    (let (
        (course (unwrap! (get-course-info course-id) ERR-NOT-FOUND))
    )
        (asserts! (is-eq tx-sender CONTRACT-OWNER) ERR-OWNER-ONLY)
        
        (map-set courses course-id (merge course { active: false }))
        (ok true)
    )
)