import { useSignal } from "@preact/signals";
import { Button } from "../controls/button";
import { Input } from "../controls/input";
import { tr, say } from "../../lib/desktop";
import { efforts, isModelId, type CodexAssignment } from "../../lib/codex-accounts";
import { updateAccounts } from "./account-store";
export function FolderDefaults({ assignment }: { assignment: CodexAssignment }) {
  const model = useSignal(assignment.model ?? "");
  const effort = useSignal(assignment.effort ?? "");
  const changed =
    model.value !== (assignment.model ?? "") || effort.value !== (assignment.effort ?? "");
  return (
    <details className="mt-1 text-xs text-muted-foreground">
      <summary>
        Launch defaults · {assignment.model || tr("Default model")} ·{" "}
        {assignment.effort || say("Default reasoning", "Suy luận mặc định")}
      </summary>
      <div className="mt-2 grid gap-2">
        <Input
          aria-label="Codex model ID"
          placeholder="Model ID (optional)"
          value={model.value}
          maxLength={96}
          onInput={(e) => {
            model.value = (e.currentTarget as HTMLInputElement).value;
          }}
        />
        {!isModelId(model.value) && (
          <p role="alert">
            Use a model ID with only letters, digits, dots, underscores or hyphens.
          </p>
        )}
        <span>Reasoning effort</span>
        <div className="flex flex-wrap gap-1">
          {efforts.map((level) => (
            <Button
              key={level}
              size="sm"
              variant={level === effort.value ? "secondary" : "ghost"}
              aria-pressed={level === effort.value}
              onClick={() => {
                effort.value = level;
              }}
            >
              {level || tr("Default")}
            </Button>
          ))}
        </div>
        <p>Use options supported by your Codex model. Explicit launch flags take priority.</p>
        <Button
          size="sm"
          className="justify-self-start"
          disabled={!changed || !isModelId(model.value)}
          onClick={() =>
            void updateAccounts(
              "defaults",
              assignment.id,
              assignment.folder,
              "",
              "blue",
              model.value,
              effort.value,
            )
          }
        >
          Save defaults
        </Button>
      </div>
    </details>
  );
}
