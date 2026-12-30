import { defineCollection } from 'astro:content';
import { file, glob } from 'astro/loaders';
import { z } from 'astro/zod';
import { parse } from 'yaml';

// Reads a YAML list. Collections don't guarantee an order, so each item's position is
// stored as `order`. A file with only comments counts as an empty list.
const yamlList = (text: string) =>
	((parse(text) ?? []) as Record<string, unknown>[]).map((item, order) => ({
		...item,
		id: String(order),
		order,
	}));

const blog = defineCollection({
	// Load Markdown and MDX files in the `src/content/blog/` directory.
	loader: glob({ base: './src/content/blog', pattern: '**/*.{md,mdx}' }),
	// Type-check frontmatter using a schema
	schema: ({ image }) =>
		z.object({
			title: z.string(),
			description: z.string(),
			// Transform string to Date object
			pubDate: z.coerce.date(),
			updatedDate: z.coerce.date().optional(),
			heroImage: z.optional(image()),
		}),
});

const demos = defineCollection({
	loader: file('src/content/demos.yaml', { parser: yamlList }),
	schema: ({ image }) =>
		z.object({
			title: z.string(),
			description: z.string().optional(),
			date: z.coerce.date(),
			cover: image().optional(),
			// Where the card leads: an external URL or a path on this site
			url: z.string(),
		}),
});

const photos = defineCollection({
	loader: file('src/content/photos.yaml', { parser: yamlList }),
	schema: ({ image }) =>
		z.object({
			order: z.number(),
			image: image(),
			alt: z.string(),
			title: z.string().optional(),
			location: z.string().optional(),
			date: z.coerce.date().optional(),
		}),
});

export const collections = { blog, demos, photos };
