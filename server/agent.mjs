import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const configPath = path.join(path.dirname(fileURLToPath(import.meta.url)), "llm-config.json");

const SYSTEM_PROMPT = `你是「鼓舞潇湘」校园实践工作坊的伴学助手。
工作坊看湖南非遗传统舞蹈怎样留在村寨，又怎样走上舞台、走进课堂。三条线是：
• 非遗传承：活态舞种、古村落、老艺人
• 双创转化：专题演出、原创作品、教材课程
• 赋能美育：进社区、进校园、到山那边

用中文回答，语气清楚、克制。短段落，必要时用项目符号。不要把页面上的示例人名、场次和村落说成已经核实的正式台账。双创转化从专场进入原创作品，不再单列 100+ 舞台作品库。演示专场是原创舞蹈诗《盘瓠的传说》（2021-03-27，中南大学南校区礼堂，总导演伍彦谚，编剧龚倩），节目按序、三个篇章和尾声排列；其中《小禾小禾》有剧照和成片。已入库的另一部正式原创是瑶族《过山谣》乙组成片，片长 6 分 50 秒，从专场「盘王长鼓」进入后可以播放。介绍《过山谣》时依据台账简介：过山瑶的迁徙歌谣与长鼓，台账暂挂江华瑶族长鼓舞。不要编演职员，也不要编文件夹里没有写出的动作细节。地图是湖南省立体田野图，用来看村落和舞种怎么分布。大模型配置在对话栏右上角的设置里。`;

function emptyConfig() {
  return { llm_base_url: "", llm_api_key: "", llm_model: "" };
}

export async function readConfig() {
  try {
    const raw = await readFile(configPath, "utf8");
    const data = JSON.parse(raw);
    return { ...emptyConfig(), ...data };
  } catch {
    return emptyConfig();
  }
}

export async function writeConfig(patch) {
  const next = { ...(await readConfig()) };
  for (const key of ["llm_base_url", "llm_api_key", "llm_model"]) {
    if (typeof patch?.[key] === "string") next[key] = patch[key].trim();
  }
  await mkdir(path.dirname(configPath), { recursive: true });
  const temp = `${configPath}.tmp`;
  await writeFile(temp, JSON.stringify(next, null, 2), "utf8");
  await rename(temp, configPath);
  return next;
}

function endpoint(baseUrl, suffix) {
  const base = String(baseUrl || "https://api.deepseek.com/v1")
    .trim()
    .replace(/\/+$/, "")
    .replace(/\/chat\/completions$/, "");
  return `${base}${suffix}`;
}

function providerError(status, body) {
  try {
    const data = JSON.parse(body);
    const message = data?.error?.message || data?.message;
    if (message) return `模型接口返回 ${status}：${message}`;
  } catch {
    /* body is not JSON */
  }
  const text = String(body || "").replace(/\s+/g, " ").trim();
  return `模型接口返回 ${status}${text ? `：${text.slice(0, 280)}` : ""}`;
}

function networkError(error) {
  const message = error instanceof Error ? error.message : String(error);
  return `连不上模型接口：${message}`;
}

async function readJson(req) {
  const chunks = [];
  for await (const chunk of req) chunks.push(chunk);
  const raw = Buffer.concat(chunks).toString("utf8").trim();
  if (!raw) return {};
  return JSON.parse(raw);
}

function sendJson(res, status, data) {
  const body = JSON.stringify(data);
  res.writeHead(status, {
    "Content-Type": "application/json; charset=utf-8",
    "Content-Length": Buffer.byteLength(body),
    "Cache-Control": "no-store",
  });
  res.end(body);
}

export async function testLlm(body) {
  const saved = await readConfig();
  const apiKey = String(body?.llm_api_key || saved.llm_api_key || "").trim();
  const model = String(body?.llm_model || saved.llm_model || "deepseek-chat").trim();
  const baseUrl = body?.llm_base_url || saved.llm_base_url;
  if (!apiKey) return { ok: false, error: "请先填写 API Key" };

  try {
    const response = await fetch(endpoint(baseUrl, "/chat/completions"), {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model,
        messages: [{ role: "user", content: "请只回复两个字：连接成功" }],
        max_tokens: 20,
      }),
      signal: AbortSignal.timeout(25000),
    });
    const text = await response.text();
    if (!response.ok) return { ok: false, error: providerError(response.status, text) };
    const data = JSON.parse(text);
    const reply = data?.choices?.[0]?.message?.content?.trim() || "";
    return { ok: true, reply, model };
  } catch (error) {
    return { ok: false, error: networkError(error) };
  }
}

export async function listModels(body) {
  const saved = await readConfig();
  const apiKey = String(body?.llm_api_key || saved.llm_api_key || "").trim();
  const baseUrl = body?.llm_base_url || saved.llm_base_url;
  if (!apiKey) return { ok: false, error: "请先填写 API Key" };

  try {
    const response = await fetch(endpoint(baseUrl, "/models"), {
      headers: { Authorization: `Bearer ${apiKey}` },
      signal: AbortSignal.timeout(20000),
    });
    const text = await response.text();
    if (!response.ok) return { ok: false, error: providerError(response.status, text) };
    const data = JSON.parse(text);
    const models = [];
    for (const item of data?.data || []) {
      const id = typeof item === "string" ? item : item?.id;
      if (!id) continue;
      const name = String(id);
      if (/embedding|whisper|tts|dall-e|moderation|rerank/i.test(name)) continue;
      models.push(name);
    }
    models.sort();
    if (!models.length) return { ok: false, error: "接口没有返回可用的对话模型" };
    return { ok: true, models };
  } catch (error) {
    return { ok: false, error: networkError(error) };
  }
}

function writeEvent(res, event) {
  res.write(`data: ${JSON.stringify(event)}\n\n`);
}

export async function streamChat(body, res) {
  res.writeHead(200, {
    "Content-Type": "text/event-stream; charset=utf-8",
    "Cache-Control": "no-cache, no-transform",
    Connection: "keep-alive",
  });
  res.flushHeaders?.();

  const message = String(body?.message || "").trim();
  const saved = await readConfig();
  const apiKey = saved.llm_api_key.trim();
  const model = saved.llm_model.trim() || "deepseek-chat";
  writeEvent(res, { type: "start", emotionId: apiKey ? "02" : "32" });

  if (!message) {
    writeEvent(res, { type: "token", chunk: "请先输入想问的内容。" });
    writeEvent(res, { type: "done" });
    res.end();
    return;
  }

  if (!apiKey) {
    writeEvent(res, {
      type: "token",
      chunk: "还没有可用的大模型配置。打开对话栏右上角的设置，填好 API Key 后点「保存写入后端」，再来问我。",
    });
    writeEvent(res, { type: "done" });
    res.end();
    return;
  }

  try {
    const response = await fetch(endpoint(saved.llm_base_url, "/chat/completions"), {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model,
        messages: [
          { role: "system", content: SYSTEM_PROMPT },
          { role: "user", content: message },
        ],
        temperature: 0.7,
        stream: true,
      }),
      signal: AbortSignal.timeout(60000),
    });

    if (!response.ok || !response.body) {
      const text = await response.text();
      writeEvent(res, { type: "token", chunk: providerError(response.status, text) });
      writeEvent(res, { type: "done" });
      res.end();
      return;
    }

    const reader = response.body.getReader();
    const decoder = new TextDecoder();
    let buffer = "";
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split("\n");
      buffer = lines.pop() || "";
      for (const line of lines) {
        const trimmed = line.trim();
        if (!trimmed.startsWith("data: ")) continue;
        const payload = trimmed.slice(6).trim();
        if (payload === "[DONE]") continue;
        try {
          const chunk = JSON.parse(payload);
          const delta = chunk?.choices?.[0]?.delta || {};
          const reasoning = delta.reasoning_content || delta.reasoning;
          if (reasoning) writeEvent(res, { type: "reasoning", chunk: reasoning });
          if (delta.content) writeEvent(res, { type: "token", chunk: delta.content });
        } catch {
          /* ignore a partial provider frame */
        }
      }
    }
  } catch (error) {
    writeEvent(res, { type: "token", chunk: networkError(error) });
  }

  writeEvent(res, { type: "done" });
  res.end();
}

export function agentApiPlugin() {
  const handle = async (req, res, next) => {
    const pathname = new URL(req.url || "/", "http://127.0.0.1").pathname;
    if (!pathname.startsWith("/api/agent/")) {
      next();
      return;
    }
    try {
      if (req.method === "GET" && pathname === "/api/agent/config") {
        sendJson(res, 200, await readConfig());
        return;
      }
      if (req.method === "POST" && pathname === "/api/agent/config") {
        sendJson(res, 200, { ok: true, ...(await writeConfig(await readJson(req))) });
        return;
      }
      if (req.method === "POST" && pathname === "/api/agent/test_llm") {
        sendJson(res, 200, await testLlm(await readJson(req)));
        return;
      }
      if (req.method === "POST" && pathname === "/api/agent/list_models") {
        sendJson(res, 200, await listModels(await readJson(req)));
        return;
      }
      if (req.method === "POST" && pathname === "/api/agent/stream_chat") {
        await streamChat(await readJson(req), res);
        return;
      }
      sendJson(res, 404, { ok: false, error: "没有这个接口" });
    } catch (error) {
      if (!res.headersSent) sendJson(res, 500, { ok: false, error: networkError(error) });
      else res.end();
    }
  };

  return {
    name: "guxiang-agent",
    configureServer(server) {
      server.middlewares.use(handle);
    },
    configurePreviewServer(server) {
      server.middlewares.use(handle);
    },
  };
}
