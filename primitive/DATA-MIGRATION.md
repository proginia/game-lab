# Data architecture migration — v0.133 / schema 2

## Scope

This release separates the existing application into local classic scripts. It does not introduce new gameplay content or rebalance annual rules. There are no new external libraries. The existing GitHub cloud import/export is retained; it accepts schema 1 and schema 2. Google Drive OAuth, PWA/offline cache, SVG rendering conversion, and future age/boss content are intentionally not included.

## Data model

- `GameData` owns canonical character records indexed by permanent `fid`. The original game-facing role arrays are compatibility views of those exact objects; the wire schema stores role IDs, not character copies. The current player points to the successor's existing record. Dead records remain addressable, and the living index is used for annual aging, recovery and candidate lookup.
- Items are canonicalized by permanent numeric instance ID. The schema separates instance records, kind IDs, owner/location references, inventory/warehouse/NPC item ID lists and equipment references. Consumed/lost instances remain in the table for history. New item origins are recorded by character ID where available. Legacy items retain their original history; an unknown discoverer is not invented.
- Facility records have stable IDs and worker FIDs. Existing quantity-only livestock remains quantity-based, dogs retain their individual IDs. Existing faction/culture and marriage references remain ID-based. History entries receive stable IDs.
- Definitions are separate from per-save progression. Legacy event and UI labels are retained as compatibility values.
- Migration uses the existing ordering of player/people/family copies, historical luck precedence, minimum conflicting nonplayer HP, history union and death precedence; conflicting values are retained in the migration conflict report. Identical records are consolidated; names alone never identify a person.

## Persistence

The versioned JSON envelope includes schemaVersion, gameVersion, saveId, revision, createdAt, savedAt, year, generation, characters, references, items and facilities. IndexedDB is the preferred local adapter. A confirmed current snapshot and its prior backup are written in one transaction. The old localStorage key is never overwritten or removed, and the legacy source is backed up before migration. The separate localStorage schema-2 key is a fallback when IndexedDB is unavailable. An unreadable or unsupported save blocks automatic writes; available backups can be restored via settings. Import failures leave the prior runtime state intact.

Future cloud integration uses the same JSON envelope; the comparison helper distinguishes identical, divergent and different saves. It never chooses a winning copy based only on the last timestamp. No auth tokens are in the save envelope. Google Drive authentication and conflict UI are future work.

## Verification

Run `node primitive/tests/data-regression.js --long` with Node.js 24 or compatible. The test fixes random seeds and guarantees succession in a test-only fixture, adding one external character and item every 10 years. It calls the existing annual update and heir selection functions. Browser DOM is mocked. The test is not a measurement of a physical mobile device.

| Years | Gen | Characters | Alive | Historical | Items | JSON bytes | Mean ms/year (interval) | Serialize ms | Deserialize ms | Heap bytes | Errors |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 100 | 5 | 15 | 13 | 2 | 10 | 16,702 | 0.13 | 0.25 | 0.40 | 13,607,488 | 0 |
| 1,000 | 41 | 141 | 20 | 121 | 100 | 215,562 | 0.33 | 1.59 | 1.88 | 14,055,792 | 0 |
| 10,000 | 401 | 1,401 | 20 | 1,381 | 1,000 | 5,690,425 | 2.64 | 38.20 | 14.78 | 58,142,536 | 0 |

All values are one Node run, including the test VM/heap and retained logs. Expanded equivalent JSON at 10,000 years was 5,836,359 bytes; this is a same-state comparison, not a full pre-refactor benchmark. JSON encoding remains synchronous; a worker/chunking strategy may be needed at larger save sizes on mobile.

A read-only real schema-1 fixture (34 years, 1 generation, 22 external/person-list entries, 1 child, 13 inventory items, 4 warehouse items) preserved all checked counts and resources. Migration and schema-2 roundtrip: zero integrity errors and conflicts. Original formatted file 34,109 bytes; old compact envelope 21,655 bytes; new compact envelope 24,009 bytes. Metadata and retained history can make small compact saves slightly larger. Actual save was not overwritten by the test.

Sequential script loading, canonical married/resident identity, birth, succession, item transfer, facility ID persistence, legacy conflict handling, save/load and backup recovery were tested. IndexedDB adapter was exercised with a simulated API. A real isolated headless Edge browser confirmed initial load, legacy preservation, fallback save and reload with zero integrity errors after adding the IndexedDB connection timeout; the test environment did not complete a native IndexedDB connection. A successful native IndexedDB connection on actual target devices and all interactive scenario branches still need physical-device regression. The editor integrity report is read-only.
