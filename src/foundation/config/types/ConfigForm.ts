/**
 * A place a tool's config file takes in a project: `root` for `<name>.config.*`
 * at its root, `directory` for `<name>.*` or `<name>.config.*` in `.config/`.
 */
export type ConfigForm = "root" | "directory";
