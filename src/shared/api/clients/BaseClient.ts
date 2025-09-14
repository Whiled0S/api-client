enum Environment {
  Server,
  Client,
}

async function getAuthorizationHeaders(): Promise<Headers> {
  return new Headers({ Authorization: `Bearer example-token` });
}

export default class BaseClient {
  static get(path: string, options?: RequestInit): Promise<Response> {
    return this.request(path, { ...options, method: "GET" });
  }

  static post(path: string, options?: RequestInit): Promise<Response> {
    return this.request(path, { ...options, method: "POST" });
  }

  static put(path: string, options?: RequestInit): Promise<Response> {
    return this.request(path, { ...options, method: "PUT" });
  }

  static patch(path: string, options?: RequestInit): Promise<Response> {
    return this.request(path, { ...options, method: "PATCH" });
  }

  static delete(path: string, options?: RequestInit): Promise<Response> {
    return this.request(path, { ...options, method: "DELETE" });
  }

  private static async request(
    path: string,
    options: RequestInit = {}
  ): Promise<Response> {
    try {
      return fetch(this.createURL(path), {
        ...options,
        headers: {
          ...(await this.getDefaultHeaders()),
          ...options.headers,
        },
      });
    } catch {
      throw new NetworkError();
    }
  }

  private static get environment(): Environment {
    return typeof window === "undefined"
      ? Environment.Server
      : Environment.Client;
  }

  private static async getDefaultHeaders(): Promise<Headers> {
    return this.environment === Environment.Client
      ? new Headers()
      : await getAuthorizationHeaders();
  }

  private static createURL(path: string): URL {
    return this.environment === Environment.Client
      ? new URL(path, window.location.origin)
      : new URL(path, process.env.BASE_API_URL);
  }
}

export class NetworkError extends Error {
  constructor(message = "Ошибка сети") {
    super(message);
  }
}
