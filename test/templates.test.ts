import { describe, expect, it } from 'vitest';
import { withBase } from '../src/engine/pool';
import { templateTargets, type Template } from '../src/engine/templates';
import { targetProblems } from '../src/engine/validate';
import { bases, load } from './helpers';

const templates: Template[] = load('templates');

describe('plantillas', () => {
  it('no repiten identificador', () => expect(new Set(templates.map((t) => t.id)).size).toBe(templates.length));
  it.each(templates.map((t) => [t.id, t] as const))('%s se puede craftear en su base', (_, t) => {
    const base = bases.find((b: { name: string }) => b.name === t.base), data = withBase(load(base.file.replace('.json', '')), base.implicits);
    expect(targetProblems(data, t.ilvl, templateTargets(data, t))).toEqual([]);
  });
});
