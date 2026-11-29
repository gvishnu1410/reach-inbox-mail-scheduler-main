const url = 'http://localhost:5000/api/schedule';
const data = {
    startTime: '2020-01-01T00:00:00.000Z',
    emails: [
        {
            to: 'test_past@example.com',
            subject: 'Test Email - Past',
            body: 'This email was scheduled for the PAST (2020).'
        }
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
        console.log('Response:', result);
    } catch (error) {
        console.error('Error:', error);
    }
}

runTest();
