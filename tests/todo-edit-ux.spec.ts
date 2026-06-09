import { test, expect } from './fixtures/todo.fixture';

test.describe('TC-12: Edit mode UX', () => {
  test('TC-12: only the selected newly added task enters edit mode; save closes edit UI', async ({
    todoPage,
    page,
  }) => {
    const title = `Tx${(Date.now() % 100).toString().padStart(2, '0')}`;
    const updated = `Up${(Date.now() % 100).toString().padStart(2, '0')}`;

    await todoPage.addTask(title);
    const task = await todoPage.startEditing(title, true);

    await todoPage.expectSingleEditMode();
    await expect(task.getByRole('button', { name: 'Edit' })).toHaveCount(0);
    await expect(task.getByRole('button', { name: 'Save' })).toBeVisible();
    await expect(task.locator('.edit-input')).toHaveValue(title.trim());

    await task.locator('.edit-input').evaluate((el: HTMLInputElement, value: string) => {
      el.value = value;
    }, updated);

    const putResponse = await Promise.all([
      page.waitForResponse(
        (resp) =>
          resp.url().includes('jsonplaceholder.typicode.com/todos') &&
          resp.request().method() === 'PUT'
      ),
      task.getByRole('button', { name: 'Save' }).click(),
    ]).then(([response]) => response);

    await todoPage.expectEditModeClosed();

    // JSONPlaceholder не сохраняет POST-записи — PUT для новой задачи возвращает 500 (см. BUG-007)
    expect(putResponse.status()).toBe(500);
    await expect(task.locator('.task-title')).toHaveText(title.trim());
  });

  test('TC-13: edit one of several new tasks without affecting others in edit mode', async ({
    todoPage,
    page,
  }) => {
    const suffix = (Date.now() % 100).toString().padStart(2, '0');
    const first = `T1${suffix}`;
    const second = `T2${suffix}`;
    const third = `T3${suffix}`;
    const updatedSecond = `U2${suffix}`;

    for (const title of [first, second, third]) {
      await todoPage.addTask(title);
    }

    await todoPage.expectExactTaskTitlesVisible([third, second, first]);

    const taskToEdit = await todoPage.startEditing(second, true);

    await todoPage.expectSingleEditMode();
    await expect(taskToEdit.getByRole('button', { name: 'Edit' })).toHaveCount(0);
    await expect(todoPage.taskByTitle(first, true).locator('.task-title')).toBeVisible();
    await expect(todoPage.taskByTitle(third, true).locator('.task-title')).toBeVisible();
    await expect(todoPage.taskByTitle(first, true).getByRole('button', { name: 'Edit' })).toBeVisible();
    await expect(todoPage.taskByTitle(third, true).getByRole('button', { name: 'Edit' })).toBeVisible();

    const putResponse = await todoPage.saveTaskEdit(taskToEdit, updatedSecond);

    await todoPage.expectEditModeClosed();

    expect(putResponse.status()).toBe(500);
    await expect(taskToEdit.locator('.task-title')).toHaveText(second);
    await todoPage.expectTaskNotVisible(updatedSecond, true);
    await todoPage.expectExactTaskTitlesVisible([third, second, first]);
  });
});
