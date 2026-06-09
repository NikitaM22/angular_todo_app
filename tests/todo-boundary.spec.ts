import { test, expect } from './fixtures/todo.fixture';

test.describe('TC-11: Boundary scenarios', () => {
  test('TC-11: single-character title is accepted', async ({ todoPage, page }) => {
    const title = 'A';

    const [response] = await Promise.all([
      page.waitForResponse(
        (resp) =>
          resp.url().includes('jsonplaceholder.typicode.com/todos') &&
          resp.request().method() === 'POST'
      ),
      todoPage.addTask(title),
    ]);

    const body = await response.json();
    expect(body.title).toBe(title);

    await todoPage.expectTaskVisible(title, true);
    await expect(todoPage.taskByTitle(title, true).locator('.task-title')).toHaveText(title);
  });
});
