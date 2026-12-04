import { Module } from '@nestjs/common';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import { TasksModule } from './entities/tasks/tasks.module.js';
import { UsersModule } from './entities/users/users.module.js';

@Module({
  imports: [TasksModule, UsersModule],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
