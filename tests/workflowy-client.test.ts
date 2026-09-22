import assert from "node:assert/strict";
import test from "node:test";
import { WorkflowyClient } from "../src/workflowy/client";
import { setRequestHandler, type RequestUrlParam } from "./obsidian-stub";

function makeClient(): WorkflowyClient {
	const clientClass = WorkflowyClient as unknown as {
		minRequestIntervalMs: number;
		lastRequestAt: number;
	};
	clientClass.minRequestIntervalMs = 0;
	clientClass.lastRequestAt = 0;
	return new WorkflowyClient("test-key");
}

test("completion and deletion use documented v1 endpoints", async () => {
	const requests: RequestUrlParam[] = [];
	setRequestHandler(async (request) => {
		requests.push(request);
		return request.method === "GET"
			? {
				status: 200,
				text: JSON.stringify({ node: regularNode("node-id") }),
				json: { node: regularNode("node-id") },
			}
			: { status: 200, text: JSON.stringify({ status: "ok" }), json: { status: "ok" } };
	});

	const client = makeClient();
	await client.completeNode("node-id");
	await client.uncompleteNode("node-id");
	await client.deleteNode("node-id");

	assert.deepEqual(
		requests.filter((request) => request.method !== "GET").map(({ url, method }) => [url, method]),
		[
			["https://workflowy.com/api/v1/nodes/node-id/complete", "POST"],
			["https://workflowy.com/api/v1/nodes/node-id/uncomplete", "POST"],
			["https://workflowy.com/api/v1/nodes/node-id", "DELETE"],
		],
	);
});

test("complete reverse-sync inspection preserves nested LLM mirror markers", async () => {
	setRequestHandler(async () => ({
		status: 200,
		text: "{}",
		json: {
			rootref12345: "Root",
			c: [{ childref1234: "Mirrored child", m: "originref123" }],
		},
	}));

	const inspected = await makeClient().getCompleteNodeTreeForReverseSync("rootref12345");
	assert.deepEqual(inspected.node.children?.[0]?.data.mirror, { origin_id: "originref123" });
});

test("mirror-aware root retrieval preserves origin_id null", async () => {
	setRequestHandler(async () => {
		const mirror = regularNode("mirror-id");
		mirror.data.mirror = { origin_id: null };
		return {
			status: 200,
			text: JSON.stringify({ node: mirror }),
			json: { node: mirror },
		};
	});

	const mirror = await makeClient().getMirrorAwareNode("mirror-id");
	assert.ok(Object.prototype.hasOwnProperty.call(mirror.data.mirror, "origin_id"));
	assert.equal(mirror.data.mirror?.origin_id, null);
});

function regularNode(id: string) {
	return {
		id,
		name: id,
		note: null,
		priority: 0,
		parent_id: null,
		data: { layoutMode: "bullets" } as {
			layoutMode: string;
			mirror?: { origin_id?: string | null };
		},
		createdAt: 0,
		modifiedAt: 0,
		completedAt: null,
	};
}
