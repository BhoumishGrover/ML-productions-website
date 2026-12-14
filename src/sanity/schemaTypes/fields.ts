/*
  fields.ts: small helpers for text boxes, so every box behaves the same.
  Each box is required, and shows a warning (not a block) past a length
  that still fits the design. The limits are about 1.5× today's text.
*/
import { defineField } from "sanity";

/** A one-line text box. */
export const line = (name: string, title: string, max: number, description?: string) =>
  defineField({
    name,
    title,
    description,
    type: "string",
    validation: (rule) => [rule.required(), rule.max(max).warning(`Longer than ${max} characters may not fit the design.`)],
  });

/** A few-lines text box. */
export const para = (name: string, title: string, max: number, description?: string) =>
  defineField({
    name,
    title,
    description,
    type: "text",
    rows: 3,
    validation: (rule) => [rule.required(), rule.max(max).warning(`Longer than ${max} characters may not fit the design.`)],
  });
