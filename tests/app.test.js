const request = require('supertest');
const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');

jest.setTimeout(60000);

let app;
let mongoServer;

beforeAll(async () => {
  process.env.JWT_SECRET = 'test_secret';
  mongoServer = await MongoMemoryServer.create();
  process.env.MONGODB_URI = mongoServer.getUri();
  const connectDB = require('../config/db');
  await connectDB(process.env.MONGODB_URI);
  app = require('../app');
});

afterAll(async () => {
  await mongoose.connection.dropDatabase();
  await mongoose.connection.close();
  await mongoServer.stop();
});

describe('Auth + Post ownership flow', () => {
  test('user can signup and view protected feed', async () => {
    const agent = request.agent(app);

    const signup = await agent
      .post('/signup')
      .send({ username: 'alice', email: 'alice@example.com', password: 'secret12' });

    expect([201, 302]).toContain(signup.statusCode);

    const feed = await agent.get('/feed');
    expect(feed.statusCode).toBe(200);
  });

  test('different user cannot edit someone else post', async () => {
    const agentA = request.agent(app);
    const agentB = request.agent(app);
    const Post = require('../models/Post');

    await agentA.post('/signup').send({ username: 'owner', email: 'owner@example.com', password: 'secret12' });
    await agentB.post('/signup').send({ username: 'other', email: 'other@example.com', password: 'secret12' });

    await agentA.post('/posts').field('caption', 'hello').attach('image', Buffer.from('fakeimg'), 'a.jpg');
    const post = await Post.findOne({ caption: 'hello' });

    const editAttempt = await agentB.put(`/posts/${post._id}`).send({ caption: 'hacked' });
    expect(editAttempt.statusCode).toBe(403);
  });
});
