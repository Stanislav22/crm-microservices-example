import { TaskEntity } from '../entities/task.entity';

export interface TaskHierarchyNode {
  task: TaskEntity;
  children: TaskHierarchyNode[];
  level: number;
}