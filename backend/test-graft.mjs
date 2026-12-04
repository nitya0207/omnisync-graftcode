import { GraftConfig } from "./node_modules/@graft/npm-omnisync-graft-receiver/config.js";
import { OmniSyncAssistant } from "./node_modules/@graft/npm-omnisync-graft-receiver/index.js";
GraftConfig.host = "ws://localhost:8080/ws";
GraftConfig.stateless = true;
async function main() {
  try {
    const welcome = await OmniSyncAssistant.getWelcome();
    console.log("WELCOME RESULT:", welcome);

    const chat = await OmniSyncAssistant.processMessage(
      "add task to finish project tomorrow"
    );
    console.log("CHAT RESULT:", JSON.stringify(chat, null, 2));
  } catch (error) {
    console.error("GRAFT TEST ERROR:", error);
  }
}

main();