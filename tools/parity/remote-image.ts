/**
 * Decides which requests the harness answers with a placeholder image
 * instead of letting them reach the network.
 */

/** How the page asked for the image. */
export type RemoteImageRequest =
  /** `<img src>`, CSS `url()`: the browser loads it as an image. */
  | 'element'
  /** `fetch()` / XHR: the story turns the response into a `File` or blob. */
  | 'script';

const IMAGE_PATH = /\.(?:avif|gif|jpe?g|png|svg|webp)$/i;
const SCRIPT_RESOURCE_TYPES: ReadonlySet<string> = new Set(['fetch', 'xhr']);
const LOCAL_HOSTNAMES: ReadonlySet<string> = new Set([
  'localhost',
  '127.0.0.1',
]);

/**
 * `null` when the request is left alone: anything the Storybooks serve
 * themselves (localhost, `data:` and `blob:` URLs), and any remote request
 * that is not for an image.
 *
 * A scripted request has no resource type saying "image", so it is recognised
 * by the extension of its path. That keeps a story's remote JSON call, should
 * one ever exist, on the network.
 */
export function classifyRemoteImageRequest(
  url: string,
  resourceType: string,
): RemoteImageRequest | null {
  let parsed: URL;

  try {
    parsed = new URL(url);
  } catch {
    return null;
  }

  const isRemote =
    (parsed.protocol === 'http:' || parsed.protocol === 'https:') &&
    !LOCAL_HOSTNAMES.has(parsed.hostname);

  if (!isRemote) return null;
  if (resourceType === 'image') return 'element';
  if (
    SCRIPT_RESOURCE_TYPES.has(resourceType) &&
    IMAGE_PATH.test(parsed.pathname)
  )
    return 'script';

  return null;
}
