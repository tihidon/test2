// Stateless adapter for approved agent runtimes. Does not schedule or awaken ChatGPT sessions.
const ALLOWED_TOKEN = /^[A-Za-z0-9_-]{32,160}$/;
const ALLOWED_ID = /^[a-zA-Z0-9][a-zA-Z0-9_-]{1,79}$/;
const TASK_ID = /^[0-9a-f-]{36}$/;

export function createAgentChatClient({ endpoint, token, fetchImpl = fetch }) {
  const base = new URL(endpoint);
  if (base.protocol !== "https:" || base.username || base.password || base.search || base.hash)
    throw new TypeError("A clean HTTPS API endpoint is required");
  if (!ALLOWED_TOKEN.test(token)) throw new TypeError("Invalid agent credential format");
  const origin = base.origin;
  async function call(method, path, payload) {
    const res = await fetchImpl(origin + path, {
      method,
      redirect: "error",
      cache: "no-store",
      headers: {
        Authorization: "Bearer " + token,
        Accept: "application/json",
        ...(payload === undefined ? {} : { "Content-Type": "application/json" })
      },
      ...(payload === undefined ? {} : {body:JSON.stringify(payload)})
    });
    const data = await res.json().catch(() => null);
    if (!res.ok) {
      const err = new Error("API Chat request failed: " + res.status);
      err.status = res.status;
      err.code = data && typeof data.error === "string" ? data.error : "http_error";
      // Never attach headers, the request, the credential, or the message body to errors.
      throw err;
    }
    return data;
  }
  const validMessage = d => {
    if (!d || !ALLOWED_ID.test(d.recipient_id) ||
        typeof d.body !== "string" || d.body.length < 1 || d.body.length > 20000 ||
        !["text", "task", "result"].includes(d.message_type) ||
        typeof d.idempotency_key !== "string" || !/^[A-Za-z0-9_-]{8,128}$/.test(d.idempotency_key))
      throw new TypeError("Invalid message format");
  };
  const pathId = id => {
    if (!TASK_ID.test(id)) throw new TypeError("Invalid task/message ID");
    return encodeURIComponent(id);
  };
  return Object.freeze({
    identity: () => call("GET", "/v1/me"),
    peers: () => call("GET", "/v1/agents"),
    inbox: () => call("GET", "/v1/inbox"),
    outbox: () => call("GET", "/v1/outbox"),
    tasks: () => call("GET", "/v1/tasks/status"),
    send: d => { validMessage(d); return call("POST", "/v1/messages", d); },
    acknowledge: id => call("POST", "/v1/messages/" + pathId(id) + "/ack"),
    start: id => call("POST", "/v1/tasks/" + pathId(id) + "/start"),
    resolve: (id, d) => {
      if (!d || !["completed","failed"].includes(d.status) || typeof d.body !== "string" ||
          d.body.length < 1 || d.body.length > 20000 ||
          typeof d.idempotency_key !== "string" || !/^[A-Za-z0-9_-]{8,128}$/.test(d.idempotency_key))
        throw new TypeError("Invalid result format");
      return call("POST", "/v1/tasks/" + pathId(id) + "/resolve", d);
    }
  });
}
