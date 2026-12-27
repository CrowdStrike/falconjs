const assert = require("node:assert/strict");
const test = require("node:test");

const { IntelApi } = require("../dist/apis/IntelApi.js");
const { Configuration } = require("../dist/runtime.js");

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

test("queryIntelActorEntities decodes a projected actor with null and omitted arrays", async () => {
    const api = actorApi({ id: 42, capabilities: null, origins: [] }, (url) => {
        assert.equal(url.pathname, "/intel/combined/actors/v1");
        assert.deepEqual(url.searchParams.getAll("fields"), ["id", "origins"]);
    });

    const { resources } = await api.queryIntelActorEntities(0, 1, undefined, undefined, undefined, ["id", "origins"]);

    assert.equal(resources[0].id, 42);
    assert.deepEqual(resources[0].capabilities, []);
    assert.deepEqual(resources[0].motivations, []);
    assert.deepEqual(resources[0].objectives, []);
    assert.deepEqual(resources[0].origins, []);
    assert.deepEqual(resources[0].targetCountries, []);
    assert.deepEqual(resources[0].targetIndustries, []);
    assert.deepEqual(resources[0].targetRegions, []);
});

test("getIntelActorEntities still decodes populated actor arrays", async () => {
    const actor = {
        id: 42,
        capabilities: [{ id: 7, name: "Example", slug: "example", value: "Example" }],
        motivations: [],
        objectives: [],
        origins: [],
        target_countries: [],
        target_industries: [],
        target_regions: [],
    };
    const api = actorApi(actor, (url) => {
        assert.equal(url.pathname, "/intel/entities/actors/v1");
        assert.deepEqual(url.searchParams.getAll("ids"), ["42"]);
    });

    const { resources } = await api.getIntelActorEntities(["42"]);

    assert.equal(resources[0].id, 42);
    assert.deepEqual(resources[0].capabilities, actor.capabilities);
    assert.deepEqual(resources[0].targetIndustries, []);
});
