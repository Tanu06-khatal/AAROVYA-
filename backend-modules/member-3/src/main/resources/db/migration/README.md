# Flyway migrations

Phase 2's two provisional record migrations, Phase 3's timeline migration, Phase 4's two emergency profile/QR migrations, Phase 5's two emergency access migrations and Phase 6's two administration migrations are in `db/member3-pending`. They are outside the configured production Flyway location.

After the team agrees on migration numbers, move and renumber those scripts in this directory. Member 1's `users` and `patientProfiles` must exist first. Create `medicalRecords` and `recordVersions` before `medicalTimeline`, and create `emergencyProfiles`, `emergencyQrTokens`, `emergencyAccessRequests`, then `emergencyAccessGrants` in that order. Member 2's `doctorProfiles` and `laboratories` must exist before `verifications`. Member 1's consent foreign key and Member 2's lab result foreign key can follow the relevant record tables. Flyway remains disabled by default.
