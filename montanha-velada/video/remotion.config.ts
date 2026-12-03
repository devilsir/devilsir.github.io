// Remotion: o vídeo usa o MESMO código de arte do jogo (../js/game/*). Os efeitos sonoros
// sintetizados do jogo (js/sfx.js) são trocados por um módulo mudo: o vídeo usa a trilha.
import path from 'path';
import { Config } from '@remotion/cli/config';

Config.setVideoImageFormat('jpeg');
Config.setJpegQuality(92);
Config.setOverwriteOutput(true);
Config.setPublicDir(path.join(process.cwd(), '..', 'audio'));
Config.overrideWebpackConfig((config) => {
  const stub = path.join(process.cwd(), 'src', 'engine', 'sfx-stub.js');
  return {
    ...config,
    resolve: {
      ...config.resolve,
      alias: {
        ...(config.resolve?.alias ?? {}),
        [path.join(process.cwd(), '..', 'js', 'sfx.js')]: stub,
      },
    },
  };
});
