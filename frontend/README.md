# Instructions

## 1. Install npm packages
```
cd frontend
pnpm install (or "npm install" if pnpm doesn't work)
```
## 2. Create extension
```
pnpm run build -> creates dist folder (or "npm run build" if pnpm doesn't work)
pnpm install any packages that weren't installed with the previous commands
open Chrome
go to chrome://extensions/
toggle developer mode
click load unpacked
select dist folder
```

every time you edit the code, re-build the app (pnpm run build) and reload the extension on chrome://extensions/