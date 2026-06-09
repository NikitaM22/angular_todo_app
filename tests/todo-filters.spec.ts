import { test, expect } from './fixtures/todo.fixture';

test.describe('TC-06–TC-07: Task filters', () => {
  test('TC-06: Active filter shows only incomplete tasks', async ({ todoPage }) => {
    const activeTitle = `Active filter ${Date.now()}`;
    const completedTitle = `Completed filter ${Date.now()}`;

    await todoPage.addTask(activeTitle);
    await todoPage.addTask(completedTitle);
    await todoPage.toggleTaskComplete(completedTitle);

    await todoPage.setFilter('active');
    await todoPage.expectFilterActive('active');

    const titles = await todoPage.getVisibleTaskTitles();
    expect(titles).toContain(activeTitle);
    expect(titles).not.toContain(completedTitle);
    for (const title of titles) {
      await todoPage.expectTaskCompleted(title, false);
    }
  });

  test('TC-07: Completed filter shows only completed tasks', async ({ todoPage }) => {
    const activeTitle = `Stay active ${Date.now()}`;
    const completedTitle = `Show completed ${Date.now()}`;

    await todoPage.addTask(activeTitle);
    await todoPage.addTask(completedTitle);
    await todoPage.toggleTaskComplete(completedTitle);

    await todoPage.setFilter('completed');
    await todoPage.expectFilterActive('completed');

    const titles = await todoPage.getVisibleTaskTitles();
    expect(titles).toContain(completedTitle);
    expect(titles).not.toContain(activeTitle);
    for (const title of titles) {
      await todoPage.expectTaskCompleted(title, true);
    }
  });
});
