# Workspace migration and research updates

Open the new edition in the same browser, profile and origin as v1. On first use, NEXUS validates the v1 record under `nexus27.workspace.v1`, copies all compatible fields to `nexus27.workspace.v2`, adds the new extension area and leaves the original v1 copy in place. Future v2 sessions use the v2 copy. Continuing in v1 after migration creates a separate history.

**Moving from a downloaded file or another device.** Export a workspace JSON from Personal workspace → Notes & backup, open the new edition and import the backup. Browser storage for a downloaded file can depend on its name and location. The destination asks before replacing local progress. The downloadable research JSON files contain public data and cannot restore personal work.

**Rollback.** Open the standalone v1.0.0 release and restore a v1 backup or use its preserved local key on the same origin. A v2 backup includes additional fields and cannot round-trip through the old app. A reset affects the current v2 workspace. Delete any exported backups yourself if no longer needed.

**Research maintenance.** Under Research maintenance → Changes, download the example research JSON. A package uses format `nexus-research-update`, version 1, and a records array. Every record needs a unique ID, an existing dataset and target ID, an ISO date, HTTPS source URL, status and finding. The example includes all fields. Addenda are local to the browser and appear on the target record. The complete package must pass validation. Reimporting an identical ID is safe. A changed finding requires another ID. Published numerical defaults and original findings remain auditable.

**New public edition.** Update the research payload and separate source array, rebuild counts and source backlinks, regenerate the subject exports, then synchronise the single-file edition using the engineering utilities. Validate against the v1 tag, exercise both the file and HTTPS versions, and update evidence dates only for records actually reviewed.
