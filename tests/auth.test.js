// Example test file structure
const request = require('supertest');
const app = require('../server');

describe('Authentication Endpoints', () => {
  describe('POST /api/auth/signup', () => {
    it('should register a new user', async () => {
      const res = await request(app)
        .post('/api/auth/signup')
        .send({
          name: 'John Doe',
          email: 'john@example.com',
          password: 'password123',
          role: 'attendee',
        });

      expect(res.status).toEqual(201);
      expect(res.body.success).toEqual(true);
      expect(res.body.data).toHaveProperty('token');
    });

    it('should not register user with duplicate email', async () => {
      await request(app)
        .post('/api/auth/signup')
        .send({
          name: 'Jane Doe',
          email: 'jane@example.com',
          password: 'password123',
          role: 'attendee',
        });

      const res = await request(app)
        .post('/api/auth/signup')
        .send({
          name: 'Jane Another',
          email: 'jane@example.com',
          password: 'password123',
          role: 'attendee',
        });

      expect(res.status).toEqual(400);
      expect(res.body.success).toEqual(false);
    });
  });

  describe('POST /api/auth/login', () => {
    it('should login user with correct credentials', async () => {
      await request(app)
        .post('/api/auth/signup')
        .send({
          name: 'Test User',
          email: 'test@example.com',
          password: 'password123',
          role: 'attendee',
        });

      const res = await request(app)
        .post('/api/auth/login')
        .send({
          email: 'test@example.com',
          password: 'password123',
        });

      expect(res.status).toEqual(200);
      expect(res.body.success).toEqual(true);
      expect(res.body.data).toHaveProperty('token');
    });

    it('should not login with incorrect password', async () => {
      const res = await request(app)
        .post('/api/auth/login')
        .send({
          email: 'test@example.com',
          password: 'wrongpassword',
        });

      expect(res.status).toEqual(401);
    });
  });
});
