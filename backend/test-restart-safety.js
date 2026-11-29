const url = 'http://localhost:5000/api/schedule';
const data = {
    startTime: new Date().toISOString(),
    emails: [
        { to: 'user1@example.com', subject: 'Test 1', body: 'First' },
        { to: 'user2@example.com', subject: 'Test 2', body: 'Second' },
        { to: 'user3@example.com', subject: 'Test 3', body: 'Third - should trigger rate limit' }
    ]
};

async function runTest() {
    try {
        const response = await fetch(url, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data)
        });
        const result = await response.json();
        console.log('Batch created:', result);
    } catch (error) {
        console.error('Error:', error);
    }
}

runTest();
