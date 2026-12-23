import { createExecutable } from "@auaust/extendo/executables";

async function readCliToken(): Promise<string> {
  const { stdout } = await createExecutable("gh")(["auth", "token"]);

  return stdout.trim();
}

export async function resolveGithubToken(): Promise<string> {
  const token = process.env["GH_TOKEN"] || process.env["GITHUB_TOKEN"];

  if (token !== undefined) {
    return token;
  }

  let cause: unknown;

  try {
    const fromCli = await readCliToken();

    if (fromCli !== "") {
      return fromCli;
    }
  } catch (error) {
    cause = error;
  }

  throw new Error(
    "No GitHub token: set GH_TOKEN or GITHUB_TOKEN, or log in with `gh auth login`",
    { cause },
  );
}
