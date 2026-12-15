const bcrypt = require('bcrypt');
const usersRepo = require('../users/users.repository.js');
const usersService = require('../users/users.service.js');

async function authenticate(input) {
    const { email, password } = input ?? {};

    if (typeof email !== 'string' || email.trim() === '' ||
        typeof password !== 'string' || password === '' ||
        Buffer.byteLength(password, 'utf8') > 72) {
        throw Object.assign(new Error('Enter your email and password.'), { code: 'INVALID_INPUT' });
    }

    const address = email.trim().toLowerCase();
    const credentials = await usersRepo.findCredentialsByEmail(address); // Retrieves the user_id and password_hash for the account

    // bcrypt checks the password
    if (!credentials?.password_hash ||
        !(await bcrypt.compare(password, credentials.password_hash))) {
        throw Object.assign(new Error('Incorrect email or password.'), { code: 'INVALID_CREDENTIALS' });
    }

    // Loads the profile
    const user = await usersService.findUserById(credentials.user_id);
    if (!user) {
        throw Object.assign(new Error('Incorrect email or password.'), { code: 'INVALID_CREDENTIALS' });
    }

    return user;
}

module.exports = { authenticate };
