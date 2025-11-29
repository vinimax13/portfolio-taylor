import { hashPassword, verifyPassword } from './auth'
import bcrypt from 'bcryptjs'

// Mock bcrypt to avoid actual hashing during tests (speed up)
jest.mock('bcryptjs', () => ({
    hash: jest.fn().mockResolvedValue('hashed_password'),
    compare: jest.fn().mockImplementation((pass, hash) => pass === 'password' && hash === 'hashed_password'),
}))

describe('Auth Utilities', () => {
    describe('hashPassword', () => {
        it('should hash the password', async () => {
            const password = 'password'
            const hash = await hashPassword(password)

            expect(bcrypt.hash).toHaveBeenCalledWith(password, 12)
            expect(hash).toBe('hashed_password')
        })
    })

    describe('verifyPassword', () => {
        it('should return true for valid password', async () => {
            const result = await verifyPassword('password', 'hashed_password')
            expect(result).toBe(true)
        })

        it('should return false for invalid password', async () => {
            const result = await verifyPassword('wrong', 'hashed_password')
            expect(result).toBe(false)
        })
    })
})
