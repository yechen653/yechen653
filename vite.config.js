import { defineConfig } from "vite";

// Cache the Three.js runtime separately from frequently changed scene code.
export default defineConfig({
  build: {
    rolldownOptions: {
      output: {
        codeSplitting: {
          groups: [
            {
              name: "three-core",
              test: /three[\\/]build[\\/]three\.core\.js$/,
            },
            {
              name: "three-webgl",
              test: /three[\\/]build[\\/]three\.module\.js$/,
            },
          ],
        },
      },
    },
  },
});
