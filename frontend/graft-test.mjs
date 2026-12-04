import { GraftConfig, OmniSyncAssistant } from "@graft/npm-omnisync-graft-receiver";

GraftConfig.host = "ws://localhost:8080/ws";
GraftConfig.stateless = true;

const result = await OmniSyncAssistant.processMessage(
  "add task to finish project tomorrow"
);

console.log("GRAFT RESPONSE:");
console.dir(result, { depth: 5 });