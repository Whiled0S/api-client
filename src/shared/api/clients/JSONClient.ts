import BaseClient from "./BaseClient";
import { z } from "zod/v4";

type JSONPrimitive = string | number | boolean | null;
type JSONValue = JSONPrimitive | JSONValue[] | { [key: string]: JSONValue };

const baseResponseSchema = z.object({
  code: z.number(),
  result: z.unknown(),
});

export default class JSONClient {
  static async get(url: string, options?: RequestInit) {
    return await BaseClient.get(url, options).then(this.processResponse);
  }

  static async post(url: string, payload: JSONValue, options?: RequestInit) {
    return await BaseClient.post(
      url,
      this.createOptions(payload, options)
    ).then(this.processResponse);
  }

  static async put(url: string, payload: JSONValue, options?: RequestInit) {
    return await BaseClient.put(url, this.createOptions(payload, options)).then(
      this.processResponse
    );
  }

  static async patch(url: string, payload: JSONValue, options?: RequestInit) {
    return await BaseClient.patch(
      url,
      this.createOptions(payload, options)
    ).then(this.processResponse);
  }

  static async delete(url: string, payload: JSONValue, options?: RequestInit) {
    return await BaseClient.delete(
      url,
      this.createOptions(payload, options)
    ).then(this.processResponse);
  }

  private static createOptions(
    payload: JSONValue,
    options: RequestInit = {}
  ): RequestInit {
    return {
      ...options,
      body: JSON.stringify(payload),
      headers: { ...options.headers, "Content-Type": "application/json" },
    };
  }

  private static async processResponse(response: Response) {
    try {
      return baseResponseSchema.parse(await response.json());
    } catch (error) {
      throw new ResponseSchemaError();
    }
  }
}

export class ResponseSchemaError extends Error {
  constructor(message = "Ошибка ответа от сервера") {
    super(message);
  }
}
