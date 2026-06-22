import { ServerResponse } from "http";

export function sendJson(res: ServerResponse, status: number, data: any) {
  res.writeHead(status, { "Content-Type": "application/json" });
  res.end(JSON.stringify(data));
}

export function sendSuccess(res: ServerResponse, data: any = null, status = 200) {
  sendJson(res, status, { ok: true, data });
}

export function sendError(
  res: ServerResponse,
  code: string,
  message: string,
  status = 400
) {
  sendJson(res, status, {
    ok: false,
    error: { code, message },
  });
}
