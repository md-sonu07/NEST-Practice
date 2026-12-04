import type {
  ApiErrorResponse,
  ApiResponse,
  CreateTaskPayload,
  PaginationMeta,
  Task,
  TaskQueryParams,
  UpdateTaskPayload,
} from '../types/task';

const API_BASE = '/api/v1/tasks';

async function request<T>(
  url: string,
  options?: RequestInit,
): Promise<ApiResponse<T>> {
  const response = await fetch(url, {
    headers: {
      'Content-Type': 'application/json',
      ...options?.headers,
    },
    ...options,
  });

  const body = (await response.json()) as ApiResponse<T> | ApiErrorResponse;

  if (!response.ok || !body.success) {
    const errBody = body as ApiErrorResponse;
    const message = Array.isArray(errBody.message)
      ? errBody.message.join(', ')
      : errBody.message || `Request failed with status ${response.status}`;
    throw new Error(message);
  }

  return body as ApiResponse<T>;
}

export async function listTasks(
  params: TaskQueryParams = {},
): Promise<{ items: Task[]; meta: PaginationMeta }> {
  const searchParams = new URLSearchParams();
  if (params.page) searchParams.set('page', String(params.page));
  if (params.limit) searchParams.set('limit', String(params.limit));
  if (params.status) searchParams.set('status', params.status);
  if (params.priority) searchParams.set('priority', params.priority);
  if (params.search?.trim()) searchParams.set('search', params.search.trim());

  const query = searchParams.toString();
  const res = await request<Task[]>(query ? `${API_BASE}?${query}` : API_BASE);

  return {
    items: res.data,
    meta: res.meta ?? {
      total: res.data.length,
      page: params.page ?? 1,
      limit: params.limit ?? 10,
      totalPages: 1,
    },
  };
}

export async function createTask(payload: CreateTaskPayload): Promise<Task> {
  const res = await request<Task>(API_BASE, {
    method: 'POST',
    body: JSON.stringify(payload),
  });
  return res.data;
}

export async function updateTask(
  id: string,
  payload: UpdateTaskPayload,
): Promise<Task> {
  const res = await request<Task>(`${API_BASE}/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(payload),
  });
  return res.data;
}

export async function deleteTask(
  id: string,
): Promise<{ deleted: true; id: string }> {
  const res = await request<{ deleted: true; id: string }>(
    `${API_BASE}/${id}`,
    {
      method: 'DELETE',
    },
  );
  return res.data;
}
