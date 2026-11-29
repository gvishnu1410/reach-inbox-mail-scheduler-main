const url = 'http://localhost:5000/api/schedule';
const data = {
    startTime: new Date().toISOString(),
    emails: [
        { to: 'cherizz007+1@gmail.com', subject: 'Rate Test 1', body: 'Email 1' },
        { to: 'cherizz007+2@gmail.com', subject: 'Rate Test 2', body: 'Email 2' },
        { to: 'cherizz007+3@gmail.com', subject: 'Rate Test 3', body: 'Email 3' },
        { to: 'cherizz007+4@gmail.com', subject: 'Rate Test 4', body: 'Email 4' },
        { to: 'cherizz007+5@gmail.com', subject: 'Rate Test 5', body: 'Email 5' },
        { to: 'cherizz007+6@gmail.com', subject: 'Rate Test 6', body: 'Email 6' },
        { to: 'cherizz007+7@gmail.com', subject: 'Rate Test 7', body: 'Email 7' },
        { to: 'cherizz007+8@gmail.com', subject: 'Rate Test 8', body: 'Email 8' }
    ]
};

async function runTest() {
    console.log('Scheduling 8 emails with an hourly limit of 5...');
    try {
        const response = await fetch(url, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data)
        });
        const result = await response.json();
        console.log('API Response:', JSON.stringify(result, null, 2));
    } catch (error) {
        console.error('Error:', error);
    }
}

runTest();
