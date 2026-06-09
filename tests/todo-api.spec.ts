import { test, expect } from './fixtures/todo.fixture';

test.describe('TC-09–TC-10: JSONPlaceholder API specifics', () => {
  test('TC-09: created tasks are lost after page reload', async ({ todoPage, page }) => {
    const title = `Reload test ${Date.now()}`;
    await todoPage.addTask(title);
    await todoPage.expectTaskVisible(title);

    await todoPage.reloadAndWaitForTasks();

    await todoPage.expectTaskNotVisible(title);
  });

  test('TC-10: POST returns server-generated ID and task appears in UI', async ({ todoPage, page }) => {
    const title = `Server ID ${Date.now()}`;

    const [response] = await Promise.all([
      page.waitForResponse(
        (resp) =>
          resp.url().includes('jsonplaceholder.typicode.com/todos') &&
          resp.request().method() === 'POST'
      ),
      todoPage.addTask(title),
    ]);

    const body = await response.json();
    expect(body.id).toBeDefined();
    expect(typeof body.id).toBe('number');
    expect(body.title).toBe(title);

    await todoPage.expectTaskVisible(title);
  });
});
