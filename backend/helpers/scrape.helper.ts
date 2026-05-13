import axios from "axios";

export type ScrapedTodo = {
  name: string;
  description: string;
  done: boolean;
};

const TODO_ITEM_REGEX =
  /<li\b[^>]*class=["'][^"']*\btodo-item\b[^"']*["'][^>]*>([\s\S]*?)<\/li>/gi;

const decodeHtmlEntities = (value: string): string => {
  return value
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">");
};

const stripTags = (value: string): string => value.replace(/<[^>]*>/g, "");

const extractGroup = (value: string, pattern: RegExp): string | null => {
  const match = value.match(pattern);
  if (!match || typeof match[1] !== "string") {
    return null;
  }
  return match[1].trim();
};

const parseDone = (value: string | null): boolean | null => {
  if (!value) {
    return null;
  }
  const normalized = value.trim().toLowerCase();
  if (["done", "completed", "true", "1"].includes(normalized)) {
    return true;
  }
  if (["pending", "open", "false", "0"].includes(normalized)) {
    return false;
  }
  return null;
};

export const parseTodosFromHtml = (
  html: string,
): ScrapedTodo[] => {
  const todos: ScrapedTodo[] = [];

  for (const match of html.matchAll(TODO_ITEM_REGEX)) {
    const itemHtml = match[1];
    if (!itemHtml) {
      continue;
    }

    const nameMatch =
      extractGroup(
        itemHtml,
        /<h3\b[^>]*class=["'][^"']*\btodo-name\b[^"']*["'][^>]*>([\s\S]*?)<\/h3>/i
      ) ??
      extractGroup(
        itemHtml,
        /<h3\b[^>]*class=["'][^"']*\btodo-title\b[^"']*["'][^>]*>([\s\S]*?)<\/h3>/i
      );
    const name = nameMatch
      ? decodeHtmlEntities(stripTags(nameMatch).trim())
      : null;
    const descriptionMatch = extractGroup(
      itemHtml,
      /<p\b[^>]*class=["'][^"']*\btodo-description\b[^"']*["'][^>]*>([\s\S]*?)<\/p>/i
    );
    const description = descriptionMatch
      ? decodeHtmlEntities(stripTags(descriptionMatch).trim())
      : "";
    const done = parseDone(
      extractGroup(
        itemHtml,
        /<span\b[^>]*class=["'][^"']*\btodo-status\b[^"']*["'][^>]*>([\s\S]*?)<\/span>/i
      )
    );

    if (!name || done === null) {
      continue;
    }

    todos.push({
      name,
      description,
      done,
    });
  }

  return todos;
};

export const scrapeTodos = async (url: string): Promise<ScrapedTodo[]> => {
  const response = await axios.get(url, { responseType: "text" });
  if (typeof response.data !== "string") {
    throw new Error("Expected HTML string response");
  }

  return parseTodosFromHtml(response.data);
};
