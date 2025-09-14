import { z } from "zod/v4";
import { useMutation } from "@tanstack/react-query";
import JSONClient from "../../../shared/api/clients/JSONClient";

const successSchema = z.object({
  code: z.literal(0),
  result: z.null(),
});

const invalidEmailSchema = z.object({
  code: z.literal(4220),
  result: z.null(),
});

const internalServerErrorSchema = z.object({
  code: z.literal(5000),
  result: z.null(),
});

const responseSchema = z.union([
  successSchema,
  invalidEmailSchema,
  internalServerErrorSchema,
]);

function parseResponse(response: unknown) {
  try {
    return responseSchema.parse(response);
  } catch {
    throw new UnexpectedSchemaError();
  }
}

async function register(email: string) {
  const response = await JSONClient.post("/api/register", { email });

  const { code } = parseResponse(response);

  if (code === 4220) throw new InvalidEmailError();
  if (code === 5000) throw new InternalServerError();
}

export function useRegister(email: string) {
  const { mutate, error, isSuccess, isPending } = useMutation({
    mutationFn: () => register(email),
  });

  return {
    register: mutate,
    error,
    isSuccess,
    isLoading: isPending,
  };
}

class UnexpectedSchemaError extends Error {
  constructor(message = "Ошибка ответа от сервера") {
    super(message);
  }
}

class InvalidEmailError extends Error {
  constructor(message = "Неверный email") {
    super(message);
  }
}

class InternalServerError extends Error {
  constructor(message = "Ошибка сервера") {
    super(message);
  }
}
