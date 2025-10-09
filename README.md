# SwEng25_Group16_ReviewLens

## Description

The purpose of the Review Lens is to assist customers by providing a condensed, unbiased summary of product reviews. Customers rely on product reviews to make informed purchasing decisions. 

Review Lens uses sentiment analysis to summarize product reviews efficiently, with the results being presented in a user-friendly fashion.

When the user is on a product page and is considering purchasing the product, the user has the option to click the Review Lens widget. A side panel emerges, displaying the overall sentiment score (eg. 73%, which is a positive score), a summarized sentimental review and a snapshot of the product’s strengths and weaknesses.


## Installation
### For Frontend

#### 1. Install npm packages
```
cd frontend
pnpm install (or "npm install" if pnpm doesn't work)
```
#### 2. Create extension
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

### For Backend

The backend is hosted on AWS so there is no action needed to set up the backend and run it.

If you decide to run the backed locally:
####1. Change the API URL in the frontend
In the frontend folder, look for the "AuthService" file and change
```
const API_BASE_URL = "https://zdxfe65lu3.execute-api.eu-north-1.amazonaws.com/dev/api/review";
```
to
```
const API_BASE_URL = "http://localhost:8080/api/review";
```
Re-build the app (pnpm run build) and reload the extension on chrome://extensions/

#### 2. Set up backend
Navigate to the backend folder for more instructions on how to set up the api and start the backend.

