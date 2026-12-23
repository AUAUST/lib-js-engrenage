/**
 * States a contributed field's completed value in Markdown for project maps,
 * `undefined` leaving it out.
 */
export type FieldPrinter<Value = never> = (value: Value) => string | undefined;
