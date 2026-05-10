// const SERVER_URL = "https://2rph3v-8081.csb.app";

const SERVER_URL = "http://localhost:8081";
const BASE_URL = `${SERVER_URL}/api`;

export const imageUrl = (fileName) => `${SERVER_URL}/images/${fileName}`;

/**
 * fetchModel - Issue an HTTP request to the web server.
 *
 * @param {string} url      The URL path (e.g. "/user/list", "/admin/login").
 * @param {object} [options]                Optional config.
 * @param {string} [options.method="GET"]   HTTP method.
 * @param {object} [options.body]           JSON body for non-GET requests.
 * @returns {Promise}                       Resolves with parsed JSON, or null if response has no body.
 */
async function fetchModel(url, options = {}) {
  const method = options.method || "GET";
  const hasBody = options.body !== undefined && options.body !== null;
  const isFormData = hasBody && options.body instanceof FormData;

  const response = await fetch(BASE_URL + url, {
    method,
    credentials: "include",
    headers: hasBody && !isFormData ? { "Content-Type": "application/json" } : {},
    body: hasBody ? (isFormData ? options.body : JSON.stringify(options.body)) : undefined,
  });

  if (!response.ok) {
    const errorText = await response.text();
    let body;
    try {
      body = errorText ? JSON.parse(errorText) : null;
    } catch {
      body = errorText;
    }
    const message =
      (body && typeof body === "object" && (body.message || body.error)) ||
      (typeof body === "string" && body) ||
      `Request failed: ${response.status} ${response.statusText}`;
    const error = new Error(message);
    error.status = response.status;
    error.body = body;
    throw error;
  }

  const text = await response.text();
  return text ? JSON.parse(text) : null;
}

export default fetchModel;
