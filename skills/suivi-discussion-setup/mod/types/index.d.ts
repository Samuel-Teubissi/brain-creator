export type TrackedFile = { path: string; reason: string; turn?: number; isRead?: boolean }

export type Viewing = { path: string; text: string }

declare module 'claude-code' {
  interface PluginState {
    'suivi-discussion': { prompts: number; files: TrackedFile[]; shown: number; viewing: Viewing | null; legend: boolean }
  }
}
