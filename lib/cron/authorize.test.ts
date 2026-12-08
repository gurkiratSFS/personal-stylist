import { authorizeCronRequest } from "@/lib/cron/authorize";

function mockRequest(url: string, authorization?: string): Request {
  return {
    url,
    headers: {
      get(name: string) {
        if (name.toLowerCase() === "authorization") {
          return authorization ?? null;
        }
        return null;
      },
    },
  } as Request;
}

describe("authorizeCronRequest", () => {
  const env = { CRON_SECRET: "cron-secret-16chars" };

  it("rejects when CRON_SECRET is missing", () => {
    const request = mockRequest(
      "http://localhost/api/cron/trends-refresh",
      "Bearer anything",
    );
    expect(authorizeCronRequest(request, {})).toBe(false);
  });

  it("accepts Bearer token matching CRON_SECRET", () => {
    const request = mockRequest(
      "http://localhost/api/cron/trends-refresh",
      "Bearer cron-secret-16chars",
    );
    expect(authorizeCronRequest(request, env)).toBe(true);
  });

  it("accepts matching ?secret= query", () => {
    const request = mockRequest(
      "http://localhost/api/cron/trends-refresh?secret=cron-secret-16chars",
    );
    expect(authorizeCronRequest(request, env)).toBe(true);
  });

  it("rejects wrong secret", () => {
    const request = mockRequest(
      "http://localhost/api/cron/trends-refresh",
      "Bearer wrong-secret-value",
    );
    expect(authorizeCronRequest(request, env)).toBe(false);
  });
});
