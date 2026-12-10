const passwordForm = document.getElementById('password-form');

passwordForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const passwordInput = document.getElementById('password').value.trim();

    if (passwordInput === 'thehackstrikesback') {
        window.location.href = 'call.html';
        alert('Welcome to BillionCall!');
    } else {
        alert('Incorrect password. Try again!');
    }
});