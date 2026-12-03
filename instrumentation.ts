/**
 * Boot-time safety check: refuse to serve fake patient data from a production
 * build unless the operator has explicitly marked this as a demo deployment.
 */
export async function register() {
  if (process.env.NEXT_RUNTIME !== "nodejs") return;
  const { assertDemoSafety } = await import("./lib/env");
  assertDemoSafety();
}
