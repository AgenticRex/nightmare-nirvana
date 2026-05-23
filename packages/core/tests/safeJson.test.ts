import { describe, it, expect } from "vitest";
import {
  safeParseJson,
  stripCodeFences,
  extractFirstJsonObject,
} from "../src/util/safeJson.js";

describe("stripCodeFences", () => {
  it("strips triple backtick json fences", () => {
    const input = "```json\n{\"key\":\"value\"}\n```";
    expect(stripCodeFences(input)).toBe('{"key":"value"}');
  });

  it("strips plain triple backtick fences", () => {
    const input = "```\n{\"key\":\"value\"}\n```";
    expect(stripCodeFences(input)).toBe('{"key":"value"}');
  });

  it("leaves plain JSON untouched", () => {
    const input = '{"key":"value"}';
    expect(stripCodeFences(input)).toBe('{"key":"value"}');
  });
});

describe("extractFirstJsonObject", () => {
  it("extracts JSON from prose", () => {
    const input = 'Here is the result: {"foo":"bar"} and some trailing text.';
    expect(extractFirstJsonObject(input)).toBe('{"foo":"bar"}');
  });

  it("handles nested objects", () => {
    const input = '{"a":{"b":1}}';
    expect(extractFirstJsonObject(input)).toBe('{"a":{"b":1}}');
  });

  it("handles closing braces inside strings", () => {
    const input = '{"message":"value with } brace","count":1}';
    const result = extractFirstJsonObject(input);
    expect(result).toBe('{"message":"value with } brace","count":1}');
  });

  it("returns null when no object present", () => {
    expect(extractFirstJsonObject("no json here")).toBeNull();
  });
});

describe("safeParseJson", () => {
  it("parses clean JSON", () => {
    const result = safeParseJson<{ x: number }>('{"x":42}');
    expect(result.ok).toBe(true);
    expect(result.data).toEqual({ x: 42 });
  });

  it("strips fences and parses", () => {
    const result = safeParseJson('```json\n{"x":1}\n```');
    expect(result.ok).toBe(true);
    expect((result.data as { x: number }).x).toBe(1);
  });

  it("extracts JSON from text with prose preface", () => {
    const result = safeParseJson('Here is my response: {"verdict":"accept"} thanks');
    expect(result.ok).toBe(true);
    expect((result.data as { verdict: string }).verdict).toBe("accept");
  });

  it("returns ok:false for completely malformed input without throwing", () => {
    const result = safeParseJson("this is not json at all ###");
    expect(result.ok).toBe(false);
    expect(result.data).toBeNull();
    expect(result.error).toBeDefined();
  });

  it("preserves raw string in all cases", () => {
    const input = "garbage input";
    const result = safeParseJson(input);
    expect(result.raw).toBe(input);
  });
});
