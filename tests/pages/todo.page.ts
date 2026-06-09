import { type Locator, type Page, expect } from '@playwright/test';

export type FilterType = 'all' | 'active' | 'completed';

export class TodoPage {
  readonly page: Page;
  readonly heading: Locator;
  readonly newTaskInput: Locator;
  readonly addButton: Locator;
  readonly filterAll: Locator;
  readonly filterActive: Locator;
  readonly filterCompleted: Locator;
  readonly taskItems: Locator;

  constructor(page: Page) {
    this.page = page;
    this.heading = page.getByRole('heading', { name: 'Todo List' });
    this.newTaskInput = page.getByPlaceholder('What needs to be done?');
    this.addButton = page.getByRole('button', { name: 'Add' });
    this.filterAll = page.getByRole('button', { name: 'All' });
    this.filterActive = page.getByRole('button', { name: 'Active' });
    this.filterCompleted = page.getByRole('button', { name: 'Completed' });
    this.taskItems = page.locator('.task-item');
  }

  async goto(): Promise<void> {
    await this.page.goto('/');
    await this.waitForTasksLoaded();
  }

  private isTasksGetResponse(url: string, method: string, ok: boolean): boolean {
    return url.includes('jsonplaceholder.typicode.com/todos') && method === 'GET' && ok;
  }

  async waitForTasksLoaded(): Promise<void> {
    await this.page.waitForResponse((response) =>
      this.isTasksGetResponse(response.url(), response.request().method(), response.ok())
    );
  }

  async reloadAndWaitForTasks(): Promise<void> {
    const tasksLoaded = this.page
      .waitForResponse((response) =>
        this.isTasksGetResponse(response.url(), response.request().method(), response.ok())
      )
      .catch(() => null);

    await this.page.reload({ waitUntil: 'domcontentloaded' });
    await tasksLoaded;
    await expect(this.heading).toBeVisible();
    await expect(this.taskItems.first()).toBeVisible();
  }

  async waitForPostTask(): Promise<void> {
    await this.page.waitForResponse(
      (response) =>
        response.url().includes('jsonplaceholder.typicode.com/todos') &&
        response.request().method() === 'POST'
    );
  }

  async waitForPutTask(): Promise<void> {
    await this.page.waitForResponse(
      (response) =>
        response.url().includes('jsonplaceholder.typicode.com/todos') &&
        response.request().method() === 'PUT'
    );
  }

  async waitForDeleteTask(): Promise<void> {
    await this.page.waitForResponse(
      (response) =>
        response.url().includes('jsonplaceholder.typicode.com/todos') &&
        response.request().method() === 'DELETE'
    );
  }

  private taskAtIndex(index: number): Locator {
    return this.taskItems.nth(index);
  }

  private async findTaskIndexByTitle(title: string, exact = true): Promise<number> {
    const titles = await this.taskItems.locator('.task-title').allTextContents();
    const index = titles.findIndex((t) => {
      const normalized = t.trim();
      return exact ? normalized === title : normalized.includes(title);
    });
    if (index === -1) {
      throw new Error(`Task not found: "${title}"`);
    }
    return index;
  }

  taskByTitle(title: string, exact = false): Locator {
    const titleLocator = exact
      ? this.page.locator('.task-title').filter({
          hasText: new RegExp(`^\\s*${title.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\s*$`),
        })
      : this.page.locator('.task-title', { hasText: title });

    return this.taskItems.filter({ has: titleLocator });
  }

  async addTask(title: string): Promise<void> {
    await this.newTaskInput.fill(title);
    const postPromise = this.waitForPostTask();
    await this.addButton.click();
    await postPromise;
  }

  async setFilter(filter: FilterType): Promise<void> {
    const button = { all: this.filterAll, active: this.filterActive, completed: this.filterCompleted }[filter];
    await button.click();
  }

  async expectFilterActive(filter: FilterType): Promise<void> {
    const button = { all: this.filterAll, active: this.filterActive, completed: this.filterCompleted }[filter];
    await expect(button).toHaveClass(/active/);
  }

  async toggleTaskComplete(title: string): Promise<void> {
    const task = this.taskByTitle(title);
    const putPromise = this.waitForPutTask();
    await task.locator('.task-checkbox').click();
    await putPromise;
  }

  async startEditing(title: string, exact = false): Promise<Locator> {
    const index = await this.findTaskIndexByTitle(title, exact);
    const task = this.taskAtIndex(index);
    await task.getByRole('button', { name: 'Edit' }).click();
    await task.locator('.edit-input').waitFor({ state: 'visible' });
    return task;
  }

  async expectSingleEditMode(): Promise<void> {
    await expect(this.page.locator('.edit-input')).toHaveCount(1);
    await expect(this.page.locator('.task-edit')).toHaveCount(1);
    await expect(this.page.getByRole('button', { name: 'Save' })).toHaveCount(1);

    const totalTasks = await this.taskItems.count();
    await expect(this.page.locator('.edit-button')).toHaveCount(totalTasks - 1);
  }

  async expectEditModeClosed(): Promise<void> {
    await expect(this.page.locator('.edit-input')).toHaveCount(0);
    await expect(this.page.getByRole('button', { name: 'Save' })).toHaveCount(0);
  }

  async saveTaskEdit(task: Locator, newTitle: string) {
    await task.locator('.edit-input').evaluate((el: HTMLInputElement, value: string) => {
      el.value = value;
    }, newTitle);

    const [response] = await Promise.all([
      this.page.waitForResponse(
        (resp) =>
          resp.url().includes('jsonplaceholder.typicode.com/todos') &&
          resp.request().method() === 'PUT'
      ),
      task.getByRole('button', { name: 'Save' }).click(),
    ]);

    return response;
  }

  async expectExactTaskTitlesVisible(titles: string[]): Promise<void> {
    for (const title of titles) {
      await this.expectTaskVisible(title, true);
    }
  }

  async editTask(oldTitle: string, newTitle: string): Promise<void> {
    const index = await this.findTaskIndexByTitle(oldTitle);
    const task = this.taskAtIndex(index);
    await task.getByRole('button', { name: 'Edit' }).click();
    const editInput = task.locator('.edit-input');
    await editInput.waitFor({ state: 'visible' });
    const putPromise = this.waitForPutTask();
    await editInput.evaluate((el: HTMLInputElement, value: string) => {
      el.value = value;
    }, newTitle);
    await task.getByRole('button', { name: 'Save' }).click();
    await putPromise;
  }

  async deleteTask(title: string): Promise<void> {
    const task = this.taskByTitle(title);
    const deletePromise = this.waitForDeleteTask();
    await task.getByRole('button', { name: 'Delete' }).click();
    await deletePromise;
  }

  async getVisibleTaskTitles(): Promise<string[]> {
    const titles = await this.taskItems.locator('.task-title').allTextContents();
    return titles.map((title) => title.trim());
  }

  async expectTaskVisible(title: string, exact = false): Promise<void> {
    const task = this.taskByTitle(title, exact);
    await expect(task).toBeVisible();
    if (exact) {
      await expect(task).toHaveCount(1);
    }
  }

  async expectTaskNotVisible(title: string, exact = false): Promise<void> {
    await expect(this.taskByTitle(title, exact)).toHaveCount(0);
  }

  async expectTaskCompleted(title: string, completed: boolean): Promise<void> {
    const titleLocator = this.taskByTitle(title).locator('.task-title');
    if (completed) {
      await expect(titleLocator).toHaveClass(/completed/);
    } else {
      await expect(titleLocator).not.toHaveClass(/completed/);
    }
  }
}
