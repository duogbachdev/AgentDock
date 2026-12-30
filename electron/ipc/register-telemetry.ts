import { ipcMain } from "electron";
import { CHANNELS } from "./channels";
import type { TelemetryStateReply, UpdateCounterKey } from "../telemetry/model";

export interface TelemetryHandle {
  flushOnQuit(): Promise<void>;
  countUpdate(key: UpdateCounterKey): void;
}

// Keep the bridge compatible with restored windows. No analytics service,
// persistent identifier, timer or transport is created in AgentDock.
export function registerTelemetry(): TelemetryHandle {
  const disabled: TelemetryStateReply = { consent: "declined", consentVersion: 0 };
  ipcMain.handle(CHANNELS.telemetryCount, () => undefined);
  ipcMain.handle(CHANNELS.telemetryState, () => disabled);
  ipcMain.handle(CHANNELS.telemetrySetEnabled, () => disabled);
  return { flushOnQuit: async () => {}, countUpdate: () => {} };
}
