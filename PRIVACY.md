# Privacy

BoostTab collects nothing, stores nothing and sends nothing. It has no server, and the extension makes no
network request.

## What it touches

When you change the volume of a tab, the browser hands that tab's sound to the extension. The sound is made louder or
quieter and played. It is never recorded or saved. The popup also measures how loud it is, to move the bars.

This happens only for a tab where you opened the popup and picked a volume, and ends when you press **Normal** or
close the tab. Volumes are kept in memory and are gone when the browser closes.

## Permissions

| Permission | Why |
|---|---|
| `activeTab` | Work with the tab you are on, only after you press the toolbar button |
| `tabCapture` | Receive that tab's sound, to change its volume |
| `offscreen` | Keep playing the sound after the popup closes |

For `tabCapture`, a browser may warn that an extension can "read and change all your data on all websites". The
warning covers everything the permission could be used for. BoostTab asks for sound only, has no access to page
contents, and has no host permissions.

## The updater

On Windows, the installer adds a scheduled task that contacts `github.com` when you sign in and every four hours, to look
for a newer version. It is an ordinary web request and sends no identifier. How to stop it:
[docs/UPDATES.md](docs/UPDATES.md#when).

## Removing everything

Remove BoostTab on the browser's extensions page, then run **Uninstall BoostTab** from the Start menu.
