const BASE_URL = "https://2rph3v-8081.csb.app/";

/**
 * fetchModel - Fetch a model from the web server.
 *
 * @param {string} url      The URL path to issue the GET request (e.g. "/user/list").
 * @returns {Promise}       A Promise that resolves with the model data or rejects with an error.
 */
async function fetchModel(url) {
  const response = await fetch(BASE_URL + url);
  if (!response.ok) {
    throw new Error(
      `Request failed: ${response.status} ${response.statusText}`,
    );
  }
  return response.json();
}

export default fetchModel;
