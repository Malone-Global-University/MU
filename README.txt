MEPS clean reinstall: v0.4.0 -> v0.6.0 -> v0.7.0 -> Windows hotfix

Extract outside C:\MGU. Close all MEPS builds and preview servers.
Run install-meps-clean.ps1 in Windows PowerShell 5.1.
Official upgrade installers run in staging; only the MEPS application is replaced.
Current shared renderer, CSS, articles, live HTML, npm manifests and private state are preserved.
Old application is moved to a timestamped backup in your home folder.
The script performs a read-only audit, not pruning. Older hardcoded preview labels may remain.
Native Windows execution of the wrapper has not been tested.
