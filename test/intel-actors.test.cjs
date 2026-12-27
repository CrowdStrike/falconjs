const assert = require("node:assert/strict");
const test = require("node:test");

const { IntelApi } = require("../dist/apis/IntelApi.js");
const { Configuration } = require("../dist/runtime.js");

const actorArrayKeys = {
    capabilities: "capabilities",
    motivations: "motivations",
    objectives: "objectives",
    origins: "origins",
    targetCountries: "target_countries",
    targetIndustries: "target_industries",
    targetRegions: "target_regions",
};

function actorApi(actor, checkRequest) {
    return new IntelApi(
        new Configuration({
            basePath: "https://falcon.example.invalid",
            fetchApi: async (url) => {
                checkRequest(new URL(url));
                return new Response(JSON.stringify({ errors: [], resources: [actor] }), {
                    headers: { "Content-Type": "application/json" },
                });
            },
        }),
    );
}

const projections = [
    {
        name: "queryIntelActorEntities",
        path: "/intel/combined/actors/v1",
        request: (api) => api.queryIntelActorEntities(0, 1, undefined, undefined, undefined, ["id"]),
    },
    {
        name: "getIntelActorEntities",
        path: "/intel/entities/actors/v1",
        request: (api) => api.getIntelActorEntities(["42"], ["id"]),
    },
];

for (const { name, path, request } of projections) {
    test(`${name} decodes a projected actor with null and omitted arrays`, async () => {
        const api = actorApi({ id: 42, capabilities: null }, (url) => {
            assert.equal(url.pathname, path);
            assert.deepEqual(url.searchParams.getAll("fields"), ["id"]);
        });

        const { resources } = await request(api);

        assert.equal(resources[0].id, 42);
        for (const field of Object.keys(actorArrayKeys)) {
            assert.deepEqual(resources[0][field], []);
        }
    });
}

test("getIntelActorEntities preserves populated actor arrays and explicit empty arrays", async () => {
    const actor = { id: 42, entitlements: [] };
    let id = 0;
    for (const wireKey of Object.values(actorArrayKeys)) {
        actor[wireKey] = [{ id: ++id, name: wireKey, slug: wireKey, value: wireKey }];
    }

    const api = actorApi(actor, (url) => {
        assert.equal(url.pathname, "/intel/entities/actors/v1");
        assert.deepEqual(url.searchParams.getAll("ids"), ["42"]);
    });

    const { resources } = await api.getIntelActorEntities(["42"]);

    assert.equal(resources[0].id, 42);
    assert.deepEqual(resources[0].entitlements, []);
    for (const [field, wireKey] of Object.entries(actorArrayKeys)) {
        assert.deepEqual(resources[0][field], actor[wireKey]);
    }
});
