import type { WorkflowyPluginSettings } from "./types";

export const DEFAULT_SETTINGS: WorkflowyPluginSettings = {
	apiKey: "",
	defaultTargetNodeId: "",
	defaultTargetLabel: "",
	includeObsidianBacklink: true,
	embedShowCompleted: true,
	embedMaxDepth: 3,
	recentTargetNodeIds: [],
	mappings: [],
};

export type { WorkflowyPluginSettings };
