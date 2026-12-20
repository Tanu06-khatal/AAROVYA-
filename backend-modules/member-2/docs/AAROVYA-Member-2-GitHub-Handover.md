# AAROVYA Member 2 — GitHub Handover

## Repository identification

The corrected standalone project is:

C:/Users/HP/OneDrive/New folder/OneDrive/Desktop/Aarovya_Member-2/aarovya-member2

It has no .git metadata and git rev-parse fails. A separate local checkout was discovered at:

C:/Users/HP/OneDrive/New folder/OneDrive/Desktop/AAROVYA-Member-2/AAROVYA-

Git reported branch main tracking origin/main; it was clean when inspected. HEAD 2c1e345 is “Merge pull request #14 from Tanu06-khatal/frontend”. Configured remote: https://github.com/Tanu06-khatal/AAROVYA-.git. The checkout contains aarovya, backend/medical-record-management, frontend and a root src. No tracked AarovyaMember2Application.java or Member 2 DoctorController.java was found. The candidate is a team repository, not an existing Git checkout of the corrected Member 2 source. Its root/aarovya POMs specify Java 17 and MySQL, while Member 2 uses Java 21 and PostgreSQL. Do not copy over those modules or initialize a new repository in the standalone folder.

Confirm the team's target repository, destination module and branch policy before transferring the isolated Member 2 project. Recommend a distinct backend/member2 module only if the team approves this path and resolves shared build/runtime schema conflicts.

## Version-control readiness

- Include pom.xml, mvnw, mvnw.cmd, .mvn/wrapper/maven-wrapper.properties, src/main, src/test, scripts, README.md, .gitignore, .gitattributes, .env.example and docs.
- Exclude target, .metadata, .settings, .classpath, .project, local .launch and logs. The .gitignore already covers these, environment/secret files, key material, dumps and generated classes.
- .env.example is a placeholder template; environment variables must be provided to the local Eclipse/Java process. Never commit filled .env, local credentials, tokens or actual database backups.
- Postman collection and blank-secret environment template and OpenAPI are in docs. Runtime evidence contains synthetic records and resides outside the project; review before sharing any evidence.
- Flyway V1–V10 retained their hashes; V11 is forward-only. No Git history was created and no external repo was modified.

## Git commands after team confirmation

Run the following in PowerShell only after confirming the candidate remote and an approved destination backend/member2. This is a manual handover sequence. It creates a branch, copies the reviewed standalone files to an empty module location, stages explicitly, and leaves the commit/push for the user.

~~~powershell
$repo = 'C:/Users/HP/OneDrive/New folder/OneDrive/Desktop/AAROVYA-Member-2/AAROVYA-'
$source = 'C:/Users/HP/OneDrive/New folder/OneDrive/Desktop/Aarovya_Member-2/aarovya-member2'
git -C $repo rev-parse --show-toplevel
git -C $repo status --short --branch
git -C $repo remote -v
git -C $repo fetch origin
git -C $repo switch main
git -C $repo pull --ff-only origin main
git -C $repo switch -c member2/stabilization
$destination = Join-Path $repo 'backend/member2'
if (Test-Path -LiteralPath $destination) { throw 'Destination already exists; review instead of overwriting.' }
New-Item -ItemType Directory -Path $destination
$approved = @('src','scripts','docs','.mvn','.gitignore','.gitattributes','.env.example','pom.xml','mvnw','mvnw.cmd','README.md')
foreach($entry in $approved) {
    Copy-Item -LiteralPath (Join-Path $source $entry) -Destination $destination -Recurse
}
git -C $repo add -- backend/member2
git -C $repo diff --cached --check
git -C $repo diff --cached --stat
git -C $repo status --short
git -C $repo diff --cached --name-only
~~~

Review the staged files and test the candidate repository's agreed module build before authorizing an actual commit or push. If the team uses another new branch name or path, substitute it rather than overwriting anything.

~~~powershell
git -C $repo commit -m "Stabilize Member 2 clinical APIs and handover contracts"
git -C $repo push -u origin member2/stabilization
~~~

These commands were not executed. The candidate repository must reconcile duplicate package/class names and shared technology/migrations before a merge. Remote access or branch permissions have not been verified.
