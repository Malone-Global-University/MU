# MEPS v0.6.0 — Guarded upgrade package

Do not extract this archive directly into C:\MGU. Extract outside the repository and run `install-meps-v0.6.0.ps1` after reviewing it and preserving your v0.4.0 baseline. The installer checks the three replacement-file SHA-256 hashes against the retained collection implementation, requires the original v0.4.0 README and backs up the active project before copying. See `tools/encyclopedia-publisher/INCREMENTAL-PUBLICATION.md` for commands, limitations and acceptance procedures. Windows and full renderer tests are pending.
