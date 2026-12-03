-- Add an always-visible Autres category for products that do not fit the
-- main catalogue, plus an Autres child under every top-level category.

INSERT INTO "Category" (
    "id",
    "slug",
    "name",
    "description",
    "image",
    "active",
    "sortOrder",
    "parentId",
    "createdAt",
    "updatedAt"
)
SELECT
    'cat-others',
    'others',
    'Autres',
    'Des pièces à découvrir au-delà de nos catégories habituelles.',
    NULL,
    true,
    3,
    NULL,
    CURRENT_TIMESTAMP,
    CURRENT_TIMESTAMP
WHERE NOT EXISTS (
    SELECT 1 FROM "Category" WHERE "slug" = 'others'
);

UPDATE "Category"
SET "name" = 'Autres',
    "description" = 'Les accessoires qui ne rentrent pas dans nos autres catégories.',
    "sortOrder" = 5
WHERE "slug" = 'other-accessories';

INSERT INTO "Category" (
    "id",
    "slug",
    "name",
    "description",
    "image",
    "active",
    "sortOrder",
    "parentId",
    "createdAt",
    "updatedAt"
)
SELECT
    'cat-others-perfumes',
    'others-perfumes',
    'Autres',
    'Les parfums qui ne rentrent pas dans nos autres catégories.',
    NULL,
    true,
    5,
    (SELECT "id" FROM "Category" WHERE "slug" = 'perfumes'),
    CURRENT_TIMESTAMP,
    CURRENT_TIMESTAMP
WHERE NOT EXISTS (
    SELECT 1 FROM "Category" WHERE "slug" = 'others-perfumes'
);

INSERT INTO "Category" (
    "id",
    "slug",
    "name",
    "description",
    "image",
    "active",
    "sortOrder",
    "parentId",
    "createdAt",
    "updatedAt"
)
SELECT
    'cat-others-beauty',
    'others-beauty',
    'Autres',
    'Les soins et essentiels qui ne rentrent pas dans nos autres catégories.',
    NULL,
    true,
    5,
    (SELECT "id" FROM "Category" WHERE "slug" = 'beauty'),
    CURRENT_TIMESTAMP,
    CURRENT_TIMESTAMP
WHERE NOT EXISTS (
    SELECT 1 FROM "Category" WHERE "slug" = 'others-beauty'
);

UPDATE "Product"
SET "categoryId" = (SELECT "id" FROM "Category" WHERE "slug" = 'others'),
    "category" = 'Autres'
WHERE "categoryId" IS NULL;
