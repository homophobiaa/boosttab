# Updates

```text
version tag -> GitHub Actions: test, build, sign -> GitHub Release
            -> scheduled task on your computer: check, verify, swap folder
            -> popup notices, extension reloads
```

## When

A task named **BoostTab Update** runs two minutes after you sign in and every four hours. It checks, and exits; nothing
stays running. To check now, run **Update BoostTab** from the Start menu. To stop checks, disable the task in Task
Scheduler.

## What a check does

1. Downloads `release.json` (under 1 kB) and verifies its signature. If the version is not newer, it stops.
2. Downloads the package to a staging folder. Checks size, SHA-256, every path, and the extension's name, version, ID
   and files.
3. Renames `extension` to `previous` and the staged folder to `extension`. If the second step fails, the first is
   undone. If the computer lost power in between, the next run restores it.
4. Replaces its own scripts.

Any failure leaves the working version in place and writes one line to `updater.log`. The next check tries again.

## How the browser takes it over

The browser keeps running the old version until the extension reloads. The popup always comes fresh from disk, so it
notices a newer version. Once you close it, the extension reloads, unless a tab is boosted: reloading would stop the
sound, so it waits for a later time. Restarting the browser does it too.

If a future version needs a new permission, a browser may ask you to accept it.
