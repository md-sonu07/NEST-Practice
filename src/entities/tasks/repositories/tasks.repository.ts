import { Injectable } from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import type { PaginationMeta } from '../../../common/interfaces/api-response.interface.js';
import type { CreateTaskDto } from '../dto/create-task.dto.js';
import type { QueryTasksDto } from '../dto/query-tasks.dto.js';
import type { UpdateTaskDto } from '../dto/update-task.dto.js';
import { Task, TaskStatus } from '../entities/task.entity.js';

export interface PaginatedTasks {
  items: Task[];
  meta: PaginationMeta;
}

@Injectable()
export class TasksRepository {
  private readonly store = new Map<string, Task>();

  create(dto: CreateTaskDto): Task {
    const now = new Date();
    const task: Task = {
      id: randomUUID(),
      title: dto.title,
      description: dto.description ?? null,
      status: dto.status ?? TaskStatus.OPEN,
      createdAt: now,
      updatedAt: now,
    };

    this.store.set(task.id, task);
    return task;
  }

  findAll(query: QueryTasksDto): PaginatedTasks {
    const page = query.page ?? 1;
    const limit = query.limit ?? 10;
    const searchLower = query.search?.trim().toLowerCase();

    let tasks = Array.from(this.store.values());

    if (query.status) {
      tasks = tasks.filter((task) => task.status === query.status);
    }

    if (searchLower) {
      tasks = tasks.filter(
        (task) =>
          task.title.toLowerCase().includes(searchLower) ||
          (task.description?.toLowerCase().includes(searchLower) ?? false),
      );
    }

    tasks.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());

    const total = tasks.length;
    const totalPages = Math.max(1, Math.ceil(total / limit));
    const start = (page - 1) * limit;
    const items = tasks.slice(start, start + limit);

    return {
      items,
      meta: {
        total,
        page,
        limit,
        totalPages,
      },
    };
  }

  findById(id: string): Task | undefined {
    return this.store.get(id);
  }

  update(id: string, dto: UpdateTaskDto): Task | undefined {
    const existing = this.store.get(id);
    if (!existing) {
      return undefined;
    }

    const updated: Task = {
      id: existing.id,
      title: dto.title ?? existing.title,
      description:
        dto.description !== undefined ? dto.description : existing.description,
      status: dto.status ?? existing.status,
      createdAt: existing.createdAt,
      updatedAt: new Date(),
    };

    this.store.set(id, updated);
    return updated;
  }

  delete(id: string): boolean {
    return this.store.delete(id);
  }
}
