import { Injectable, Logger } from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import type { PaginationMeta } from '../../../common/interfaces/api-response.interface.js';
import type { CreateTaskDto } from '../dto/create-task.dto.js';
import type { QueryTasksDto } from '../dto/query-tasks.dto.js';
import type { UpdateTaskDto } from '../dto/update-task.dto.js';
import { Task, TaskPriority, TaskStatus } from '../entities/task.entity.js';

export interface PaginatedTasks {
  items: Task[];
  meta: PaginationMeta;
}

interface SerializedTask {
  id: string;
  title: string;
  description: string | null;
  status: TaskStatus;
  priority?: TaskPriority;
  createdAt: string;
  updatedAt: string;
}

@Injectable()
export class TasksRepository {
  private readonly logger = new Logger(TasksRepository.name);
  private readonly store = new Map<string, Task>();
  private readonly storagePath: string | null;

  constructor() {
    const isTest =
      process.env.NODE_ENV === 'test' || Boolean(process.env.VITEST);
    this.storagePath = isTest
      ? null
      : resolve(process.env.TASKS_DATA_FILE || 'data/tasks.json');
    this.loadFromDisk();
  }

  private loadFromDisk(): void {
    if (!this.storagePath || !existsSync(this.storagePath)) {
      return;
    }

    try {
      const raw = readFileSync(this.storagePath, 'utf-8');
      const parsed = JSON.parse(raw) as SerializedTask[];
      if (!Array.isArray(parsed)) {
        return;
      }

      for (const item of parsed) {
        this.store.set(item.id, {
          id: item.id,
          title: item.title,
          description: item.description ?? null,
          status: item.status ?? TaskStatus.OPEN,
          priority: item.priority ?? TaskPriority.MEDIUM,
          createdAt: new Date(item.createdAt),
          updatedAt: new Date(item.updatedAt),
        });
      }
    } catch (error) {
      this.logger.warn(
        `Failed to load tasks from ${this.storagePath}: ${error instanceof Error ? error.message : String(error)}`,
      );
    }
  }

  private saveToDisk(): void {
    if (!this.storagePath) {
      return;
    }

    try {
      mkdirSync(dirname(this.storagePath), { recursive: true });
      const data = Array.from(this.store.values());
      writeFileSync(this.storagePath, JSON.stringify(data, null, 2), 'utf-8');
    } catch (error) {
      this.logger.error(
        `Failed to save tasks to ${this.storagePath}: ${error instanceof Error ? error.message : String(error)}`,
      );
    }
  }

  create(dto: CreateTaskDto): Task {
    const now = new Date();
    const task: Task = {
      id: randomUUID(),
      title: dto.title,
      description: dto.description || null,
      status: dto.status ?? TaskStatus.OPEN,
      priority: dto.priority ?? TaskPriority.MEDIUM,
      createdAt: now,
      updatedAt: now,
    };

    this.store.set(task.id, task);
    this.saveToDisk();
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

    if (query.priority) {
      tasks = tasks.filter((task) => task.priority === query.priority);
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

    let nextDescription = existing.description;
    if (dto.description !== undefined) {
      nextDescription = dto.description ? dto.description : null;
    }

    const updated: Task = {
      id: existing.id,
      title: dto.title ?? existing.title,
      description: nextDescription,
      status: dto.status ?? existing.status,
      priority: dto.priority ?? existing.priority,
      createdAt: existing.createdAt,
      updatedAt: new Date(),
    };

    this.store.set(id, updated);
    this.saveToDisk();
    return updated;
  }

  delete(id: string): boolean {
    const removed = this.store.delete(id);
    if (removed) {
      this.saveToDisk();
    }
    return removed;
  }
}
