import openNextWorker, {
  DOQueueHandler,
  DOShardedTagCache,
  BucketCachePurge,
} from "./.open-next/worker.js";

const ROBOTS_TAG_VALUE =
  "noindex, nofollow, noarchive, nosnippet, noimageindex, nocache";

export { DOQueueHandler, DOShardedTagCache, BucketCachePurge };

function withRobots(response) {
  const headers = new Headers(response.headers);
  headers.set("X-Robots-Tag", ROBOTS_TAG_VALUE);
  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers,
  });
}

export default {
  async fetch(request, env, ctx) {
    const response = await openNextWorker.fetch(request, env, ctx);
    return withRobots(response);
  },
};
