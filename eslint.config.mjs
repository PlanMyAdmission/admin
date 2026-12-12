import { defineConfig, globalIgnores } from 'eslint/config';
import nextVitals from 'eslint-config-next/core-web-vitals';
import nextTs from 'eslint-config-next/typescript';

const intoSlice = {
  regex: '^@/(features|widgets|views)/[^/]+/(?!(server|client)$)',
  message: 'Import a slice through its index.ts, server.ts, or client.ts.',
};

const intoEntity = {
  regex: '^@/entities/[^/]+/(?!(server|client)$)',
  message: 'Import an entity through its index.ts, server.ts, or client.ts.',
};

const siblingEntity = {
  regex: '^@/entities/(?![^/]+/@x/)',
  message: 'An entity reaches a sibling entity only through its @x file.',
};

const intoEdition = {
  regex: '^@/edition(/|$)',
  message: 'Only app/ imports from edition/. See docs/structure.md.',
};

const intoEditionSlice = {
  regex: '^@/edition/(features|widgets|views)/[^/]+/(?!(server|client)$)',
  message:
    'Import an edition slice through its index.ts, server.ts, or client.ts.',
};

const intoEditionEntity = {
  regex: '^@/edition/entities/[^/]+/(?!(server|client)$)',
  message:
    'Import an edition entity through its index.ts, server.ts, or client.ts.',
};

const siblingEditionEntity = {
  regex: '^@/edition/entities/(?![^/]+/@x/)',
  message: 'An edition entity reaches a sibling only through its @x file.',
};

function above(...layers) {
  return {
    regex: `^@/(${layers.join('|')})(/|$)`,
    message: `This layer may not import from ${layers.join(', ')}. See docs/structure.md.`,
  };
}

function editionAbove(...layers) {
  return {
    regex: `^@/edition/(${layers.join('|')})(/|$)`,
    message: `This layer may not import from the edition's ${layers.join(', ')}. See docs/structure.md.`,
  };
}

function restrict(files, ...patterns) {
  return {
    files,
    rules: { 'no-restricted-imports': ['error', { patterns }] },
  };
}

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  restrict(
    ['app/**', 'proxy.ts'],
    intoSlice,
    intoEntity,
    intoEditionSlice,
    intoEditionEntity,
  ),
  restrict(['views/**'], above('views'), intoSlice, intoEntity, intoEdition),
  restrict(['widgets/**'], above('views'), intoSlice, intoEntity, intoEdition),
  {
    files: ['widgets/**', 'edition/widgets/**'],
    rules: { 'import/no-cycle': 'error' },
  },
  restrict(
    ['features/**'],
    above('views', 'widgets', 'features'),
    intoEntity,
    intoEdition,
  ),
  restrict(
    ['entities/**'],
    above('views', 'widgets', 'features'),
    siblingEntity,
    intoEdition,
  ),
  restrict(
    ['shared/**'],
    above('views', 'widgets', 'features', 'entities'),
    intoEdition,
  ),
  restrict(
    ['edition/views/**'],
    above('views'),
    editionAbove('views'),
    intoSlice,
    intoEntity,
    intoEditionSlice,
    intoEditionEntity,
  ),
  restrict(
    ['edition/widgets/**'],
    above('views'),
    editionAbove('views'),
    intoSlice,
    intoEntity,
    intoEditionSlice,
    intoEditionEntity,
  ),
  restrict(
    ['edition/features/**'],
    above('views', 'widgets', 'features'),
    editionAbove('views', 'widgets', 'features'),
    intoEntity,
    intoEditionEntity,
  ),
  restrict(
    ['edition/entities/**'],
    above('views', 'widgets', 'features'),
    editionAbove('views', 'widgets', 'features'),
    intoEntity,
    siblingEditionEntity,
  ),
  restrict(
    ['edition/shared/**'],
    above('views', 'widgets', 'features', 'entities'),
    editionAbove('views', 'widgets', 'features', 'entities'),
  ),
  globalIgnores(['.next/**', 'out/**', 'build/**', 'next-env.d.ts']),
]);

export default eslintConfig;
