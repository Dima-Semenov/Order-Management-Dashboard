export async function mockDelay(): Promise<void> {
  const ms = 300 + Math.random() * 500
  await new Promise((resolve) => setTimeout(resolve, ms))
}

export function shouldSimulateError(): boolean {
  return Math.random() < 0.05
}

export class MockApiError extends Error {
  constructor(message = 'Something went wrong. Please try again.') {
    super(message)
    this.name = 'MockApiError'
  }
}
