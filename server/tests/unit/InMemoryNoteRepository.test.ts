import { describe, it, expect, beforeEach } from 'vitest';
import { InMemoryNoteRepository } from '../../src/repositories/InMemoryNoteRepository';

describe('InMemoryNoteRepository', () => {
  let repository: InMemoryNoteRepository;

  beforeEach(() => {
    repository = new InMemoryNoteRepository();
  });

  it('should return an empty array when there are no notes', async () => {
    const notes = await repository.findAll();

    expect(notes).toEqual([]);
  });

  it('should create a new note', async () => {
    const input = {
      title: 'Test Note',
      body: 'This is a test note',
    };

    const note = await repository.create(input);

    expect(note.id).toBeDefined();
    expect(note.title).toBe(input.title);
    expect(note.body).toBe(input.body);
    expect(note.createdAt).toBeDefined();
    expect(note.updatedAt).toBeDefined();
  });

  it('should find a note by its ID', async () => {
    const created = await repository.create({
      title: 'Test Note',
      body: 'Test body',
    });

    const found = await repository.findById(created.id);

    expect(found).toEqual(created);
  });

  it('should return undefined for a non-existing note', async () => {
    const note = await repository.findById('unknown-id');

    expect(note).toBeUndefined();
  });

  it('should update an existing note', async () => {
    const created = await repository.create({
      title: 'Old Title',
      body: 'Old Body',
    });

    const updated = await repository.update(created.id, {
      title: 'New Title',
      body: 'New Body',
    });

    expect(updated).toBeDefined();
    expect(updated?.title).toBe('New Title');
    expect(updated?.body).toBe('New Body');
    expect(updated?.id).toBe(created.id);
    expect(updated?.createdAt).toBe(created.createdAt);
  });

  it('should return undefined when updating a non-existing note', async () => {
    const updated = await repository.update('unknown-id', {
      title: 'New Title',
      body: 'New Body',
    });

    expect(updated).toBeUndefined();
  });

  it('should delete an existing note', async () => {
    const created = await repository.create({
      title: 'Delete Note',
      body: 'This note will be deleted',
    });

    const result = await repository.delete(created.id);

    expect(result).toBe(true);
    expect(await repository.findById(created.id)).toBeUndefined();
  });

  it('should return false when deleting a non-existing note', async () => {
    const result = await repository.delete('unknown-id');

    expect(result).toBe(false);
  });
});
