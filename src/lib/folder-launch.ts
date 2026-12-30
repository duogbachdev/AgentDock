import { isModelId, efforts, matchFolder, type AccountsData } from "./codex-accounts";
export function applyFolderDefaults(
  command: string | null,
  folder: string | null | undefined,
  data: AccountsData,
) {
  if (!command || !folder || !/^codex(?:\.exe)?(?: +-| *$)/i.test(command)) return command;
  const prefs = matchFolder(data, folder);
  if (!prefs) return command;
  const { model, effort } = prefs;
  let result = command;
  if (model && isModelId(model) && !/(?:^| )(?:--model(?:=| )|-m|model=)/.test(command))
    result += " --model " + model;
  if (effort && efforts.includes(effort) && !command.includes("model_reasoning_effort"))
    result += " -c model_reasoning_effort=" + effort;
  return result;
}
