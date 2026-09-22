import assert from "node:assert/strict";
import test from "node:test";
import type { WorkflowyNode } from "../src/types";
import { assertReverseSyncMirrorSafe, findMirrorIdentity } from "../src/sync/mirror-safety";

function node(id: string, children: WorkflowyNode[] = []): WorkflowyNode {
	return {
		id,
		name: id,
		note: null,
		priority: 0,
		parent_id: null,
		data: { layoutMode: "bullets" },
		createdAt: 0,
		modifiedAt: 0,
		completedAt: null,
		children,
	};
}

test("ordinary reverse-sync trees pass mirror safety", () => {
	assert.equal(findMirrorIdentity(node("root", [node("child")])), null);
	assert.doesNotThrow(() => assertReverseSyncMirrorSafe(node("root", [node("child")])));
});

test("a mapped mirror root is blocked", () => {
	const root = node("mirror-root");
	root.data.mirror = { origin_id: "origin-id" };
	assert.throws(() => assertReverseSyncMirrorSafe(root), /is a Workflowy mirror/);
});

test("a nested mirror is blocked", () => {
	const mirror = node("nested-mirror");
	mirror.data.mirror = { origin_id: "origin-id" };
	assert.equal(findMirrorIdentity(node("root", [node("branch", [mirror])]))?.node.id, "nested-mirror");
});

test("origin_id present with null is still an inaccessible mirror", () => {
	const root = node("inaccessible-mirror");
	root.data.mirror = { origin_id: null };
	assert.throws(() => assertReverseSyncMirrorSafe(root), /canonical origin is not accessible/);
});

test("a mirror origin is blocked before shared content can be replaced", () => {
	const root = node("origin");
	root.data.mirror = { mirror_ids: ["mirror-1"] };
	assert.throws(() => assertReverseSyncMirrorSafe(root), /is a Workflowy origin/);
});
