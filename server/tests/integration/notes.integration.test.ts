import { beforeEach, describe, expect, it } from 'vitest';
import request from 'supertest';
import { createApp } from '../../src/app';
import { InMemoryNoteRepository } from '../../src/repositories/InMemoryNoteRepository';

describe('Notes API Integration Tests', () => {
  let app: ReturnType<typeof createApp>;

  beforeEach(() => {
    const repository = new InMemoryNoteRepository();
    app = createApp(repository);
  });

  it('should return an empty list of notes', async () => {
    const response = await request(app).get('/api/notes');

    expect(response.status).toBe(200);
    expect(response.body).toEqual([]);
  });

  it('should create a new note', async () => {
    const response = await request(app).post('/api/notes').send({
      title: 'Integration Test',
      body: 'Testing note creation',
    });

    expect(response.status).toBe(201);
    expect(response.body.title).toBe('Integration Test');
    expect(response.body.body).toBe('Testing note creation');
    expect(response.body.id).toBeDefined();
  });

  it('should return all created notes', async () => {
    await request(app).post('/api/notes').send({
      title: 'First Note',
      body: 'First body',
    });

    const response = await request(app).get('/api/notes');

    expect(response.status).toBe(200);
    expect(response.body).toHaveLength(1);
    expect(response.body[0].title).toBe('First Note');
  });

  it('should update an existing note', async () => {
    const created = await request(app).post('/api/notes').send({
      title: 'Old Title',
      body: 'Old Body',
    });

    const response = await request(app)
      .put(`/api/notes/${created.body.id}`)
      .send({
        title: 'Updated Title',
        body: 'Updated Body',
      });

    expect(response.status).toBe(200);
    expect(response.body.title).toBe('Updated Title');
    expect(response.body.body).toBe('Updated Body');
  });

  it('should return 404 when updating a non-existing note', async () => {
    const response = await request(app).put('/api/notes/unknown-id').send({
      title: 'Updated Title',
      body: 'Updated Body',
    });

    expect(response.status).toBe(404);
  });

  it('should delete an existing note', async () => {
    const created = await request(app).post('/api/notes').send({
      title: 'Delete Note',
      body: 'This note will be deleted',
    });

    const response = await request(app).delete(`/api/notes/${created.body.id}`);

    expect(response.status).toBe(204);

    const notes = await request(app).get('/api/notes');

    expect(notes.body).toHaveLength(0);
  });

  it('should return 404 when deleting a non-existing note', async () => {
    const response = await request(app).delete('/api/notes/unknown-id');

    expect(response.status).toBe(404);
  });

  it('should reject invalid note input', async () => {
    const response = await request(app).post('/api/notes').send({});

    expect(response.status).toBe(400);
    expect(response.body.errors).toBeDefined();
  });
});
