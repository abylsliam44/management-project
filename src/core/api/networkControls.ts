/**
 * Developer controls for the network layer (used by Settings to demonstrate
 * loading/error states). In "rest" mode they are no-ops.
 */
export interface NetworkControls {
  readonly supported: boolean;
  configure(options: { latencyMs?: number; failureRate?: number }): void;
  resetData(): void;
}

export const noopNetworkControls: NetworkControls = {
  supported: false,
  configure: () => undefined,
  resetData: () => undefined,
};
