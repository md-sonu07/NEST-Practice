import { NotFoundException } from '@nestjs/common';
import { Test, type TestingModule } from '@nestjs/testing';
import { beforeEach, describe, expect, it } from 'vitest';
import { TaskPriority, TaskStatus } from './entities/task.entity.js';
import { TasksRepository } from './repositories/tasks.repository.js';
import { TasksService } from './tasks.service.js';

describe('TasksService', () => {
  let service: TasksService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [TasksService, TasksRepository],
    }).compile();

    service = module.get<TasksService>(TasksService);
  });

  it('should create and retrieve a task', () => {
    const created = service.create({
      title: 'Setup NestJS',
      description: 'Initialize industry-level structure',
    });

    expect(created.id).toBeDefined();
    expect(created.title).toBe('Setup NestJS');
    expect(created.status).toBe(TaskStatus.OPEN);

    const found = service.findOne(created.id);
    expect(found).toEqual(created);
  });

  it('should paginate and filter tasks', () => {
    service.create({ title: 'Task A', status: TaskStatus.OPEN });
    service.create({ title: 'Task B', status: TaskStatus.DONE });
    service.create({ title: 'Task C', status: TaskStatus.OPEN });

    const openTasks = service.findAll({
      status: TaskStatus.OPEN,
      page: 1,
      limit: 10,
    });

    expect(openTasks.items).toHaveLength(2);
    expect(openTasks.meta.total).toBe(2);
  });

  it('should update an existing task', () => {
    const created = service.create({ title: 'Initial title' });
    const updated = service.update(created.id, {
      title: 'Updated title',
      status: TaskStatus.IN_PROGRESS,
    });

    expect(updated.title).toBe('Updated title');
    expect(updated.status).toBe(TaskStatus.IN_PROGRESS);
  });

  it('should delete an existing task and throw NotFoundException afterwards', () => {
    const created = service.create({ title: 'Delete me' });
    const result = service.remove(created.id);

    expect(result).toEqual({ deleted: true, id: created.id });
    expect(() => service.findOne(created.id)).toThrow(NotFoundException);
  });

  it('should throw NotFoundException when updating or deleting a missing task', () => {
    const missingId = '00000000-0000-0000-0000-000000000000';
    expect(() => service.update(missingId, { title: 'Nope' })).toThrow(
      NotFoundException,
    );
    expect(() => service.remove(missingId)).toThrow(NotFoundException);
  });

  it('should default priority to MEDIUM, filter by priority, and allow clearing description', () => {
    const first = service.create({
      title: 'High priority task',
      description: 'Needs attention',
      priority: TaskPriority.HIGH,
    });
    const second = service.create({ title: 'Default priority task' });

    expect(first.priority).toBe(TaskPriority.HIGH);
    expect(second.priority).toBe(TaskPriority.MEDIUM);

    const highOnly = service.findAll({
      priority: TaskPriority.HIGH,
      page: 1,
      limit: 10,
    });
    expect(highOnly.items).toHaveLength(1);
    expect(highOnly.items[0].id).toBe(first.id);

    const cleared = service.update(first.id, { description: null });
    expect(cleared.description).toBeNull();
  });
});
