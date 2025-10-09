import App from './app';
import config from './config';

const app = new App().getApp();

app.listen(config.port, () => {
  console.log(`App running at port ${config.port}`);
});
