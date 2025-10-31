import { compile as compileMdx, run as runMdx } from '@mdx-js/mdx';
import { glob } from 'fast-glob';
import fs from 'fs/promises';
import path from 'path';
import * as jsxRuntime from 'react/jsx-runtime';
import { renderToString } from 'react-dom/server';
import { createElement } from 'react';

export const compile = async (dir: string) => {
  const files = await glob(['**/*.md', '**/*.mdx', '!**/node_modules/**'], {
    cwd: dir,
  });
  if (files.length === 0) {
    return [];
  }
  const results = await Promise.all(
    files.map(async (file) => {
      const content = await fs.readFile(path.join(dir, file), 'utf8');
      const compiledContent = await compileMdx(content, {
        outputFormat: 'function-body',
      });
      const { default: Component } = await runMdx(
        compiledContent.value,
        jsxRuntime,
      );
      const html = renderToString(createElement(Component));
      return {
        html,
        js: compiledContent.value,
        file,
      };
    }),
  );
  return results;
};

console.log(await compile('./src/test'));
