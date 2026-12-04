function getTaskIntent(message) {
  const pattern = /^(?:please\s+)?(?:add|create)\s+(?:a\s+)?task\s+(?:to\s+)?(.+?)(?:\s+(tomorrow|today))?\.?$/i;
  const match = message.trim().match(pattern);

  if (!match) return null;

  const title = match[1].trim();
  if (!title) return null;

  let dueDate = null;

  if (match[2]) {
    const date = new Date();

    if (match[2].toLowerCase() === "tomorrow") {
      date.setDate(date.getDate() + 1);
    }

    dueDate = [
      date.getFullYear(),
      String(date.getMonth() + 1).padStart(2, "0"),
      String(date.getDate()).padStart(2, "0")
    ].join("-");
  }

  return { type: "add_task", title, dueDate };
}

class OmniSyncAssistant {
  static getWelcome() {
    return "Hello! I'm your OmniSync Assistant. How can I help you today?";
    }
  

  static processMessage(message) {
    if (typeof message !== "string" || !message.trim()) {
      throw new Error("Message cannot be empty");
    }

    const task = getTaskIntent(message);

    let reply;

    if (task) {
      reply = `I understood! I'll add "${task.title}" to your tasks.`;
      if (task.dueDate) reply += ` Due date: ${task.dueDate}.`;
    } else {
      reply = `I received your message: "${message}"`;
    }

    return JSON.stringify({ reply, action: task });
  }
}

module.exports = { OmniSyncAssistant };