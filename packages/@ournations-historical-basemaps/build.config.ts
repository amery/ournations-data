import { defineBuildConfig } from 'obuild/config';

export default defineBuildConfig({
  entries: [
    { input: ['./src/index.ts'], type: 'bundle' },
  ],
});
