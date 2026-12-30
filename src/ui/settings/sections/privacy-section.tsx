/** Shared by both Settings layouts. */
export function PrivacySection() {
  return (
    <>
      <p class="settings-screen__note">
        AgentDock does not send usage analytics or crash reports. Usage and Limits remain available.
      </p>
      <p class="settings-screen__note">
        Workspace settings and session history are stored on this computer. Agents, websites and
        other services you use may connect to their own servers.
      </p>
    </>
  );
}
