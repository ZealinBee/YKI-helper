// Carries signed-out progress over from the old yki-helper.vercel.app domain.
//
// Done-marks and task notes live in localStorage, which belongs to one origin,
// so www.ykispeak.xyz can't see what a learner saved on the old domain. The old
// host therefore serves a tiny handoff page (see next.config.ts and
// /api/legacy-handoff) that reads its own storage and forwards the visitor to
// the same path here with the data in the URL fragment. The fragment is never
// sent to a server. The import script below then merges it in on arrival.
// Recordings (IndexedDB audio blobs) are too big to carry this way and stay
// behind.

import { STORAGE_KEY as COMPLETED_KEY } from "./completed-tasks";
import { STORAGE_KEY as NOTES_KEY } from "./task-notes";

export const LEGACY_HOST = "yki-helper.vercel.app";
export const CANONICAL_ORIGIN = "https://www.ykispeak.xyz";
const HASH_PREFIX = "#yki-import=";

const keys = JSON.stringify({ completed: COMPLETED_KEY, notes: NOTES_KEY });

/**
 * Runs on the old domain: pack this origin's saved progress into the fragment
 * and move to the same page on the canonical domain. If storage can't be read
 * it still forwards, just without data.
 */
export const handoffScript = `(function () {
  var K = ${keys};
  var path = location.pathname;
  // Never forward to the handoff route itself (that would loop).
  if (path.indexOf("/api/") === 0) path = "/";
  var target = ${JSON.stringify(CANONICAL_ORIGIN)} + path + location.search;
  try {
    var data = {};
    var c = localStorage.getItem(K.completed);
    var n = localStorage.getItem(K.notes);
    if (c && c !== "{}") data.c = JSON.parse(c);
    if (n && n !== "{}") data.n = JSON.parse(n);
    if (data.c || data.n) {
      target += ${JSON.stringify(HASH_PREFIX)} + encodeURIComponent(JSON.stringify(data));
    }
  } catch (e) {}
  location.replace(target);
})();`;

/**
 * Runs on the canonical domain before the app hydrates: merge any handed-off
 * progress into localStorage, only adding marks and filling empty notes so
 * nothing already saved here is overwritten, then drop the fragment from the
 * address bar.
 */
export const importScript = `(function () {
  var P = ${JSON.stringify(HASH_PREFIX)};
  if (location.hash.indexOf(P) !== 0) return;
  var K = ${keys};
  try {
    var data = JSON.parse(decodeURIComponent(location.hash.slice(P.length)));
    function merge(key, incoming, keep) {
      if (!incoming || typeof incoming !== "object") return;
      var local = JSON.parse(localStorage.getItem(key) || "{}");
      for (var id in incoming) {
        if (Object.prototype.hasOwnProperty.call(incoming, id) && !keep(local[id])) {
          local[id] = incoming[id];
        }
      }
      localStorage.setItem(key, JSON.stringify(local));
    }
    merge(K.completed, data.c, function (v) { return typeof v === "number"; });
    merge(K.notes, data.n, function (v) { return typeof v === "string" && v.trim() !== ""; });
  } catch (e) {}
  history.replaceState(history.state, "", location.pathname + location.search);
})();`;
