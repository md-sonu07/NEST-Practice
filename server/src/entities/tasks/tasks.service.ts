import { Injectable, NotFoundException } from '@nestjs/common';
import type { CreateTaskDto } from './dto/create-task.dto.js';
import type { QueryTasksDto } from './dto/query-tasks.dto.js';
import type { UpdateTaskDto } from './dto/update-task.dto.js';
import type { Task } from './entities/task.entity.js';
import {
  TasksRepository,
  type PaginatedTasks,
} from './repositories/tasks.repository.js';

@Injectable()
export class TasksService {
  constructor(private readonly tasksRepository: TasksRepository) {}

  create(createTaskDto: CreateTaskDto): Task {
    return this.tasksRepository.create(createTaskDto);
  }

  findAll(query: QueryTasksDto): PaginatedTasks {
    return this.tasksRepository.findAll(query);
  }

  findOne(id: string): Task {
    const task = this.tasksRepository.findById(id);
    if (!task) {
      throw new NotFoundException(`Task with ID "${id}" not found`);
    }
    return task;
  }

  update(id: string, updateTaskDto: UpdateTaskDto): Task {
    const updated = this.tasksRepository.update(id, updateTaskDto);
    if (!updated) {
      throw new NotFoundException(`Task with ID "${id}" not found`);
    }
    return updated;
  }

  remove(id: string): { deleted: true; id: string } {
    const deleted = this.tasksRepository.delete(id);
    if (!deleted) {
      throw new NotFoundException(`Task with ID "${id}" not found`);
    }
    return { deleted: true, id };
  }
}
