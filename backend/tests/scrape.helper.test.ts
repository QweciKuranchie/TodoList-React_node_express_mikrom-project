import axios from "axios";
import { parseTodosFromHtml, scrapeTodos } from "../helpers/scrape.helper";

jest.mock("axios");

const mockedAxios = axios as jest.Mocked<typeof axios>;

describe("scrape.helper", () => {
  afterEach(() => {
    jest.clearAllMocks();
  });

  it("parses todo items from HTML", () => {
    const html = `
      <ul>
        <li class="todo-item">
          <h3 class="todo-name">Write report</h3>
          <p class="todo-description">Finish Q4 summary</p>
          <span class="todo-status">done</span>
        </li>
        <li class="todo-item">
          <h3 class="todo-name">Buy groceries</h3>
          <p class="todo-description">Milk and bread</p>
          <span class="todo-status">pending</span>
        </li>
      </ul>
    `;

    const todos = parseTodosFromHtml(html);

    expect(todos).toEqual([
      {
        name: "Write report",
        description: "Finish Q4 summary",
        done: true,
      },
      {
        name: "Buy groceries",
        description: "Milk and bread",
        done: false,
      },
    ]);
  });

  it("skips invalid todo items that miss required fields", () => {
    const html = `
      <ul>
        <li class="todo-item">
          <h3 class="todo-name">Valid Todo</h3>
          <p class="todo-description">This one should pass</p>
          <span class="todo-status">completed</span>
        </li>
        <li class="todo-item">
          <p class="todo-description">Missing name</p>
          <span class="todo-status">done</span>
        </li>
        <li class="todo-item">
          <h3 class="todo-name">Invalid status</h3>
          <p class="todo-description">Status is unknown</p>
          <span class="todo-status">unknown</span>
        </li>
      </ul>
    `;

    const todos = parseTodosFromHtml(html);

    expect(todos).toHaveLength(1);
    expect(todos[0]).toEqual({
      name: "Valid Todo",
      description: "This one should pass",
      done: true,
    });
  });

  it("fetches HTML and parses todos", async () => {
    mockedAxios.get.mockResolvedValue({
      data: `
        <ul>
          <li class="todo-item">
            <h3 class="todo-name">Review pull request</h3>
            <p class="todo-description">Check API response changes</p>
            <span class="todo-status">true</span>
          </li>
        </ul>
      `,
    } as never);

    const todos = await scrapeTodos("https://todo.example/list");

    expect(mockedAxios.get).toHaveBeenCalledWith("https://todo.example/list", {
      responseType: "text",
    });
    expect(todos).toEqual([
      {
        name: "Review pull request",
        description: "Check API response changes",
        done: true,
      },
    ]);
  });

  it("throws if response is not an HTML string", async () => {
    mockedAxios.get.mockResolvedValue({ data: { ok: true } } as never);

    await expect(scrapeTodos("https://todo.example/list")).rejects.toThrow(
      "Expected HTML string response"
    );
  });
});
