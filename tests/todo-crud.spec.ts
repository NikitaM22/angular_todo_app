import { test, expect } from './fixtures/todo.fixture';

test.describe('TC-01–TC-05: CRUD operations', () => {
  test('TC-01: tasks are loaded from API on page open', async ({ todoPage }) => {
    await expect(todoPage.heading).toBeVisible();
    await expect(todoPage.taskItems.first()).toBeVisible();
    const count = await todoPage.taskItems.count();
    expect(count).toBeGreaterThan(0);
    expect(count).toBeLessThanOrEqual(10);
  });

  test('TC-02: add a new task with valid title', async ({ todoPage }) => {
    const title = `New task ${Date.now()}`;
    await todoPage.addTask(title);
    await todoPage.expectTaskVisible(title);
    await todoPage.expectTaskCompleted(title, false);
    const titles = await todoPage.getVisibleTaskTitles();
    expect(titles[0]?.trim()).toBe(title);
  });

  test('TC-03: mark task as completed', async ({ todoPage }) => {
    const title = `Complete me ${Date.now()}`;
    await todoPage.addTask(title);
    await todoPage.toggleTaskComplete(title);
    await todoPage.expectTaskCompleted(title, true);
  });

  test('TC-04: edit existing task title', async ({ todoPage }) => {
    const preloadedTask = todoPage.taskItems.nth(1);
    const original = (await preloadedTask.locator('.task-title').textContent())!.trim();
    const updated = `Updated ${Date.now()}`;

    await todoPage.editTask(original, updated);
    await todoPage.expectTaskNotVisible(original);
    await todoPage.expectTaskVisible(updated);
  });

  test('TC-05: delete task', async ({ todoPage }) => {
    const title = `Delete me ${Date.now()}`;
    await todoPage.addTask(title);
    await todoPage.deleteTask(title);
    await todoPage.expectTaskNotVisible(title);
  });
});
