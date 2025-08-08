import { Clarinet, Tx, Chain, Account, types } from 'https://deno.land/x/clarinet@v1.0.0/index.ts';
import { assertEquals } from 'https://deno.land/std@0.90.0/testing/asserts.ts';

Clarinet.test({
    name: "Ensure contract owner can create courses",
    async fn(chain: Chain, accounts: Map<string, Account>) {
        const deployer = accounts.get('deployer')!;
        const instructor = accounts.get('wallet_1')!;
        
        let block = chain.mineBlock([
            Tx.contractCall('time-locked-nft', 'create-course', [
                types.utf8("Introduction to Blockchain"),
                types.utf8("Learn the fundamentals of blockchain technology"),
                types.principal(instructor.address),
                types.uint(5), // 5 modules
                types.uint(144), // 1 day unlock interval (144 blocks)
                types.uint(1000000), // 1 STX price
                types.ascii("QmYwAPJzv5CZsnA625s3Xf2nemtYgPpHdWEz79ojWnPbdG")
            ], deployer.address)
        ]);
        
        assertEquals(block.receipts.length, 1);
        assertEquals(block.receipts[0].result.expectOk(), types.uint(1));
        
        // Verify course was created
        let courseInfo = chain.callReadOnlyFn(
            'time-locked-nft',
            'get-course-info',
            [types.uint(1)],
            deployer.address
        );
        
        const course = courseInfo.result.expectSome().expectTuple();
        assertEquals(course['title'], types.utf8("Introduction to Blockchain"));
        assertEquals(course['total-modules'], types.uint(5));
        assertEquals(course['instructor'], types.principal(instructor.address));
        assertEquals(course['active'], types.bool(true));
    },
});

Clarinet.test({
    name: "Non-owner cannot create courses",
    async fn(chain: Chain, accounts: Map<string, Account>) {
        const wallet1 = accounts.get('wallet_1')!;
        const instructor = accounts.get('wallet_2')!;
        
        let block = chain.mineBlock([
            Tx.contractCall('time-locked-nft', 'create-course', [
                types.utf8("Unauthorized Course"),
                types.utf8("This should fail"),
                types.principal(instructor.address),
                types.uint(3),
                types.uint(144),
                types.uint(500000),
                types.ascii("QmYwAPJzv5CZsnA625s3Xf2nemtYgPpHdWEz79ojWnPbdG")
            ], wallet1.address)
        ]);
        
        assertEquals(block.receipts.length, 1);
        assertEquals(block.receipts[0].result.expectErr(), types.uint(100)); // ERR-OWNER-ONLY
    },
});

Clarinet.test({
    name: "Students can enroll in courses and receive NFTs",
    async fn(chain: Chain, accounts: Map<string, Account>) {
        const deployer = accounts.get('deployer')!;
        const instructor = accounts.get('wallet_1')!;
        const student = accounts.get('wallet_2')!;
        
        // Create course first
        let createBlock = chain.mineBlock([
            Tx.contractCall('time-locked-nft', 'create-course', [
                types.utf8("Smart Contracts 101"),
                types.utf8("Learn smart contract development"),
                types.principal(instructor.address),
                types.uint(4),
                types.uint(100), // 100 blocks between unlocks
                types.uint(2000000), // 2 STX price
                types.ascii("QmYwAPJzv5CZsnA625s3Xf2nemtYgPpHdWEz79ojWnPbdG")
            ], deployer.address)
        ]);
        
        assertEquals(createBlock.receipts[0].result.expectOk(), types.uint(1));
        
        // Student enrolls in course
        let enrollBlock = chain.mineBlock([
            Tx.contractCall('time-locked-nft', 'enroll-in-course', [
                types.uint(1)
            ], student.address)
        ]);
        
        assertEquals(enrollBlock.receipts.length, 1);
        assertEquals(enrollBlock.receipts[0].result.expectOk(), types.uint(2)); // token-id
        
        // Verify NFT ownership
        let owner = chain.callReadOnlyFn(
            'time-locked-nft',
            'get-owner',
            [types.uint(2)],
            deployer.address
        );
        
        assertEquals(owner.result.expectOk().expectSome(), types.principal(student.address));
        
        // Verify student progress was initialized
        let progress = chain.callReadOnlyFn(
            'time-locked-nft',
            'get-student-progress',
            [types.principal(student.address), types.uint(1)],
            deployer.address
        );
        
        const progressData = progress.result.expectSome().expectTuple();
        assertEquals(progressData['completed-modules'], types.uint(0));
    },
});

Clarinet.test({
    name: "Module unlocking works based on block height",
    async fn(chain: Chain, accounts: Map<string, Account>) {
        const deployer = accounts.get('deployer')!;
        const instructor = accounts.get('wallet_1')!;
        const student = accounts.get('wallet_2')!;
        
        // Create course
        let createBlock = chain.mineBlock([
            Tx.contractCall('time-locked-nft', 'create-course', [
                types.utf8("Time-Locked Learning"),
                types.utf8("Progressive content unlocking"),
                types.principal(instructor.address),
                types.uint(3),
                types.uint(10), // 10 blocks between unlocks (fast for testing)
                types.uint(1000000),
                types.ascii("QmYwAPJzv5CZsnA625s3Xf2nemtYgPpHdWEz79ojWnPbdG")
            ], deployer.address)
        ]);
        
        // Set module unlock information
        let moduleSetup = chain.mineBlock([
            Tx.contractCall('time-locked-nft', 'set-module-unlock', [
                types.uint(1), // course-id
                types.uint(1), // module-id
                types.uint(0), // unlock immediately
                types.ascii("QmModule1Hash")
            ], deployer.address),
            Tx.contractCall('time-locked-nft', 'set-module-unlock', [
                types.uint(1),
                types.uint(2),
                types.uint(10), // unlock after 10 blocks
                types.ascii("QmModule2Hash")
            ], deployer.address)
        ]);
        
        // Student enrolls
        let enrollBlock = chain.mineBlock([
            Tx.contractCall('time-locked-nft', 'enroll-in-course', [
                types.uint(1)
            ], student.address)
        ]);
        
        // Check unlocked modules immediately after enrollment
        let unlockedModules = chain.callReadOnlyFn(
            'time-locked-nft',
            'get-unlocked-modules',
            [types.principal(student.address), types.uint(1)],
            deployer.address
        );
        
        assertEquals(unlockedModules.result, types.uint(0)); // Should be 0 initially
        
        // Mine 10 more blocks to unlock next module
        chain.mineEmptyBlockUntil(enrollBlock.height + 10);
        
        unlockedModules = chain.callReadOnlyFn(
            'time-locked-nft',
            'get-unlocked-modules',
            [types.principal(student.address), types.uint(1)],
            deployer.address
        );
        
        assertEquals(unlockedModules.result, types.uint(1)); // Should be 1 after 10 blocks
    },
});

Clarinet.test({
    name: "Students can complete modules when unlocked",
    async fn(chain: Chain, accounts: Map<string, Account>) {
        const deployer = accounts.get('deployer')!;
        const instructor = accounts.get('wallet_1')!;
        const student = accounts.get('wallet_2')!;
        
        // Setup course and enrollment
        let setupBlock = chain.mineBlock([
            Tx.contractCall('time-locked-nft', 'create-course', [
                types.utf8("Module Completion Test"),
                types.utf8("Testing module completion"),
                types.principal(instructor.address),
                types.uint(2),
                types.uint(5), // 5 blocks between unlocks
                types.uint(1000000),
                types.ascii("QmTestCourse")
            ], deployer.address),
            Tx.contractCall('time-locked-nft', 'set-module-unlock', [
                types.uint(1),
                types.uint(1),
                types.uint(0), // unlock immediately
                types.ascii("QmModule1")
            ], deployer.address)
        ]);
        
        let enrollBlock = chain.mineBlock([
            Tx.contractCall('time-locked-nft', 'enroll-in-course', [
                types.uint(1)
            ], student.address)
        ]);
        
        // Mine enough blocks to unlock first module
        chain.mineEmptyBlockUntil(enrollBlock.height + 5);
        
        // Complete first module
        let completeBlock = chain.mineBlock([
            Tx.contractCall('time-locked-nft', 'complete-module', [
                types.uint(1), // course-id
                types.uint(1)  // module-id
            ], student.address)
        ]);
        
        assertEquals(completeBlock.receipts[0].result.expectOk(), types.bool(true));
        
        // Verify progress updated
        let progress = chain.callReadOnlyFn(
            'time-locked-nft',
            'get-student-progress',
            [types.principal(student.address), types.uint(1)],
            deployer.address
        );
        
        const progressData = progress.result.expectSome().expectTuple();
        assertEquals(progressData['completed-modules'], types.uint(1));
    },
});

Clarinet.test({
    name: "NFT transfer preserves course access",
    async fn(chain: Chain, accounts: Map<string, Account>) {
        const deployer = accounts.get('deployer')!;
        const instructor = accounts.get('wallet_1')!;
        const student1 = accounts.get('wallet_2')!;
        const student2 = accounts.get('wallet_3')!;
        
        // Setup and enrollment
        let setupBlock = chain.mineBlock([
            Tx.contractCall('time-locked-nft', 'create-course', [
                types.utf8("Transfer Test Course"),
                types.utf8("Testing NFT transfer functionality"),
                types.principal(instructor.address),
                types.uint(3),
                types.uint(10),
                types.uint(1000000),
                types.ascii("QmTransferTest")
            ], deployer.address)
        ]);
        
        let enrollBlock = chain.mineBlock([
            Tx.contractCall('time-locked-nft', 'enroll-in-course', [
                types.uint(1)
            ], student1.address)
        ]);
        
        const tokenId = enrollBlock.receipts[0].result.expectOk();
        
        // Transfer NFT to student2
        let transferBlock = chain.mineBlock([
            Tx.contractCall('time-locked-nft', 'transfer', [
                tokenId,
                types.principal(student1.address),
                types.principal(student2.address)
            ], student1.address)
        ]);
        
        assertEquals(transferBlock.receipts[0].result.expectOk(), types.bool(true));
        
        // Verify new owner
        let newOwner = chain.callReadOnlyFn(
            'time-locked-nft',
            'get-owner',
            [tokenId],
            deployer.address
        );
        
        assertEquals(newOwner.result.expectOk().expectSome(), types.principal(student2.address));
        
        // Verify progress transferred
        let newProgress = chain.callReadOnlyFn(
            'time-locked-nft',
            'get-student-progress',
            [types.principal(student2.address), types.uint(1)],
            deployer.address
        );
        
        assertEquals(newProgress.result.expectSome().expectTuple()['completed-modules'], types.uint(0));
        
        // Verify old progress removed
        let oldProgress = chain.callReadOnlyFn(
            'time-locked-nft',
            'get-student-progress',
            [types.principal(student1.address), types.uint(1)],
            deployer.address
        );
        
        assertEquals(oldProgress.result, types.none());
    },
});

Clarinet.test({
    name: "Contract owner can deactivate courses",
    async fn(chain: Chain, accounts: Map<string, Account>) {
        const deployer = accounts.get('deployer')!;
        const instructor = accounts.get('wallet_1')!;
        const student = accounts.get('wallet_2')!;
        
        // Create course
        let createBlock = chain.mineBlock([
            Tx.contractCall('time-locked-nft', 'create-course', [
                types.utf8("Course to Deactivate"),
                types.utf8("This course will be deactivated"),
                types.principal(instructor.address),
                types.uint(2),
                types.uint(100),
                types.uint(1000000),
                types.ascii("QmDeactivateTest")
            ], deployer.address)
        ]);
        
        // Deactivate course
        let deactivateBlock = chain.mineBlock([
            Tx.contractCall('time-locked-nft', 'deactivate-course', [
                types.uint(1)
            ], deployer.address)
        ]);
        
        assertEquals(deactivateBlock.receipts[0].result.expectOk(), types.bool(true));
        
        // Verify course is deactivated
        let courseInfo = chain.callReadOnlyFn(
            'time-locked-nft',
            'get-course-info',
            [types.uint(1)],
            deployer.address
        );
        
        const course = courseInfo.result.expectSome().expectTuple();
        assertEquals(course['active'], types.bool(false));
        
        // Try to enroll in deactivated course (should fail)
        let enrollBlock = chain.mineBlock([
            Tx.contractCall('time-locked-nft', 'enroll-in-course', [
                types.uint(1)
            ], student.address)
        ]);
        
        assertEquals(enrollBlock.receipts[0].result.expectErr(), types.uint(105)); // ERR-INVALID-COURSE
    },
});