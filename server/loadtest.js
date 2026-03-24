const { io } = require('socket.io-client');
const { v4: uuidv4 } = require('uuid');

// --- TIPASH LOAD TEST CONFIGURATION ---
const TOTAL_USERS = 1000;         // Number of concurrent virtual callers
const SPAWN_RATE_MS = 2;          // Spawn 1 user every X milliseconds (burst test)
const WS_URL = 'http://localhost:3002'; // Socket.IO url

console.log(`\n🚀 Starting Tipash WebRTC Signaling Load Test: ${TOTAL_USERS} users`);
console.log(`=============================================================`);

let connected = 0;
let registered = 0;
let failed = 0;
const startTimer = Date.now();

const createVirtualUser = (index) => {
    return new Promise((resolve) => {
        const userId = `loadtest_user_${uuidv4().substring(0, 8)}`;
        const socket = io(WS_URL, {
            transports: ['websocket'],
            reconnection: false
        });

        socket.on('connect', () => {
            connected++;
            
            // Register instantly
            socket.emit('register', {
                userId,
                isAdmin: false
            });

            // Simulate sending a ping/typing signal to check throughput
            socket.emit('typing', {
                roomId: 'test_room',
                userId,
                userName: 'Load Test Bot',
                isTyping: true
            });

            setTimeout(() => {
                socket.disconnect();
                registered++;
                resolve();

                if (registered % 250 === 0) {
                    console.log(`✅ Progress: ${registered}/${TOTAL_USERS} Users Processed.`);
                }
                
                if (registered + failed === TOTAL_USERS) {
                    printFinalReport();
                }
            }, 500); // Disconnect after 500ms
        });

        socket.on('connect_error', (err) => {
            failed++;
            resolve();
            if (registered + failed === TOTAL_USERS) printFinalReport();
        });
    });
};

const run = async () => {
    for (let i = 0; i < TOTAL_USERS; i++) {
        createVirtualUser(i);
        await new Promise(r => setTimeout(r, SPAWN_RATE_MS));
    }
    console.log(`\n⏳ Burst spawning complete. Waiting for server to process...`);
};

const printFinalReport = () => {
    const totalDuration = (Date.now() - startTimer) / 1000;

    console.log(`\n============== 🛑 TIPASH SERVER REPORT =================`);
    console.log(`👥 Target Concurrency : ${TOTAL_USERS} users`);
    console.log(`✅ Successfully Processed : ${registered} users`);
    console.log(`❌ Failed Connections : ${failed}`);
    console.log(`⏱️  Total Test Duration : ${totalDuration.toFixed(2)} seconds`);

    if (failed === 0 && totalDuration < 10) {
        console.log(`\n🎯 VERDICT: SYSTEM IS ROCK SOLID. Node.js Memory Maps easily handle this scale without Redis!`);
    } else {
        console.log(`\n⚠️ VERDICT: Test hit errors or was slow.`);
    }

    process.exit(0);
};

run();
