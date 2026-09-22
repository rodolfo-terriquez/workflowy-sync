import type { WorkflowyNode } from "../types";

interface MirrorIdentity {
	node: WorkflowyNode;
	role: "mirror" | "origin";
	originAccessible: boolean;
}

export function assertReverseSyncMirrorSafe(rootNode: WorkflowyNode): void {
	const identity = findMirrorIdentity(rootNode);
	if (!identity) {
		return;
	}

	const label = identity.node.name.trim() || identity.node.id;
	const inaccessibleDetail = identity.role === "mirror" && !identity.originAccessible
		? " Its canonical origin is not accessible to this account."
		: "";
	throw new Error(
		`Reverse sync stopped because “${label}” (${identity.node.id}) is a Workflowy ${identity.role}. `
		+ "Mirrors share live content with their canonical origin, and replacing this subtree could detach or flatten mirror relationships. "
		+ `Use Workflowy → Obsidian sync for this mapping or choose a subtree without mirrors.${inaccessibleDetail}`,
	);
}

export function findMirrorIdentity(rootNode: WorkflowyNode): MirrorIdentity | null {
	const mirror = rootNode.data?.mirror;
	if (mirror && Object.prototype.hasOwnProperty.call(mirror, "origin_id")) {
		return {
			node: rootNode,
			role: "mirror",
			originAccessible: typeof mirror.origin_id === "string",
		};
	}
	if (mirror && Object.prototype.hasOwnProperty.call(mirror, "mirror_ids")) {
		return {
			node: rootNode,
			role: "origin",
			originAccessible: true,
		};
	}

	for (const child of rootNode.children ?? []) {
		const identity = findMirrorIdentity(child);
		if (identity) {
			return identity;
		}
	}
	return null;
}
