import { test, expect } from './fixtures/todo.fixture';

test.describe('TC-08: Negative scenarios', () => {
  test('TC-08: empty or whitespace-only title is not added', async ({ todoPage }) => {
    const initialCount = await todoPage.taskItems.count();

    await todoPage.newTaskInput.fill('');
    await todoPage.addButton.click();
    await expect(todoPage.taskItems).toHaveCount(initialCount);

    await todoPage.newTaskInput.fill('   ');
    await todoPage.addButton.click();
    await expect(todoPage.taskItems).toHaveCount(initialCount);
  });
});
